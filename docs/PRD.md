# Product Requirements Document (PRD)

## Project: Web_NoiThat

### Overview
Web_NoiThat là một nền tảng thương mại điện tử và dịch vụ nội thất toàn diện.
Dự án được xây dựng nhằm mục đích trưng bày các sản phẩm nội thất chất lượng cao, 
cung cấp công cụ đặt lịch tư vấn thiết kế, và cho phép khách hàng mua sắm, thanh toán trực tuyến liền mạch qua cổng VNPay. 
Website được phát triển bằng Next.js (React App Router) và Tailwind CSS và VSP.NET,
tập trung vào trải nghiệm trực quan, hiệu năng cao và khả năng quản trị mạnh mẽ.

### Goals
Tối ưu hóa khả năng trưng bày: Trình bày sản phẩm trực quan với hệ thống ảnh đa chiều (ảnh chính/phụ) và thông số kỹ thuật chi tiết.
Thúc đẩy tỷ lệ chuyển đổi (Conversion Rate): Cung cấp đa dạng luồng chuyển đổi: từ việc "Đặt lịch tư vấn" (kèm file mặt bằng) đến việc "Thêm vào giỏ hàng" và "Săn sale".

Thanh toán tiện lợi: Tích hợp cổng thanh toán VNPay giúp tự động hóa quy trình thu tiền cọc thiết kế và mua lẻ sản phẩm.
Quản trị toàn diện: Cung cấp cho Admin một Dashboard tập trung để quản lý toàn bộ vòng đời của Sản phẩm, Đơn hàng, Lịch hẹn và Nội dung.

### Features
1. Giao diện Khách hàng (Customer Facing)
Trang chủ: Banner hero thu hút, Flash Sale (Đồng hồ đếm ngược), slider sản phẩm nổi bật, section Cảm hứng không gian (Lookbook).

Danh mục sản phẩm: * Bộ lọc (Filter) đa chiều: Theo chất liệu (Gỗ, Da), Phong cách (Minimalist, Indochine), Khoảng giá, Màu sắc.

Sắp xếp (Sort): Mới nhất, Giá tăng/giảm, Bán chạy nhất.

Chi tiết sản phẩm:

Thư viện ảnh: 1 Ảnh chính (Main Image) kích thước lớn và dải Ảnh phụ (Sub-images) với tính năng phóng to (Zoom/Lightbox) để xem kỹ bề mặt vật liệu.

Thông số kỹ thuật chi tiết (Dài x Rộng x Cao, Khối lượng).

Gợi ý "Sản phẩm mua kèm".

Hệ thống Đặt lịch tư vấn:

Form thu thập: Tên, SĐT, Email, Nhu cầu (Thiết kế mới, Cải tạo, Mua lẻ).

Bộ chọn Ngày/Giờ (Date & Time Picker).

Upload file đính kèm (Mặt bằng PDF, ảnh tham khảo).

Giỏ hàng & Thanh toán (Checkout - Tích hợp VNPay):

Thêm/Sửa/Xóa sản phẩm trong giỏ hàng. Nhập mã giảm giá (Voucher).

Thanh toán trực tuyến qua VNPay (VNPAY-QR, Thẻ ATM nội địa, Thẻ tín dụng quốc tế).
Thanh Toán kém xuất hóa đơn (One-click checkout) cho khách đã đăng nhập và có thông tin thanh toán lưu sẵn.
Thanh toán phí đặt cọc giữ chỗ (dành cho dịch vụ tư vấn thiết kế).

Tương tác & Cá nhân hóa:

Đăng ký/Đăng nhập (Email, Google) để quản lý đơn hàng/lịch hẹn.

Đánh giá & Nhận xét: Chấm điểm 1-5 sao, viết bình luận và tải lên ảnh thực tế.

Lưu vào Danh sách Yêu thích (Wishlist).

Thanh tìm kiếm (Search bar) có tự động gợi ý (Auto-suggest).

2. Giao diện Quản trị viên (Admin Dashboard)
Quản lý Sản phẩm: CRUD sản phẩm, phân loại danh mục, quản lý tồn kho. Kéo thả (Drag & Drop) để sắp xếp thứ tự Ảnh chính và Ảnh phụ.

Quản lý Lịch hẹn: Theo dõi danh sách đặt lịch, tải file đính kèm mặt bằng của khách, cập nhật trạng thái xử lý.

Quản lý Đơn hàng & Thanh toán: Theo dõi danh sách đơn mua lẻ/tiền cọc, đối soát trạng thái thanh toán VNPay (Real-time qua Webhook), xử lý hoàn tiền (Refund).

Quản lý Khuyến mãi (Marketing): Khởi tạo Flash Sale (chọn mốc thời gian, sản phẩm), tạo Mã giảm giá (Voucher).

Quản lý Đánh giá & Nội dung: Duyệt/ẩn bình luận của khách, phản hồi đánh giá. Đăng tải bài viết Blog/Lookbook.
Database: Sử dụng SQL Server chạy localhost để quản lý Schema.

API Testing: Xuất file Postman Collection (JSON) để kiểm thử các Endpoint.

Data Model: Thêm bảng Category có quan hệ 1-N với Product (Một danh mục "Phòng khách" có nhiều sản phẩm).
Dưới đây là danh sách các Categories và Slugs tương ứng:
STTTên Danh MụcSlug (Gợi ý)
1 Giỏ & Khay Đựng Đồ gio-khay-dung-do
2 Đèn Mây Tre Trang Trí den-may-tre-trang-tri
3 Đồ Nội Thất Tự Nhiên do-noi-that-tu-nhien
4 Phụ Kiện Thời Trang Thủ Công phu-kien-thoi-trang-thu-cong
5 Gương Trang Trí guong-trang-tri
6 Kệ & Giá Treo Decor ke-gia-treo-decor
7 Trang Trí Tường trang-tri-tuong
8 Lọ Hoa & Chậu Cây Decor lo-hoa-chau-cay-decor
9 Quà Tặng Thủ Công qua-tang-thu-cong
10 Bộ Sưu Tập bo-suu-tap

### Non-Functional Requirements
Hiệu năng: Tốc độ tải trang dưới 3s, hình ảnh phải được tự động nén và chuyển sang định dạng WebP.

Đáp ứng: Chuẩn Responsive trên Mobile, Tablet, Desktop.

Bảo mật: Validate chặt chẽ các form đầu vào, bảo vệ route Admin bằng Authentication, xử lý chữ ký bảo mật (Checksum) của VNPay an toàn trên Server.

### Out of Scope
Công cụ thiết kế 3D/AR trực tiếp trên web.

Ứng dụng di động Native (iOS/Android).
