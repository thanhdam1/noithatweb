# 012 – Performance: Image Lazy Loading

## Mục tiêu
Thêm thuộc tính `loading="lazy"` vào tất cả các thẻ `<img>` trong Frontend để cải thiện hiệu suất tải trang, giảm bandwidth ban đầu và cải thiện Core Web Vitals (đặc biệt LCP & FID).

## Ngoại lệ (KHÔNG thêm lazy load)
- **Ảnh Banner đầu trang chủ** (`HomePage.jsx` – hero image): Ảnh nằm trên fold, cần load ngay để đảm bảo LCP tốt.
- **Ảnh chính trong ProductDetailPage** (`ProductGallery.jsx` – main image + lightbox image): Ảnh sản phẩm chính là nội dung quan trọng nhất, phải hiển thị ngay.

## Tối ưu LCP cho Hero Banner
- **Vấn đề**: Lighthouse báo LCP 8.85s do sử dụng `div` + CSS `background-image` – trình duyệt không thể phát hiện ảnh cho đến khi CSS được parse.
- **Giải pháp**: Thay thế `<div>` bằng `<img>` với:
  - `className="absolute inset-0 w-full h-full object-cover -z-10"` – giữ nguyên hiệu ứng full-cover như background-image.
  - `fetchpriority="high"` – ưu tiên tải ảnh này trước tất cả resource khác.
  - **KHÔNG** dùng `loading="lazy"` ở đây.

## Các file đã được cập nhật

### Customer Pages
| File | Vị trí | Mô tả |
|------|--------|-------|
| `HomePage.jsx` | Category icons, avatar testimonial, brand logos, category section images, story images, TikTok thumbnails, blog post images | 9 vị trí |
| `ProductDetailPage.jsx` | Review images | 1 vị trí |
| `CartPage.jsx` | Cart item images | 1 vị trí |
| `MyOrdersPage.jsx` | Order item images | 1 vị trí |
| `WishlistPage.jsx` | *(đã có sẵn `loading="lazy"`)* | 0 thay đổi |
| `BlogPage.jsx` | Banner + post cover images | 2 vị trí |
| `BlogDetailPage.jsx` | Cover image | 1 vị trí |
| `CollectionPage.jsx` | Banner image | 1 vị trí |

### Components
| File | Vị trí | Mô tả |
|------|--------|-------|
| `ProductCard.jsx` | *(đã có sẵn `loading="lazy"`)* | 0 thay đổi |
| `ProductGallery.jsx` | Sub-image thumbnails | 1 vị trí (ảnh chính được giữ nguyên) |

### Admin Pages
| File | Vị trí | Mô tả |
|------|--------|-------|
| `AdminProducts.jsx` | Product thumbnails | 1 vị trí |
| `AdminOrders.jsx` | Order item images | 1 vị trí |
| `AdminReviews.jsx` | Review images | 1 vị trí |
| `AdminBlog.jsx` | Blog cover images | 1 vị trí |

## Lưu ý kỹ thuật
- Tất cả class Tailwind và thuộc tính `alt` hiện có đều được giữ nguyên.
- `loading="lazy"` là thuộc tính HTML native, không cần thêm thư viện.
- Trình duyệt tự quyết định khi nào bắt đầu tải ảnh dựa trên vị trí scroll.