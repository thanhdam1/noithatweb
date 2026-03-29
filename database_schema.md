# Thiết Kế Cơ Sở Dữ Liệu (Database Schema)

Dưới đây là cấu trúc các bảng trong Cơ sở dữ liệu được dịch ngược chính xác từ các lớp thực thể (Models) trong C#. Các thay đổi cấu trúc dữ liệu như tham chiếu đối tượng (`ICollection<T>` hay tham chiếu con) được thể hiện thông qua các cột Khóa ngoại (Foreign Key - FK).

---

## 1. Bảng [AppUser](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/AppUser.cs#5-17) (Tài khoản người dùng)
Kế thừa từ `IdentityUser` của ASP.NET Core Identity. Bảng tự động chứa các cột có sẵn như `Id`, `UserName`, `Email`, `PhoneNumber`, `PasswordHash`,...

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | ID người dùng | string | PK (Kế thừa từ IdentityUser) |
| `FullName` | Họ và tên | nvarchar | Mặc định: `""` |
| `AvatarUrl` | Đường dẫn ảnh đại diện | nvarchar | Có thể NULL |
| `DefaultAddress` | Địa chỉ mặc định | nvarchar | Có thể NULL |
| `CreatedAt` | Thời điểm tạo tài khoản | datetime | Mặc định: `DateTime.UtcNow` |

---

## 2. Bảng [Appointment](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/Appointment.cs#21-50) (Lịch hẹn tư vấn)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính lịch hẹn | int | PK, Tự tăng |
| `UserId` | Mã người dùng (nếu có tài khoản) | string | FK (AppUser), Có thể NULL |
| `FullName` | Họ tên khách hàng hẹn | nvarchar | Mặc định: `""` |
| `Phone` | Số điện thoại | nvarchar | Mặc định: `""` |
| `Email` | Email khách hàng | nvarchar | Mặc định: `""` |
| `Need` | Nhu cầu tư vấn | int (enum) | `0`: Thiết kế mới, `1`: Cải tạo, `2`: Mua lẻ |
| `AppointmentDate` | Ngày hẹn | datetime | |
| `AppointmentTime` | Giờ hẹn | time | |
| `AttachmentUrl` | Link file mặt bằng/ảnh đính kèm | nvarchar | Có thể NULL |
| `AttachmentFileName` | Tên file đính kèm | nvarchar | Có thể NULL |
| `DepositAmount` | Số tiền cọc thiết kế (nếu có) | decimal | Có thể NULL |
| `IsDepositPaid` | Trạng thái đã cọc | bit (bool) | Mặc định: `false` |
| `VnpayTransactionId` | Mã giao dịch VNPay | nvarchar | Có thể NULL |
| `LinkedOrderId` | ID đơn hàng liên kết (nếu có) | int | FK (Order), Có thể NULL |
| `Status` | Trạng thái lịch hẹn | int (enum) | `0`: Mới đặt, `1`: Đã xác nhận, `2`: Đã xong, `3`: Đã hủy |
| `AdminNote` | Ghi chú từ quản trị viên | nvarchar | Có thể NULL |
| `CreatedAt` | Thời điểm đặt lịch | datetime | Mặc định: `DateTime.UtcNow` |

---

## 3. Bảng [BlogPost](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/BlogPost.cs#3-17) (Bài viết / Lookbook)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính bài viết | int | PK, Tự tăng |
| `Title` | Tiêu đề bài viết | nvarchar | Mặc định: `""` |
| `Slug` | Đường dẫn URL chuẩn SEO | nvarchar | Mặc định: `""` |
| `Excerpt` | Đoạn trích dẫn ngắn | nvarchar | Mặc định: `""` |
| `Content` | Nội dung chi tiết (HTML/Markdown) | nvarchar(max) | Mặc định: `""` |
| `CoverImageUrl` | Link ảnh bìa bài viết | nvarchar | Có thể NULL |
| `AuthorId` | ID tác giả bài viết | string | FK (AppUser), Có thể NULL |
| `IsPublished` | Đã xuất bản lên web chưa? | bit (bool) | Mặc định: `false` |
| `Type` | Phân loại bài viết | nvarchar | `"Blog"` hoặc `"Lookbook"` |
| `CreatedAt` | Thời gian tạo | datetime | Mặc định: `DateTime.UtcNow` |

