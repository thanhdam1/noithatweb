# Spec 013: Hệ thống Gợi ý Sản phẩm bằng AI (ML.NET Collaborative Filtering)

## 1. Backend (Huấn luyện & Dự đoán bằng ML.NET)
- **Cài đặt thư viện:** Thêm 2 NuGet packages `Microsoft.ML` và `Microsoft.ML.Recommender` vào project `Web_NoiThat.Server`.
- **Chuẩn bị Dữ liệu (Data Prep):**
  - Tạo class `ProductEntry` (UserId, ProductId, Label/Score).
  - Điểm Score được tính dựa trên dữ liệu thật từ DB: User đã mua sản phẩm (Score = 5), User đã đánh giá tốt (Score = 4-5).
- **Service AI (`RecommendationService.cs`):**
  - Hàm `TrainModelAsync()`: Lấy dữ liệu từ DB, dùng thuật toán `MatrixFactorizationTrainer` để huấn luyện AI. Lưu model ra file `recommendation_model.zip`.
  - Hàm `Predict(userId, productId)`: Load file zip và dự đoán xem user này có thích sản phẩm này không (trả về điểm Score dự đoán).
- **Tạo API:** `GET /api/products/recommendations` (Yêu cầu `[Authorize]`). Gọi `RecommendationService` để lấy danh sách tất cả ProductId, dự đoán điểm số cho user hiện tại, sort giảm dần và trả về Top 8 sản phẩm có điểm cao nhất.
- **Fallback:** Nếu model chưa sẵn sàng hoặc user mới (cold start), trả về sản phẩm bán chạy nhất (best seller).

## 2. Frontend (Hiển thị gợi ý "Đo ni đóng giày")
- **Component `AIRecommendations.jsx`:**
  - Tạo một section Grid sản phẩm với tiêu đề: *"Dành riêng cho bạn"* hoặc *"Có thể bạn sẽ thích"*.
  - Badge "AI Powered" với icon Sparkles.
  - Gắn component này vào trang chủ (`HomePage.jsx`) (chỉ hiển thị nếu user đã đăng nhập) và phần dưới cùng của trang Giỏ hàng (`CartPage.jsx`) để kích thích mua thêm (Cross-sell).
  - Gọi API `/api/products/recommendations` để lấy dữ liệu.

## 3. Files đã tạo/sửa
- `Services/RecommendationService.cs` — Service AI chính
- `Controllers/ProductsController.cs` — Thêm endpoint recommendations
- `Program.cs` — Đăng ký DI + train model khi khởi động
- `web_noithat.client/src/api/products.ts` — Thêm getRecommendations
- `web_noithat.client/src/components/product/AIRecommendations.jsx` — Component mới
- `web_noithat.client/src/pages/HomePage.jsx` — Tích hợp AI section
- `web_noithat.client/src/pages/CartPage.jsx` — Tích hợp cross-sell section