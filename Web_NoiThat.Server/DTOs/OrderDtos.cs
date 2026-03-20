namespace Web_NoiThat.Server.DTOs;

// ── CART (Client-side state, gửi lên khi checkout) ───────

public record CartItemDto(
    int ProductId,
  string ProductName,
    string MainImageUrl,
    decimal UnitPrice,
    int Quantity
);

// ── ORDER REQUEST ─────────────────────────────────────────

public record CreateOrderRequest(
    OrderType Type,              // Retail | DesignDeposit
    string ReceiverName,
 string ReceiverPhone,
    string ReceiverAddress,
    string? VoucherCode,
    string PaymentMethod,        // "COD" | "VNPAY"
    IEnumerable<CartItemDto> Items
);

public enum OrderType { Retail, DesignDeposit }

// ── ORDER RESPONSE ────────────────────────────────────────

public record OrderSummaryDto(
    int Id,
    string OrderCode,
    string Status,
    decimal FinalAmount,
    bool IsPaid,
  DateTime CreatedAt
);

public record OrderDetailDto(
    int Id,
    string OrderCode,
    string Status,
    string ReceiverName,
    string ReceiverPhone,
    string ReceiverAddress,
    decimal TotalAmount,
    decimal DiscountAmount,
    decimal FinalAmount,
    bool IsPaid,
    string? VnpayTransactionId,
    IEnumerable<CartItemDto> Items,
    DateTime CreatedAt
);