---

## 4. Bảng [Category](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/Category.cs#7-43) (Danh mục sản phẩm)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính danh mục | int | PK, Tự tăng |
| `Name` | Tên danh mục hiển thị | nvarchar | Mặc định: `""` |
| `Slug` | Đường dẫn URL chuẩn SEO | nvarchar | Mặc định: `""` |
| `Description` | Mô tả ngắn danh mục | nvarchar | Có thể NULL |
| `ImageUrl` | Link ảnh đại diện danh mục | nvarchar | Có thể NULL |
| `Icon` | Tên class / icon đại diện | nvarchar | Có thể NULL |
| `SortOrder` | Vị trí sắp xếp | int | Mặc định: `0` |
| `IsActive` | Kích hoạt hoặc Ẩn danh mục | bit (bool) | Mặc định: `true` |
| `ParentCategoryId` | ID Danh mục cha | int | FK (Category), NULL = Danh mục gốc |
| `CreatedAt` | Thời gian tạo | datetime | Mặc định: `DateTime.UtcNow` |

---

## 5. Bảng [FlashSale](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/FlashSale.cs#3-12) (Chương trình Flash Sale)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính đợt Flash Sale | int | PK, Tự tăng |
| `Name` | Tên đợt khuyến mãi | nvarchar | Mặc định: `""` |
| `StartAt` | Thời điểm bắt đầu | datetime | |
| `EndAt` | Thời điểm kết thúc | datetime | |
| `IsActive` | Kích hoạt chương trình | bit (bool) | Mặc định: `true` |

---

## 6. Bảng [FlashSaleItem](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/FlashSale.cs#13-24) (Sản phẩm trong Flash Sale)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính dòng sản phẩm sale | int | PK, Tự tăng |
| `FlashSaleId` | ID chương trình Flash Sale | int | FK (FlashSale) |
| `ProductId` | ID sản phẩm được giảm giá | int | FK (Product) |
| `SalePrice` | Mức giá bán đã giảm | decimal | |
| `StockLimit` | Giới hạn số lượng được sale | int | Có thể NULL |
| `SoldQuantity` | Số lượng đã bán được | int | Mặc định tự động điền giá trị |

---

## 7. Bảng [Order](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/Order.cs#19-47) (Đơn đặt hàng)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính đơn hàng | int | PK, Tự tăng |
| `OrderCode` | Mã đơn hàng riêng có thể đọc | nvarchar | VD: `ORD-20240101-001` |
| `UserId` | ID người dùng mua (nếu có) | string | FK (AppUser), Có thể NULL |
| `Type` | Phân loại thanh toán | int (enum) | `0`: Lẻ bình thường, `1`: Cọc thiết kế |
| `Status` | Trạng thái của đơn hàng | int (enum) | `0:` Chờ Xác nhận, `1:` Đang Xử lý, `<...>`, `5:` Hoàn tiền |
| `ReceiverName` | Tên người nhận hàng | nvarchar | Mặc định: `""` |
| `ReceiverPhone` | Điện thoại người nhận | nvarchar | Mặc định: `""` |
| `ReceiverAddress` | Địa chỉ nhận hàng chi tiết | nvarchar | Mặc định: `""` |
| `PaymentMethod` | Phương thức thanh toán | nvarchar | `"COD"` hoặc `"VNPAY"` |
| `TotalAmount` | Tổng cộng phí hàng ban đầu | decimal | |
| `DiscountAmount` | Phí đã giảm (nhờ voucher/...) | decimal | Mặc định: `0` |
| `FinalAmount` | Số tiền thực tế phải trả cuối | decimal | |
| `VoucherId` | Mã ID voucher được áp dụng | string | Có thể NULL |
| `VnpayTransactionId` | Mã giao dịch đối chuẩn VNPay | nvarchar | Có thể NULL |
| `IsPaid` | Xác nhận đã trả tiền | bit (bool) | Mặc định: `false` |
| `PaidAt` | Thời điểm tiền được thanh toán | datetime | Có thể NULL |
| `CreatedAt` | Thời gian đặt hàng | datetime | Mặc định: `DateTime.UtcNow` |

