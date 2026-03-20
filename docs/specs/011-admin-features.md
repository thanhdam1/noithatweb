# Spec 009: Hoàn thiện tính năng Quản trị viên (Admin Dashboard)

## 1. Báo cáo Doanh thu (Revenue Report)
- **Backend**: Thêm API `GET /api/admin/reports/revenue` (yêu cầu role Admin). Lấy tổng doanh thu, tổng số đơn hàng đã thanh toán (`Status = Paid/Completed`).
- **Frontend (`AdminDashboard.jsx`)**: Cài đặt `recharts` để vẽ biểu đồ doanh thu theo thời gian. Hiển thị các thẻ thống kê: Tổng doanh thu, Số đơn, Số user.

## 2. Quản lý Người dùng (User Management)
- **Backend**: `GET /api/admin/users` (Lấy danh sách) và `PUT /api/admin/users/{id}/toggle-lock` (Khóa/Mở khóa tài khoản).
- **Frontend (`AdminUsers.jsx`)**: Bảng danh sách User và nút Action Khóa/Mở khóa.

## 3. Hoàn thiện Flash Sale & Voucher
- **Backend**: Bổ sung API tạo/xóa Flash Sale và xóa Voucher.
- **Frontend (`AdminPromotions.jsx`)**: Form tạo Flash Sale (chọn sản phẩm, set giá, số lượng, thời gian). Thêm nút Xóa cho cả Flash Sale và Voucher đang chạy.

## 4. Quản lý Đánh giá Sản phẩm (Review Management) - [MỚI BỔ SUNG]
- **Backend (AdminReviewsController)**:
  - `GET /api/admin/reviews`: Lấy danh sách tất cả đánh giá của hệ thống (phân trang, sắp xếp mới nhất, kèm thông tin User và Product).
  - `PUT /api/admin/reviews/{id}/toggle-status`: Ẩn/Hiện đánh giá (thay đổi cờ `IsApproved`).
  - `PUT /api/admin/reviews/{id}/reply`: Admin trả lời đánh giá (cập nhật nội dung vào trường `AdminReply` trong DB).
- **Frontend (`AdminReviews.jsx`)**:
  - Tạo trang Quản lý Đánh giá (thêm vào Menu Sidebar).
  - Hiển thị danh sách dạng bảng: Tên SP, Người review, Điểm số (1-5 sao), Nội dung, Trạng thái (Đang hiện / Đã ẩn).
  - Thêm cột Action: 
    - Nút 👁️ (Ẩn/Hiện review).
    - Nút 💬 (Trả lời) -> Mở Modal để Admin nhập lời cảm ơn hoặc giải quyết khiếu nại.