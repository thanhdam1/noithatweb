# 007 - Chức năng Đơn hàng của tôi (My Orders)

## Trạng thái: Hoàn thành

## 1. Backend
- **GET /api/orders/my**:
  - Trả về danh sách đơn hàng của user đang đăng nhập.
  - Bao gồm `OrderDetailDto` chứa đầy đủ thông tin: `Mã đơn hàng, Trạng thái, Tổng tiền, Ngày đặt`.
  - Liên kết bảng `OrderItems` và bảng `Product` để lấy `ProductName`, `UnitPrice`, `Quantity` và ảnh minh họa `MainImageUrl`.
- **PUT /api/orders/{id}/cancel**:
  - Endpoint cho phép User hủy đơn hàng.
  - Điều kiện: Đơn hàng do chính User đặt và đang ở trạng thái `Pending` (Chờ duyệt).
  - Hành động: 
    - Cập nhật `Status` đơn hàng thành `Cancelled`.
    - **Rollback Redis**: Gọi `_inventory.RestoreStockAsync` để hoàn trả item.
    - **Rollback SQL**: Dùng `ExecuteUpdateAsync` thay đổi `Stock` và `SoldCount` của Database.

## 2. Frontend
- **orders.ts (API Client)**:
  - Cập nhật `getMyOrders` và thêm hàm `cancelOrder`.
- **MyOrdersPage.jsx**:
  - Layout hiển thị lịch sử mua hàng sang trọng (Màu sắc `craft-brown`, `craft-amber` chủ đạo cực kỳ premium).
  - Có các `Badge` màu hiển thị trạng thái tương ứng (`Chờ duyệt`, `Đang chuẩn bị`, `Đang giao`, `Đã giao`, `Đã hủy`).
  - Danh sách sản phẩm mua hiển thị rải đầy đủ, click "Mua lại" để tìm kiếm lại sản phẩm.
  - Kèm theo nút "Hủy đơn hàng" ngay trên thẻ sản phẩm (chỉ hiển thị khi đơn hàng đang ở trạng thái `Pending`), có animation loading (`cancelling`).
- **Header & Routing**:
  - Đã tích hợp `App.jsx` với đường dẫn `/don-hang-cua-toi`.
  - Cập nhật dropdown ở `Header.jsx` cho liên kết tới `/don-hang-cua-toi`.