---

## 8. Bảng [OrderItem](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/OrderItem.cs#3-18) (Chi tiết mục sản phẩm đơn hàng)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính dòng chi tiết đơn | int | PK, Tự tăng |
| `OrderId` | Refer ID về đơn hàng | int | FK (Order) |
| `ProductId` | ID sản phẩm mua | int | FK (Product) |
| `ProductName` | Tên sản phẩm lưu lại lúc đặt | nvarchar | Snapshot để tránh việc SP bị đổi tên |
| `ProductImageUrl` | Ảnh đại diện lỗi lưu lại lúc đặt | nvarchar | Snapshot |
| `UnitPrice` | Đơn giá lúc đặt hàng | decimal | Cấu thành bởi số tiền lúc order |
| `Quantity` | Số lượng mua trong đơn | int | |

*(Thuộc tính `SubTotal` là computed property, không lưu thành 1 cột trực tiếp trong database)*

---

## 9. Bảng [Product](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/Product.cs#6-49) (Sản phẩm nội thất)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính sản phẩm | int | PK, Tự tăng |
| `Name` | Tên thực tế sản phẩm | nvarchar | Mặc định: `""` |
| `Slug` | Đường dẫn truy cập chuẩn URL | nvarchar | Mặc định: `""` |
| `Description` | Mô tả chi tiết HTML sản phẩm | nvarchar(max) | Mặc định: `""` |
| `Price` | Giá thành sản phẩm | decimal | |
| `SalePrice` | Mức giá gạch đi khi sale | decimal | Có thể NULL |
| `IsOnSale` | Bật/Tắt mức giá giảm | bit (bool) | Mặc định: `false` |
| `LengthCm` | Chiều dài cm | float (double) | Có thể NULL |
| `WidthCm` | Chiều rộng cm | float (double) | Có thể NULL |
| `HeightCm` | Chiều cao cm | float (double) | Có thể NULL |
| `WeightKg` | Khối lượng kiện hàng kg | float (double) | Có thể NULL |
| `CategoryId` | Số tham chiếu phân loại mục | int | FK (Category) |
| `Material` | Chất liệu (ví dụ: Da, Gỗ) | nvarchar | Mặc định: `""` |
| `Style` | Phong cách (Minimalist / ...) | nvarchar | Mặc định: `""` |
| `Color` | Màu sắc kết cấu | nvarchar | Mặc định: `""` |
| `Stock` | Số lượng hàng sẵn trong kho | int | Mặc định: `0` |
| `IsActive` | Cho phép hiện để mua onWeb | bit (bool) | Mặc định: `true` |
| `SoldCount` | Theo dõi tổng số lượng đã bán | int | Mặc định: `0` |
| `MainImageUrl` | Liên kết ảnh nền minh họa chính | nvarchar | Mặc định: `""` |
| `CreatedAt` | Thời gian tạo sp lên sàn | datetime | Mặc định: `DateTime.UtcNow` |
| `UpdatedAt` | Lần cuối tinh chỉnh thông tin | datetime | Mặc định: `DateTime.UtcNow` |

---

## 10. Bảng [ProductBundle](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/ProductBundle.cs#6-15) (Gợi ý mua kèm SP / Bundles)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính gợi ý mua kèm | int | PK, Tự tăng |
| `ProductId` | Sản phẩm chính đang xem | int | FK (Product) |
| `BundledProductId` | SP hiển thị để mua thêm | int | FK (Product) |

