using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_NoiThat.Server.Data;
using Web_NoiThat.Server.DTOs;
using Web_NoiThat.Server.Models;

namespace Web_NoiThat.Server.Controllers;

/// <summary>
/// GET  /api/vouchers              — Danh sách voucher công khai (active, chưa hết hạn)
/// POST /api/vouchers/validate     — Kiểm tra voucher hợp lệ + tính số tiền giảm
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class VouchersController : ControllerBase
{
    private readonly AppDbContext _db;
    public VouchersController(AppDbContext db) => _db = db;

    // GET /api/vouchers
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PublicVoucherDto>>> GetPublic()
    {
        var now = DateTime.UtcNow;
        var vouchers = await _db.Vouchers
            .Where(v => v.IsActive
                && (v.ExpiresAt == null || v.ExpiresAt > now)
                && (v.MaxUsageCount == null || v.UsedCount < v.MaxUsageCount))
            .OrderBy(v => v.Id)
            .Select(v => new PublicVoucherDto(
                v.Code,
                v.DiscountPercent,
                v.MaxDiscountAmount,
                v.MinOrderAmount,
                v.ExpiresAt))
            .ToListAsync();

        return Ok(vouchers);
    }

    // POST /api/vouchers/validate
    [HttpPost("validate")]
    public async Task<ActionResult> Validate([FromBody] ValidateVoucherRequest req)
    {
        var voucher = await _db.Vouchers.FirstOrDefaultAsync(v =>
            v.Code == req.Code && v.IsActive &&
            (v.ExpiresAt == null || v.ExpiresAt > DateTime.UtcNow) &&
            (v.MaxUsageCount == null || v.UsedCount < v.MaxUsageCount));

        if (voucher is null)
            return BadRequest(new { message = "Mã giảm giá không hợp lệ hoặc đã hết hạn." });

        if (voucher.MinOrderAmount.HasValue && req.OrderAmount < voucher.MinOrderAmount)
            return BadRequest(new { message = $"Đơn hàng tối thiểu {voucher.MinOrderAmount:N0}đ để dùng mã này." });

        var discount = req.OrderAmount * (voucher.DiscountPercent / 100m);
        if (voucher.MaxDiscountAmount.HasValue && discount > voucher.MaxDiscountAmount)
            discount = voucher.MaxDiscountAmount.Value;

        return Ok(new {
            isValid = true,
            discountAmount = discount,
            code = voucher.Code,
            discountPercent = voucher.DiscountPercent,
            maxDiscountAmount = voucher.MaxDiscountAmount
        });
    }

    // POST /api/vouchers
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<Voucher>> CreateVoucher([FromBody] Voucher req)
    {
        // Simple validation or default assigning
        req.Code = req.Code?.ToUpper()?.Trim() ?? string.Empty;
        req.IsActive = true;
        
        _db.Vouchers.Add(req);
        await _db.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetPublic), new { id = req.Id }, req);
    }

    // DELETE /api/vouchers/{id}
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteVoucher(int id)
    {
        var voucher = await _db.Vouchers.FindAsync(id);
        if (voucher is null) return NotFound();

        _db.Vouchers.Remove(voucher);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
