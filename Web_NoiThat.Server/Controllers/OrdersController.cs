using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Web_NoiThat.Server.Data;
using Web_NoiThat.Server.DTOs;
using Web_NoiThat.Server.Models;
using Web_NoiThat.Server.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Web_NoiThat.Server.Controllers;

/// <summary>
/// POST /api/orders            - Tạo đơn hàng (trừ kho Redis + tạo VNPay URL)
/// GET  /api/orders/my         - Đơn hàng của user hiện tại
/// GET  /api/orders/{id}       - Chi tiết đơn hàng
/// GET  /api/orders            - Admin: tất cả đơn hàng
/// PUT  /api/orders/{id}/status - Admin: cập nhật trạng thái
/// POST /api/orders/vnpay-ipn  - VNPay IPN webhook (verify HMAC)
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IInventoryService _inventory;
    private readonly SePayOption _sepayOptions;
    private readonly IEmailService _email;
    private readonly ILogger<OrdersController> _logger;

    public OrdersController(AppDbContext db, IInventoryService inventory, IOptions<SePayOption> sepayOptions, IEmailService email, ILogger<OrdersController> logger)
    {
        _db = db;
        _inventory = inventory;
        _sepayOptions = sepayOptions.Value;
        _email = email;
        _logger = logger;
    }

    // POST /api/orders — Tạo đơn hàng (trừ kho atomic + VNPay URL)
    [HttpPost]
    [EnableRateLimiting("OrderLimit")]
    public async Task<ActionResult<object>> CreateOrder([FromBody] CreateOrderRequest req)
    {
        if (!req.Items.Any())
            return BadRequest(new { message = "Giỏ hàng trống." });

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var stockDecremented = false;
        var stockItems = req.Items.Select(i => (i.ProductId, i.Quantity)).ToList();

        try
        {
            // ── Trừ kho qua Redis (atomic Lua Script) ──
            _logger.LogInformation("[Redis] Trừ kho cho {Count} sản phẩm: {Items}",
                stockItems.Count, string.Join(", ", stockItems.Select(s => $"P{s.ProductId}x{s.Quantity}")));

            var outOfStock = await _inventory.DecrementStockAsync(stockItems);

            if (outOfStock.Any())
            {
                _logger.LogWarning("[Redis] Hết hàng ProductIds: {Ids}", string.Join(", ", outOfStock));
                var names = await _db.Products
                    .Where(p => outOfStock.Contains(p.Id))
                    .Select(p => p.Name).ToListAsync();
                return Conflict(new { message = $"Hết hàng: {string.Join(", ", names)}" });
            }
            stockDecremented = true;
            _logger.LogInformation("[Redis] Trừ kho thành công");

            // ── Tính giá: Nhận diện Flash Sale ──
            var nowVn = DateTime.UtcNow.AddHours(7);
            var nowUtc = DateTime.UtcNow;

            // Load tất cả Flash Sale items đang active cho các sản phẩm trong đơn
            var productIds = req.Items.Select(i => i.ProductId).ToList();
            var activeFlashItems = await _db.FlashSaleItems
                .Include(fi => fi.FlashSale)
                .Where(fi => fi.FlashSale.IsActive
                    && productIds.Contains(fi.ProductId)
                    && ((fi.FlashSale.StartAt <= nowVn && fi.FlashSale.EndAt >= nowVn)
                        || (fi.FlashSale.StartAt <= nowUtc && fi.FlashSale.EndAt >= nowUtc)))
                .ToListAsync();

            // Build danh sách OrderItems với giá chính xác
            var orderItems = new List<OrderItem>();
            var flashSaleUpdates = new List<(int FlashSaleItemId, int Qty)>();
            decimal totalAmount = 0;

            // Pre-load ảnh sản phẩm để snapshot vào OrderItem (1 query duy nhất)
            var productImages = await _db.Products
                .Where(p => productIds.Contains(p.Id))
                .Select(p => new { p.Id, p.MainImageUrl })
                .ToDictionaryAsync(p => p.Id, p => p.MainImageUrl);

            foreach (var item in req.Items)
            {
                // Tìm flash sale item cho product này
                var flashItem = activeFlashItems.FirstOrDefault(fi =>
                    fi.ProductId == item.ProductId
                    && (fi.StockLimit == null || fi.SoldQuantity + item.Quantity <= fi.StockLimit));

                decimal unitPrice;
                if (flashItem != null)
                {
                    unitPrice = flashItem.SalePrice;
                    flashSaleUpdates.Add((flashItem.Id, item.Quantity));
                    _logger.LogInformation("[FlashSale] Product {Id}: giá gốc {Original} → giá sale {Sale}",
                        item.ProductId, item.UnitPrice, unitPrice);
                }
                else
                {
                    unitPrice = item.UnitPrice; // Giá gốc từ frontend
                    _logger.LogInformation("[FlashSale] Product {Id}: không có flash sale, dùng giá gốc {Price}",
                        item.ProductId, unitPrice);
                }

                totalAmount += unitPrice * item.Quantity;
                orderItems.Add(new OrderItem
                {
                    ProductId       = item.ProductId,
                    ProductName     = item.ProductName,
                    ProductImageUrl = productImages.GetValueOrDefault(item.ProductId), // snapshot ảnh
                    UnitPrice       = unitPrice,
                    Quantity        = item.Quantity,
                });
            }

            decimal discountAmount = 0;

            // Validate voucher
            if (!string.IsNullOrEmpty(req.VoucherCode))
            {
                var voucher = await _db.Vouchers.FirstOrDefaultAsync(v =>
                    v.Code == req.VoucherCode && v.IsActive &&
                    (v.ExpiresAt == null || v.ExpiresAt > DateTime.UtcNow) &&
                    (v.MaxUsageCount == null || v.UsedCount < v.MaxUsageCount));

                if (voucher != null && (voucher.MinOrderAmount == null || totalAmount >= voucher.MinOrderAmount))
                {
                    discountAmount = totalAmount * (voucher.DiscountPercent / 100m);
                    if (voucher.MaxDiscountAmount.HasValue && discountAmount > voucher.MaxDiscountAmount)
                        discountAmount = voucher.MaxDiscountAmount.Value;

                    voucher.UsedCount++;
                }
            }

            var finalAmount = totalAmount - discountAmount;

            // Tạo mã đơn hàng
            var orderCode = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{new Random().Next(1000, 9999)}";

            var paymentMethod = string.Equals(req.PaymentMethod, "COD", StringComparison.OrdinalIgnoreCase) ? "COD" : "SEPAY";

            var order = new Order
            {
                OrderCode       = orderCode,
                UserId          = userId,
                Type            = (Models.OrderType)(int)req.Type,
                Status          = Models.OrderStatus.Pending,
                PaymentMethod   = paymentMethod,
                ReceiverName    = req.ReceiverName,
                ReceiverPhone   = req.ReceiverPhone,
                ReceiverAddress = req.ReceiverAddress,
                TotalAmount     = totalAmount,
                DiscountAmount  = discountAmount,
                FinalAmount     = finalAmount,
                VoucherId       = req.VoucherCode,
                IsPaid          = false,
                CreatedAt       = DateTime.UtcNow,
                Items           = orderItems,
            };

            _db.Orders.Add(order);
            await _db.SaveChangesAsync();

            // Đồng bộ stock xuống SQL Server (dùng ExecuteUpdateAsync tránh EF tracking conflict)
            foreach (var item in req.Items)
            {
                var updated = await _db.Products
                    .Where(p => p.Id == item.ProductId)
                    .ExecuteUpdateAsync(s => s
                        .SetProperty(p => p.Stock, p => p.Stock - item.Quantity)
                        .SetProperty(p => p.SoldCount, p => p.SoldCount + item.Quantity));

                _logger.LogInformation("[SQL] Product {Id}: Stock -= {Qty}, SoldCount += {Qty}, Rows={Rows}",
                    item.ProductId, item.Quantity, item.Quantity, updated);
            }

            // Cập nhật SoldQuantity cho Flash Sale items
            foreach (var (flashSaleItemId, qty) in flashSaleUpdates)
            {
                await _db.FlashSaleItems
                    .Where(fi => fi.Id == flashSaleItemId)
                    .ExecuteUpdateAsync(s => s
                        .SetProperty(fi => fi.SoldQuantity, fi => fi.SoldQuantity + qty));

                _logger.LogInformation("[FlashSale] FlashSaleItem {Id}: SoldQuantity += {Qty}", flashSaleItemId, qty);
            }

            var summary = new OrderSummaryDto(
                order.Id, order.OrderCode,
                order.Status.ToString(), order.FinalAmount,
                order.IsPaid, order.CreatedAt);

            // ── Phân nhánh theo phương thức thanh toán ──
            if (paymentMethod == "COD")
            {
                _logger.LogInformation("Đơn hàng COD {OrderCode} tạo thành công, FinalAmount={Amount}", orderCode, finalAmount);

                // Gửi email xác nhận đơn hàng COD (fire-and-forget)
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == order.UserId);
                if (!string.IsNullOrEmpty(user?.Email))
                {
                    var emailBody = BuildInvoiceEmailBody(order, isCod: true);
                    _ = _email.SendEmailAsync(user.Email, $"Xác Nhận Đơn Hàng COD - {order.OrderCode}", emailBody);
                }

                return Ok(new { orderSummary = summary });
            }
            else
            {
                // SEPAY Payment -> Chuyển sang Frontend QR trang
                _logger.LogInformation("Đơn hàng VietQR (SePay) {OrderCode} tạo thành công, FinalAmount={Amount}", orderCode, finalAmount);

                return Ok(new { orderSummary = summary });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo đơn hàng");

            // Nếu đã trừ kho Redis → hoàn trả
            if (stockDecremented)
            {
                try { await _inventory.RestoreStockAsync(stockItems); }
                catch (Exception restoreEx) { _logger.LogError(restoreEx, "Lỗi khi hoàn trả stock Redis"); }
            }

            return StatusCode(500, new { message = "Lỗi hệ thống khi tạo đơn hàng. Vui lòng thử lại." });
        }
    }

    // GET /api/orders/my — Đơn hàng của user đã đăng nhập
    [HttpGet("my")]
    [Authorize]
    public async Task<ActionResult<IEnumerable<OrderDetailDto>>> GetMyOrders()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var orders = await _db.Orders
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .Select(order => new OrderDetailDto(
                order.Id, order.OrderCode, order.Status.ToString(),
                order.ReceiverName, order.ReceiverPhone, order.ReceiverAddress,
                order.TotalAmount, order.DiscountAmount, order.FinalAmount,
                order.IsPaid, order.VnpayTransactionId,
                order.Items.Select(i => new CartItemDto(
                    i.ProductId, i.ProductName, i.ProductImageUrl ?? i.Product.MainImageUrl, i.UnitPrice, i.Quantity)),
                order.CreatedAt))
            .ToListAsync();

        return Ok(orders);
    }

    // GET /api/orders/{id}
    [HttpGet("{id:int}")]
    [Authorize]
    public async Task<ActionResult<OrderDetailDto>> GetOrder(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        var order = await _db.Orders
            .Include(o => o.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == id && (isAdmin || o.UserId == userId));

        if (order is null) return NotFound();

        var dto = new OrderDetailDto(
            order.Id, order.OrderCode, order.Status.ToString(),
            order.ReceiverName, order.ReceiverPhone, order.ReceiverAddress,
            order.TotalAmount, order.DiscountAmount, order.FinalAmount,
            order.IsPaid, order.VnpayTransactionId,
            order.Items.Select(i => new CartItemDto(
                i.ProductId, i.ProductName, i.ProductImageUrl ?? i.Product.MainImageUrl, i.UnitPrice, i.Quantity)),
            order.CreatedAt);

        return Ok(dto);
    }

    // PUT /api/orders/{id}/cancel
    [HttpPut("{id:int}/cancel")]
    [Authorize]
    public async Task<ActionResult> CancelOrder(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        
        var order = await _db.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);

        if (order is null) return NotFound(new { message = "Đơn hàng không tồn tại." });
        
        if (order.Status != Models.OrderStatus.Pending)
        {
            return BadRequest(new { message = "Chỉ có thể hủy đơn hàng ở trạng thái chờ xử lý." });
        }

        order.Status = Models.OrderStatus.Cancelled;

        var itemsToRestore = order.Items.Select(i => (i.ProductId, i.Quantity)).ToList();
        try { await _inventory.RestoreStockAsync(itemsToRestore); }
        catch (Exception ex) { _logger.LogError(ex, "[Redis] Lỗi hoàn trả kho khi hủy đơn {OrderCode}", order.OrderCode); }

        foreach (var item in order.Items)
        {
            await _db.Products
                .Where(p => p.Id == item.ProductId)
                .ExecuteUpdateAsync(s => s
                    .SetProperty(p => p.Stock, p => p.Stock + item.Quantity)
                    .SetProperty(p => p.SoldCount, p => p.SoldCount - item.Quantity));
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = "Hủy đơn hàng thành công." });
    }

    [HttpGet("code/{orderCode}/status")]
    [AllowAnonymous]
    public async Task<ActionResult> GetOrderStatusByCode(string orderCode)
    {
        var order = await _db.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.OrderCode == orderCode);
        if (order == null) return NotFound();

        // Nếu đã paid rồi thì trả về luôn
        if (order.IsPaid) return Ok(new { isPaid = true });

        // Chủ động gọi SePay API kiểm tra giao dịch gần đây
        try
        {
            using var httpClient = new HttpClient();
            httpClient.DefaultRequestHeaders.Authorization =
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _sepayOptions.ApiToken);

            var sePayUrl = $"https://my.sepay.vn/userapi/transactions/list?account_number={_sepayOptions.AccountNo}&limit=20";
            var response = await httpClient.GetAsync(sePayUrl);

            if (response.IsSuccessStatusCode)
            {
                var json = await response.Content.ReadAsStringAsync();
                var doc = System.Text.Json.JsonDocument.Parse(json);

                if (doc.RootElement.TryGetProperty("transactions", out var transactions))
                {
                    var txCount = 0;
                    foreach (var tx in transactions.EnumerateArray())
                    {
                        txCount++;
                        var content = tx.GetProperty("transaction_content").GetString() ?? "";
                        var amountStr = tx.GetProperty("amount_in").ToString();
                        decimal.TryParse(amountStr, out var amountIn);

                        _logger.LogInformation("[SePay Poll] TX#{Num}: content=\"{Content}\", amount_in={Amount}, looking for \"{OrderCode}\" >= {Need}",
                            txCount, content, amountIn, orderCode, order.FinalAmount);

                        // Kiểm tra nội dung chuyển khoản chứa mã đơn hàng & số tiền đủ
                        // Ngân hàng thường bỏ dấu "-" → so sánh cả 2 dạng
                        var orderCodeNoHyphen = orderCode.Replace("-", "");
                        if ((content.Contains(orderCode, StringComparison.OrdinalIgnoreCase)
                            || content.Contains(orderCodeNoHyphen, StringComparison.OrdinalIgnoreCase))
                            && amountIn >= order.FinalAmount)
                        {
                            // Cập nhật đơn hàng thành đã thanh toán
                            order.IsPaid = true;
                            order.PaidAt = DateTime.UtcNow;
                            order.VnpayTransactionId = tx.TryGetProperty("reference_number", out var refProp) ? refProp.GetString() : null;
                            order.Status = Models.OrderStatus.Processing;
                            await _db.SaveChangesAsync();

                            _logger.LogInformation("[SePay Poll] ✅ Order {OrderCode} PAID! Amount={Amount}", orderCode, amountIn);

                            // Gửi email hóa đơn (fire-and-forget)
                            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == order.UserId);
                            if (!string.IsNullOrEmpty(user?.Email))
                            {
                                var emailBody = BuildInvoiceEmailBody(order);
                                _ = _email.SendEmailAsync(user.Email, $"Hóa Đơn Điện Tử - Đơn hàng {order.OrderCode}", emailBody);
                            }

                            return Ok(new { isPaid = true });
                        }
                    }
                    _logger.LogInformation("[SePay Poll] Checked {Count} transactions, no match for {OrderCode}", txCount, orderCode);
                }
                else
                {
                    _logger.LogWarning("[SePay Poll] No 'transactions' field in response");
                }
            }
            else
            {
                _logger.LogWarning("[SePay Poll] API returned {StatusCode}", response.StatusCode);
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "[SePay Poll] Error checking SePay API for {OrderCode}", orderCode);
        }

        return Ok(new { isPaid = false });
    }

    [HttpDelete("code/{orderCode}/drop")]
    [AllowAnonymous]
    public async Task<ActionResult> DropUnpaidOrder(string orderCode)
    {
        var order = await _db.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.OrderCode == orderCode);

        if (order == null) return NotFound();
        if (order.IsPaid || order.Status != Models.OrderStatus.Pending)
            return BadRequest(new { message = "Không thể hủy đơn hàng đã thanh toán hoặc đang xử lý." });

        // Hoàn trả kho Redis & SQL Server
        var itemsToRestore = order.Items.Select(i => (i.ProductId, i.Quantity)).ToList();
        try { await _inventory.RestoreStockAsync(itemsToRestore); }
        catch { }

        foreach (var item in order.Items)
        {
            await _db.Products
                .Where(p => p.Id == item.ProductId)
                .ExecuteUpdateAsync(s => s
                    .SetProperty(p => p.Stock, p => p.Stock + item.Quantity)
                    .SetProperty(p => p.SoldCount, p => p.SoldCount - item.Quantity));
        }

        _db.Orders.Remove(order);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Đã hủy đơn hàng." });
    }


    // GET /api/orders — Admin: danh sách tất cả đơn hàng
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<object>> GetAllOrders(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? status = null)
    {
        var query = _db.Orders
            .Include(o => o.Items)
            .AsQueryable();

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<Models.OrderStatus>(status, out var st))
            query = query.Where(o => o.Status == st);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(o => new
            {
                o.Id, o.OrderCode,
                Status = o.Status.ToString(),
                o.ReceiverName, o.ReceiverPhone,
                o.FinalAmount, o.IsPaid, o.CreatedAt
            })
            .ToListAsync();

        return Ok(new { Total = total, Page = page, PageSize = pageSize, Items = items });
    }

    // PUT /api/orders/{id}/status — Admin: cập nhật trạng thái
    [HttpPut("{id:int}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateStatus(int id, [FromBody] UpdateOrderStatusRequest req)
    {
        var order = await _db.Orders.FindAsync(id);
        if (order is null) return NotFound();

        if (!Enum.TryParse<Models.OrderStatus>(req.Status, out var newStatus))
            return BadRequest(new { message = "Trạng thái không hợp lệ." });

        order.Status = newStatus;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    public class SePayWebhookRequest
    {
        public int id { get; set; }
        public string gateway { get; set; } = string.Empty;
        public string transactionDate { get; set; } = string.Empty;
        public string accountNumber { get; set; } = string.Empty;
        public string code { get; set; } = string.Empty;
        public string content { get; set; } = string.Empty;
        public string transferType { get; set; } = string.Empty;
        public decimal transferAmount { get; set; }
        public decimal accumulated { get; set; }
        public string referenceCode { get; set; } = string.Empty;
    }

    // POST /api/orders/sepay-ipn — SePay Webhook
    [HttpPost("sepay-ipn")]
    [AllowAnonymous]
    public async Task<IActionResult> SePayIpn([FromBody] SePayWebhookRequest req)
    {
        // 1. Validate API Key
        var expectedToken = $"Apikey {_sepayOptions.ApiKey}";
        if (!Request.Headers.TryGetValue("Authorization", out var authHeader) || authHeader != expectedToken)
        {
            _logger.LogWarning("[SePay] Invalid ApiKey in webhook");
            return Unauthorized(new { success = false, message = "Invalid ApiKey" });
        }

        if (req.transferType != "in")
            return Ok(new { success = true, message = "Ignored non-incoming transaction" });

        // Tẩu thoát chuỗi ND chuyển khoản để lấy mã Đơn Hàng "ORD-YYYYMMDD-XXXX"
        // Thường content là: TRANG THANH TOAN DON HANG ORD-20231120-1234
        var match = System.Text.RegularExpressions.Regex.Match(req.content, @"ORD-\d{8}-\d{4}", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
        if (!match.Success)
        {
            _logger.LogWarning("[SePay] Webhook content does not contain OrderCode: {Content}", req.content);
            return Ok(new { success = true, message = "No order code found in content" });
        }

        var orderCode = match.Value.ToUpper();
        
        var order = await _db.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.OrderCode == orderCode);

        if (order is null)
        {
            _logger.LogWarning("[SePay] Order not found: {OrderCode}", orderCode);
            return Ok(new { success = true, message = "Order not found" });
        }

        if (order.IsPaid)
            return Ok(new { success = true, message = "Order already paid" });

        if (req.transferAmount >= order.FinalAmount)
        {
            // Thanh toán thành công (đủ hoặc dư tiền)
            order.IsPaid              = true;
            order.PaidAt              = DateTime.UtcNow;
            order.VnpayTransactionId  = req.referenceCode; // Lưu Reference vào đây (hoặc đổi tên DB)
            order.Status              = Models.OrderStatus.Processing;
            await _db.SaveChangesAsync();

            // Gửi email hóa đơn
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == order.UserId);
            var customerEmail = user?.Email;

            if (!string.IsNullOrEmpty(customerEmail))
            {
                var emailBody = BuildInvoiceEmailBody(order);
                // Fire and forget
                _ = _email.SendEmailAsync(customerEmail, $"Hóa Đơn Điện Tử (VietQR) - Đơn hàng {order.OrderCode}", emailBody);
            }
        }
        else
        {
            _logger.LogWarning("[SePay] Order {OrderCode} payment amount not enough. Need {Needed}, Got {Got}", orderCode, order.FinalAmount, req.transferAmount);
            // Bạn có thể xử lý trạng thái thanh toán thiếu ở đây tùy nghiệp vụ.
        }

        return Ok(new { success = true });
    }

    private string BuildInvoiceEmailBody(Order order, bool isCod = false)
    {
        var itemsHtml = string.Join("", order.Items.Select(item => $@"
            <tr>
                <td style='padding: 12px; border-bottom: 1px solid #eee; color: #374151;'>{item.ProductName}</td>
                <td style='padding: 12px; border-bottom: 1px solid #eee; text-align: center; color: #374151;'>{item.Quantity}</td>
                <td style='padding: 12px; border-bottom: 1px solid #eee; text-align: right; color: #374151;'>{item.UnitPrice:N0} đ</td>
                <td style='padding: 12px; border-bottom: 1px solid #eee; text-align: right; color: #374151;'>{(item.Quantity * item.UnitPrice):N0} đ</td>
            </tr>
        "));

        var paymentTypeLabel = isCod ? "Thanh toán khi nhận hàng (COD)" : "Chuyển khoản (VietQR)";
        var paymentTypeColor = isCod ? "#d97706" : "#4f46e5";
        var headerTitle = isCod ? "XÁC NHẬN ĐƠN HÀNG" : "HÓA ĐƠN ĐIỆN TỬ";
        var greeting = isCod
            ? "Cảm ơn bạn đã đặt hàng tại Nội Thất Sang Trọng. Đơn hàng của bạn đã được ghi nhận và sẽ được giao tận nơi. Bạn sẽ thanh toán khi nhận hàng."
            : "Cảm ơn bạn đã mua sắm tại Nội Thất Sang Trọng. Dưới đây là biên lai thanh toán chuyển khoản qua VietQR cho đơn hàng của bạn.";

        var transactionRow = isCod ? "" : $@"
                            <tr>
                                <td style='padding: 5px 0; color: #6b7280;'>Mã GD Ngân hàng:</td>
                                <td style='padding: 5px 0; color: #111827; font-weight: 500;'>{order.VnpayTransactionId}</td>
                            </tr>
                            <tr>
                                <td style='padding: 5px 0; color: #6b7280;'>Ngày giao dịch:</td>
                                <td style='padding: 5px 0; color: #111827; font-weight: 500;'>{order.PaidAt?.AddHours(7):dd/MM/yyyy HH:mm}</td>
                            </tr>";

        return $@"
        <html>
        <body style='font-family: Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 20px;'>
            <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);'>
                <div style='background-color: {paymentTypeColor}; padding: 30px; text-align: center; color: white;'>
                    <h1 style='margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 1px;'>{headerTitle}</h1>
                    <p style='margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;'>Nội Thất Sang Trọng</p>
                </div>
                
                <div style='padding: 30px;'>
                    <div style='margin-bottom: 30px;'>
                        <p style='margin: 0 0 10px 0; color: #374151; font-size: 16px;'>Xin chào <strong style='color: #111827;'>{order.ReceiverName}</strong>,</p>
                        <p style='margin: 0; color: #4b5563; line-height: 1.6;'>{greeting}</p>
                    </div>

                    <div style='background-color: #f9fafb; border-radius: 6px; padding: 20px; margin-bottom: 30px;'>
                        <table style='width: 100%; border-collapse: collapse;'>
                            <tr>
                                <td style='padding: 5px 0; color: #6b7280; width: 40%;'>Mã đơn hàng:</td>
                                <td style='padding: 5px 0; color: #111827; font-weight: 500;'>{order.OrderCode}</td>
                            </tr>
                            {transactionRow}
                            <tr>
                                <td style='padding: 5px 0; color: #6b7280;'>Loại thanh toán:</td>
                                <td style='padding: 5px 0; color: {paymentTypeColor}; font-weight: 600;'>{paymentTypeLabel}</td>
                            </tr>
                        </table>
                    </div>

                    <h3 style='color: #111827; font-size: 18px; margin-bottom: 15px; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;'>Chi Tiết Sản Phẩm</h3>
                    <table style='width: 100%; border-collapse: collapse; margin-bottom: 30px;'>
                        <thead>
                            <tr style='background-color: #f9fafb;'>
                                <th style='padding: 12px; text-align: left; color: #374151; font-weight: 600; font-size: 14px; border-bottom: 2px solid #e5e7eb;'>Tên sản phẩm</th>
                                <th style='padding: 12px; text-align: center; color: #374151; font-weight: 600; font-size: 14px; border-bottom: 2px solid #e5e7eb;'>SL</th>
                                <th style='padding: 12px; text-align: right; color: #374151; font-weight: 600; font-size: 14px; border-bottom: 2px solid #e5e7eb;'>Giá</th>
                                <th style='padding: 12px; text-align: right; color: #374151; font-weight: 600; font-size: 14px; border-bottom: 2px solid #e5e7eb;'>Tổng</th>
                            </tr>
                        </thead>
                        <tbody>
                            {itemsHtml}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan='3' style='padding: 15px 12px; text-align: right; font-weight: 600; color: #374151;'>Tạm tính:</td>
                                <td style='padding: 15px 12px; text-align: right; font-weight: 600; color: #111827;'>{order.TotalAmount:N0} đ</td>
                            </tr>
                            <tr>
                                <td colspan='3' style='padding: 0 12px 15px; text-align: right; font-weight: 600; color: #ef4444;'>Giảm giá:</td>
                                <td style='padding: 0 12px 15px; text-align: right; font-weight: 600; color: #ef4444;'>-{order.DiscountAmount:N0} đ</td>
                            </tr>
                            <tr>
                                <td colspan='3' style='padding: 15px 12px; text-align: right; font-weight: bold; color: #111827; font-size: 18px; border-top: 2px solid #e5e7eb;'>TỔNG THANH TOÁN:</td>
                                <td style='padding: 15px 12px; text-align: right; font-weight: bold; color: #4f46e5; font-size: 18px; border-top: 2px solid #e5e7eb;'>{order.FinalAmount:N0} đ</td>
                            </tr>
                        </tfoot>
                    </table>
                    
                    <div style='text-align: center; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; padding-top: 20px;'>
                        <p style='margin: 0 0 5px 0;'>Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ:</p>
                        <p style='margin: 0; color: #4f46e5; font-weight: 500;'>hotro@noithatsangtrong.vn | 0123 456 789</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
        ";
    }
}

public record UpdateOrderStatusRequest(string Status);