---

## 11. Bảng [ProductImage](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/ProductImage.cs#6-16) (Bộ sưu tập ảnh phụ Product)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính ảnh | int | PK, Tự tăng |
| `ProductId` | ID Sản phẩm sở hữu ảnh này | int | FK (Product) |
| `Url` | Link đường dẫn ảnh | nvarchar | Mặc định: `""` |
| `AltText` | Phụ đề cho thuộc tính SEO | nvarchar | Có thể NULL |
| `SortOrder` | Sắp xếp vị trí slide | int | Mặc định: `0` |

---

## 12. Bảng [Review](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/Review.cs#3-21) (Đánh giá và phản hồi)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính bình luận | int | PK, Tự tăng |
| `ProductId` | Sản phẩm bị đánh giá | int | FK (Product) |
| `UserId` | Người sử dụng đánh giá | string | FK (AppUser), Có thể NULL |
| `Rating` | Mức độ sao từ 1 tới 5 | int | |
| `Comment` | Nội dung văn bản bình luận | nvarchar | Mặc định: `""` |
| `IsApproved` | Quản trị cho phép xuất hiện web | bit (bool) | Mặc định: `false` |
| `AdminReply` | Phản hồi của chủ sốp | nvarchar | Có thể NULL |
| `CreatedAt` | Thời điểm đánh giá | datetime | Mặc định: `DateTime.UtcNow` |

---

## 13. Bảng [ReviewImage](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/Review.cs#22-29) (Ảnh đính kèm từ bài đánh giá)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính | int | PK, Tự tăng |
| `ReviewId` | ID Review liên kết | int | FK (Review) |
| `Url` | Đường dẫn ảnh đính kèm | nvarchar | Mặc định: `""` |

---

## 14. Bảng [Voucher](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/Voucher.cs#3-15) (Mã giảm giá quy định)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính | int | PK, Tự tăng |
| `Code` | Đoạn chữ mã dùng nhập vào | nvarchar | Mặc định: `""` |
| `DiscountPercent`| Phần trăm chiết khấu (`0-100`)| decimal | |
| `MaxDiscountAmount`| Khống chế tối đa tiền giảm | decimal | Có thể NULL |
| `MinOrderAmount` | Tiền hàng tổi thiểu để gõ Mã | decimal | Có thể NULL |
| `MaxUsageCount` | Tổng số lượt tung lên sàn tối đa | int | Có thể NULL |
| `UsedCount` | Bộ đếm lượt đã kích hoạt | int | Mặc định: `0` |
| `ExpiresAt` | Hạn chót mã hết hạn | datetime | Có thể NULL |
| `IsActive` | Cờ kích hoạt dùng mã | bit (bool) | Mặc định: `true` |

---

## 15. Bảng [WishlistItem](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/WishlistItem.cs#3-12) (Sản phẩm khách bỏ vào Yêu thích)

| Tên Cột (Theo Code) | Mô Tả | Kiểu Dữ Liệu | Ghi Chú |
|---|---|---|---|
| `Id` | Khóa chính Favorite Item | int | PK, Tự tăng |
| `UserId` | Người dùng đã thả tim | string | FK (AppUser) |
| `ProductId` | Hàng hóa được chọn | int | FK (Product) |
| `AddedAt` | Ngày tương tác thả tim | datetime | Mặc định: `DateTime.UtcNow` |

### Lưu ý
Model cấu hình cài đặt hệ thống `EmailSettings` & [SePayOption](file:///c:/Users/PC/OneDrive/Desktop/231A290060_Tr%E1%BA%A7nThanh%C4%90%E1%BA%A3m/Web_NoiThat/Web_NoiThat.Server/Models/SePayOption.cs#3-10) không phải là bảng Database thực thể cấu trúc cho Migration, nó dùng thay thế dưới dạng bind chuỗi config json từ `appsettings.json`, nên không list ra tại đây.
