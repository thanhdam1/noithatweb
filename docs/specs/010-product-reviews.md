# Spec 010: Hệ thống Đánh giá Sản phẩm (Product Reviews & Ratings)

## 1. Backend (API Logic)
- **Tạo `ReviewsController`** với API `POST /api/reviews` (Yêu cầu `[Authorize]`).
- **Input (FormData)**: `ProductId` (int), `Rating` (int 1-5), `Comment` (string), `Images` (List<IFormFile> - tối đa 3 ảnh).
- **Business Logic (Bảo mật & Chống Spam)**:
  1. Lấy `userId` từ token hiện tại.
  2. **Kiểm tra Verified Purchase:** Query bảng `Order` và `OrderItem`. Đảm bảo user này đã có ít nhất 1 đơn hàng chứa `ProductId` này và trạng thái đơn hàng là `Paid` hoặc `Completed`. Nếu chưa mua, trả về lỗi 403 Forbidden ("Bạn cần mua sản phẩm này để đánh giá").
  3. Xử lý lưu ảnh: Lưu file vật lý vào `wwwroot/uploads/reviews` và tạo các bản ghi vào bảng `ReviewImage`.
  4. Lưu vào bảng `Review` với trạng thái `IsApproved = true` (Tạm thời cho phép hiện luôn để test, sau này Admin có thể ẩn đi nếu vi phạm).

## 2. Frontend (React UI)
- **Cập nhật `ProductDetailPage.jsx`**:
  - Ở section Đánh giá, hiển thị điểm số trung bình (ví dụ: 4.8/5 sao) tính toán từ danh sách reviews.
  - Hiển thị nút **"Viết đánh giá"** (Chỉ hiển thị khi đã đăng nhập).
- **Component `ReviewModal.jsx` (hoặc Form inline)**:
  - Form chọn số Sao (từ 1 đến 5, có thể dùng icon Star click được).
  - Khung Textarea để nhập bình luận.
  - Nút Upload ảnh (cho chọn nhiều file `accept="image/*"`), hiển thị ảnh preview trước khi gửi.
  - Khi submit thành công: Gọi API lấy lại chi tiết sản phẩm để cập nhật danh sách review mới nhất ra màn hình.