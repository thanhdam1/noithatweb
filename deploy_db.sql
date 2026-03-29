-- ============================================================
-- deploy_db.sql
-- Web_NoiThat — SQL Server Database Deployment Script
-- Tạo toàn bộ cấu trúc bảng cho dự án Web Nội Thất
-- Tương thích: SQL Server 2019+ / Azure SQL
-- Generated from EF Core Models + AppDbContext
-- ============================================================

-- Tạo Database (bỏ qua nếu đã tồn tại)
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'WebNoiThatDb')
BEGIN
    CREATE DATABASE [WebNoiThatDb];
END
GO

USE [WebNoiThatDb];
GO

-- ============================================================
-- ASP.NET Identity Tables
-- ============================================================

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AspNetRoles')
CREATE TABLE [AspNetRoles] (
    [Id]               NVARCHAR(450)   NOT NULL,
    [Name]             NVARCHAR(256)   NULL,
    [NormalizedName]   NVARCHAR(256)   NULL,
    [ConcurrencyStamp] NVARCHAR(MAX)  NULL,
    CONSTRAINT [PK_AspNetRoles] PRIMARY KEY ([Id])
);
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AspNetUsers')
CREATE TABLE [AspNetUsers] (
    [Id]                   NVARCHAR(450)   NOT NULL,
    [FullName]             NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    [AvatarUrl]            NVARCHAR(MAX)   NULL,
    [DefaultAddress]       NVARCHAR(MAX)   NULL,
    [CreatedAt]            DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
    [UserName]             NVARCHAR(256)   NULL,
    [NormalizedUserName]   NVARCHAR(256)   NULL,
    [Email]                NVARCHAR(256)   NULL,
    [NormalizedEmail]      NVARCHAR(256)   NULL,
    [EmailConfirmed]       BIT             NOT NULL DEFAULT 0,
    [PasswordHash]         NVARCHAR(MAX)   NULL,
    [SecurityStamp]        NVARCHAR(MAX)   NULL,
    [ConcurrencyStamp]     NVARCHAR(MAX)   NULL,
    [PhoneNumber]          NVARCHAR(MAX)   NULL,
    [PhoneNumberConfirmed] BIT             NOT NULL DEFAULT 0,
    [TwoFactorEnabled]     BIT             NOT NULL DEFAULT 0,
    [LockoutEnd]           DATETIMEOFFSET  NULL,
    [LockoutEnabled]       BIT             NOT NULL DEFAULT 0,
    [AccessFailedCount]    INT             NOT NULL DEFAULT 0,
    CONSTRAINT [PK_AspNetUsers] PRIMARY KEY ([Id])
);
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AspNetRoleClaims')
CREATE TABLE [AspNetRoleClaims] (
    [Id]         INT            IDENTITY(1,1) NOT NULL,
    [RoleId]     NVARCHAR(450)  NOT NULL,
    [ClaimType]  NVARCHAR(MAX)  NULL,
    [ClaimValue] NVARCHAR(MAX)  NULL,
    CONSTRAINT [PK_AspNetRoleClaims] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AspNetRoleClaims_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AspNetUserClaims')
CREATE TABLE [AspNetUserClaims] (
    [Id]         INT            IDENTITY(1,1) NOT NULL,
    [UserId]     NVARCHAR(450)  NOT NULL,
    [ClaimType]  NVARCHAR(MAX)  NULL,
    [ClaimValue] NVARCHAR(MAX)  NULL,
    CONSTRAINT [PK_AspNetUserClaims] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AspNetUserClaims_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AspNetUserLogins')
CREATE TABLE [AspNetUserLogins] (
    [LoginProvider]       NVARCHAR(450)  NOT NULL,
    [ProviderKey]         NVARCHAR(450)  NOT NULL,
    [ProviderDisplayName] NVARCHAR(MAX)  NULL,
    [UserId]              NVARCHAR(450)  NOT NULL,
    CONSTRAINT [PK_AspNetUserLogins] PRIMARY KEY ([LoginProvider], [ProviderKey]),
    CONSTRAINT [FK_AspNetUserLogins_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AspNetUserRoles')
CREATE TABLE [AspNetUserRoles] (
    [UserId] NVARCHAR(450) NOT NULL,
    [RoleId] NVARCHAR(450) NOT NULL,
    CONSTRAINT [PK_AspNetUserRoles] PRIMARY KEY ([UserId], [RoleId]),
    CONSTRAINT [FK_AspNetUserRoles_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_AspNetUserRoles_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AspNetUserTokens')
CREATE TABLE [AspNetUserTokens] (
    [UserId]        NVARCHAR(450) NOT NULL,
    [LoginProvider] NVARCHAR(450) NOT NULL,
    [Name]          NVARCHAR(450) NOT NULL,
    [Value]         NVARCHAR(MAX) NULL,
    CONSTRAINT [PK_AspNetUserTokens] PRIMARY KEY ([UserId], [LoginProvider], [Name]),
    CONSTRAINT [FK_AspNetUserTokens_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id]) ON DELETE CASCADE
);
GO

-- ============================================================
-- Identity Indexes
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'RoleNameIndex')
    CREATE UNIQUE INDEX [RoleNameIndex] ON [AspNetRoles]([NormalizedName]) WHERE [NormalizedName] IS NOT NULL;
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_AspNetRoleClaims_RoleId')
    CREATE INDEX [IX_AspNetRoleClaims_RoleId] ON [AspNetRoleClaims]([RoleId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'EmailIndex')
    CREATE INDEX [EmailIndex] ON [AspNetUsers]([NormalizedEmail]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'UserNameIndex')
    CREATE UNIQUE INDEX [UserNameIndex] ON [AspNetUsers]([NormalizedUserName]) WHERE [NormalizedUserName] IS NOT NULL;
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_AspNetUserClaims_UserId')
    CREATE INDEX [IX_AspNetUserClaims_UserId] ON [AspNetUserClaims]([UserId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_AspNetUserLogins_UserId')
    CREATE INDEX [IX_AspNetUserLogins_UserId] ON [AspNetUserLogins]([UserId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_AspNetUserRoles_RoleId')
    CREATE INDEX [IX_AspNetUserRoles_RoleId] ON [AspNetUserRoles]([RoleId]);
GO

-- ============================================================
-- Application Tables
-- ============================================================

-- 1. Categories (Danh mục sản phẩm)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Categories')
CREATE TABLE [Categories] (
    [Id]                INT            IDENTITY(1,1) NOT NULL,
    [Name]              NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Slug]              NVARCHAR(450)  NOT NULL DEFAULT N'',
    [Description]       NVARCHAR(MAX)  NULL,
    [ImageUrl]          NVARCHAR(MAX)  NULL,
    [Icon]              NVARCHAR(MAX)  NULL,
    [SortOrder]         INT            NOT NULL DEFAULT 0,
    [IsActive]          BIT            NOT NULL DEFAULT 1,
    [ParentCategoryId]  INT            NULL,
    [CreatedAt]         DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Categories] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Categories_Categories_ParentCategoryId] FOREIGN KEY ([ParentCategoryId]) REFERENCES [Categories]([Id]) ON DELETE NO ACTION
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Categories_Slug')
    CREATE UNIQUE INDEX [IX_Categories_Slug] ON [Categories]([Slug]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Categories_ParentCategoryId')
    CREATE INDEX [IX_Categories_ParentCategoryId] ON [Categories]([ParentCategoryId]);
GO

-- 2. Products (Sản phẩm)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Products')
CREATE TABLE [Products] (
    [Id]            INT            IDENTITY(1,1) NOT NULL,
    [Name]          NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Slug]          NVARCHAR(450)  NOT NULL DEFAULT N'',
    [Description]   NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Price]         DECIMAL(18,2)  NOT NULL,
    [SalePrice]     DECIMAL(18,2)  NULL,
    [IsOnSale]      BIT            NOT NULL DEFAULT 0,
    [LengthCm]      FLOAT          NULL,
    [WidthCm]       FLOAT          NULL,
    [HeightCm]      FLOAT          NULL,
    [WeightKg]      FLOAT          NULL,
    [CategoryId]    INT            NOT NULL,
    [Material]      NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Style]         NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Color]         NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Stock]         INT            NOT NULL DEFAULT 0,
    [IsActive]      BIT            NOT NULL DEFAULT 1,
    [SoldCount]     INT            NOT NULL DEFAULT 0,
    [MainImageUrl]  NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [CreatedAt]     DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    [UpdatedAt]     DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Products] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Products_Categories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [Categories]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Products_Slug')
    CREATE UNIQUE INDEX [IX_Products_Slug] ON [Products]([Slug]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Products_CategoryId')
    CREATE INDEX [IX_Products_CategoryId] ON [Products]([CategoryId]);
GO

-- 3. ProductImages (Ảnh phụ sản phẩm)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ProductImages')
CREATE TABLE [ProductImages] (
    [Id]         INT            IDENTITY(1,1) NOT NULL,
    [ProductId]  INT            NOT NULL,
    [Url]        NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [AltText]    NVARCHAR(MAX)  NULL,
    [SortOrder]  INT            NOT NULL DEFAULT 0,
    CONSTRAINT [PK_ProductImages] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ProductImages_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_ProductImages_ProductId')
    CREATE INDEX [IX_ProductImages_ProductId] ON [ProductImages]([ProductId]);
GO

-- 4. ProductBundles (Gợi ý mua kèm)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ProductBundles')
CREATE TABLE [ProductBundles] (
    [Id]                INT IDENTITY(1,1) NOT NULL,
    [ProductId]         INT NOT NULL,
    [BundledProductId]  INT NOT NULL,
    CONSTRAINT [PK_ProductBundles] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ProductBundles_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_ProductBundles_Products_BundledProductId] FOREIGN KEY ([BundledProductId]) REFERENCES [Products]([Id]) ON DELETE NO ACTION
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_ProductBundles_ProductId')
    CREATE INDEX [IX_ProductBundles_ProductId] ON [ProductBundles]([ProductId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_ProductBundles_BundledProductId')
    CREATE INDEX [IX_ProductBundles_BundledProductId] ON [ProductBundles]([BundledProductId]);
GO

-- 5. Orders (Đơn hàng)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Orders')
CREATE TABLE [Orders] (
    [Id]                  INT             IDENTITY(1,1) NOT NULL,
    [OrderCode]           NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    [UserId]              NVARCHAR(450)   NULL,
    [Type]                INT             NOT NULL DEFAULT 0,
    [Status]              INT             NOT NULL DEFAULT 0,
    [ReceiverName]        NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    [ReceiverPhone]       NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    [ReceiverAddress]     NVARCHAR(MAX)   NOT NULL DEFAULT N'',
    [PaymentMethod]       NVARCHAR(MAX)   NOT NULL DEFAULT N'COD',
    [TotalAmount]         DECIMAL(18,2)   NOT NULL,
    [DiscountAmount]      DECIMAL(18,2)   NOT NULL DEFAULT 0,
    [FinalAmount]         DECIMAL(18,2)   NOT NULL,
    [VoucherId]           NVARCHAR(MAX)   NULL,
    [VnpayTransactionId]  NVARCHAR(MAX)   NULL,
    [IsPaid]              BIT             NOT NULL DEFAULT 0,
    [PaidAt]              DATETIME2       NULL,
    [CreatedAt]           DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Orders] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Orders_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id])
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Orders_UserId')
    CREATE INDEX [IX_Orders_UserId] ON [Orders]([UserId]);
GO

-- 6. OrderItems (Chi tiết đơn hàng)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'OrderItems')
CREATE TABLE [OrderItems] (
    [Id]              INT            IDENTITY(1,1) NOT NULL,
    [OrderId]         INT            NOT NULL,
    [ProductId]       INT            NOT NULL,
    [ProductName]     NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [ProductImageUrl] NVARCHAR(MAX)  NULL,
    [UnitPrice]       DECIMAL(18,2)  NOT NULL,
    [Quantity]        INT            NOT NULL,
    CONSTRAINT [PK_OrderItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_OrderItems_Orders_OrderId] FOREIGN KEY ([OrderId]) REFERENCES [Orders]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_OrderItems_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_OrderItems_OrderId')
    CREATE INDEX [IX_OrderItems_OrderId] ON [OrderItems]([OrderId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_OrderItems_ProductId')
    CREATE INDEX [IX_OrderItems_ProductId] ON [OrderItems]([ProductId]);
GO

-- 7. Appointments (Lịch hẹn tư vấn)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Appointments')
CREATE TABLE [Appointments] (
    [Id]                  INT            IDENTITY(1,1) NOT NULL,
    [UserId]              NVARCHAR(450)  NULL,
    [FullName]            NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Phone]               NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Email]               NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Need]                INT            NOT NULL DEFAULT 0,
    [AppointmentDate]     DATETIME2      NOT NULL,
    [AppointmentTime]     TIME           NOT NULL,
    [AttachmentUrl]       NVARCHAR(MAX)  NULL,
    [AttachmentFileName]  NVARCHAR(MAX)  NULL,
    [DepositAmount]       DECIMAL(18,2)  NULL,
    [IsDepositPaid]       BIT            NOT NULL DEFAULT 0,
    [VnpayTransactionId]  NVARCHAR(MAX)  NULL,
    [LinkedOrderId]       INT            NULL,
    [Status]              INT            NOT NULL DEFAULT 0,
    [AdminNote]           NVARCHAR(MAX)  NULL,
    [CreatedAt]           DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Appointments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Appointments_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id]),
    CONSTRAINT [FK_Appointments_Orders_LinkedOrderId] FOREIGN KEY ([LinkedOrderId]) REFERENCES [Orders]([Id])
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Appointments_UserId')
    CREATE INDEX [IX_Appointments_UserId] ON [Appointments]([UserId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Appointments_LinkedOrderId')
    CREATE INDEX [IX_Appointments_LinkedOrderId] ON [Appointments]([LinkedOrderId]);
GO

-- 8. Reviews (Đánh giá sản phẩm)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Reviews')
CREATE TABLE [Reviews] (
    [Id]          INT            IDENTITY(1,1) NOT NULL,
    [ProductId]   INT            NOT NULL,
    [UserId]      NVARCHAR(450)  NULL,
    [Rating]      INT            NOT NULL,
    [Comment]     NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [IsApproved]  BIT            NOT NULL DEFAULT 0,
    [AdminReply]  NVARCHAR(MAX)  NULL,
    [CreatedAt]   DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_Reviews] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Reviews_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_Reviews_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id])
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reviews_ProductId')
    CREATE INDEX [IX_Reviews_ProductId] ON [Reviews]([ProductId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reviews_UserId')
    CREATE INDEX [IX_Reviews_UserId] ON [Reviews]([UserId]);
GO

-- 9. ReviewImages (Ảnh đính kèm đánh giá)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ReviewImages')
CREATE TABLE [ReviewImages] (
    [Id]        INT            IDENTITY(1,1) NOT NULL,
    [ReviewId]  INT            NOT NULL,
    [Url]       NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    CONSTRAINT [PK_ReviewImages] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ReviewImages_Reviews_ReviewId] FOREIGN KEY ([ReviewId]) REFERENCES [Reviews]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_ReviewImages_ReviewId')
    CREATE INDEX [IX_ReviewImages_ReviewId] ON [ReviewImages]([ReviewId]);
GO

-- 10. Vouchers (Mã giảm giá)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Vouchers')
CREATE TABLE [Vouchers] (
    [Id]                INT            IDENTITY(1,1) NOT NULL,
    [Code]              NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [DiscountPercent]   DECIMAL(5,2)   NOT NULL,
    [MaxDiscountAmount] DECIMAL(18,2)  NULL,
    [MinOrderAmount]    DECIMAL(18,2)  NULL,
    [MaxUsageCount]     INT            NULL,
    [UsedCount]         INT            NOT NULL DEFAULT 0,
    [ExpiresAt]         DATETIME2      NULL,
    [IsActive]          BIT            NOT NULL DEFAULT 1,
    CONSTRAINT [PK_Vouchers] PRIMARY KEY ([Id])
);
GO

-- 11. WishlistItems (Danh sách yêu thích)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'WishlistItems')
CREATE TABLE [WishlistItems] (
    [Id]        INT            IDENTITY(1,1) NOT NULL,
    [UserId]    NVARCHAR(450)  NOT NULL,
    [ProductId] INT            NOT NULL,
    [AddedAt]   DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_WishlistItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_WishlistItems_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_WishlistItems_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_WishlistItems_UserId_ProductId')
    CREATE UNIQUE INDEX [IX_WishlistItems_UserId_ProductId] ON [WishlistItems]([UserId], [ProductId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_WishlistItems_ProductId')
    CREATE INDEX [IX_WishlistItems_ProductId] ON [WishlistItems]([ProductId]);
GO

-- 12. FlashSales (Chương trình Flash Sale)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'FlashSales')
CREATE TABLE [FlashSales] (
    [Id]       INT            IDENTITY(1,1) NOT NULL,
    [Name]     NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [StartAt]  DATETIME2      NOT NULL,
    [EndAt]    DATETIME2      NOT NULL,
    [IsActive] BIT            NOT NULL DEFAULT 1,
    CONSTRAINT [PK_FlashSales] PRIMARY KEY ([Id])
);
GO

-- 13. FlashSaleItems (Sản phẩm trong Flash Sale)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'FlashSaleItems')
CREATE TABLE [FlashSaleItems] (
    [Id]            INT           IDENTITY(1,1) NOT NULL,
    [FlashSaleId]   INT           NOT NULL,
    [ProductId]     INT           NOT NULL,
    [SalePrice]     DECIMAL(18,2) NOT NULL,
    [StockLimit]    INT           NULL,
    [SoldQuantity]  INT           NOT NULL DEFAULT 0,
    CONSTRAINT [PK_FlashSaleItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_FlashSaleItems_FlashSales_FlashSaleId] FOREIGN KEY ([FlashSaleId]) REFERENCES [FlashSales]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_FlashSaleItems_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id]) ON DELETE CASCADE
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_FlashSaleItems_FlashSaleId')
    CREATE INDEX [IX_FlashSaleItems_FlashSaleId] ON [FlashSaleItems]([FlashSaleId]);
GO
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_FlashSaleItems_ProductId')
    CREATE INDEX [IX_FlashSaleItems_ProductId] ON [FlashSaleItems]([ProductId]);
GO

-- 14. BlogPosts (Bài viết / Lookbook)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'BlogPosts')
CREATE TABLE [BlogPosts] (
    [Id]            INT            IDENTITY(1,1) NOT NULL,
    [Title]         NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Slug]          NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Excerpt]       NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [Content]       NVARCHAR(MAX)  NOT NULL DEFAULT N'',
    [CoverImageUrl] NVARCHAR(MAX)  NULL,
    [AuthorId]      NVARCHAR(450)  NULL,
    [IsPublished]   BIT            NOT NULL DEFAULT 0,
    [Type]          NVARCHAR(MAX)  NOT NULL DEFAULT N'Blog',
    [CreatedAt]     DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT [PK_BlogPosts] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_BlogPosts_AspNetUsers_AuthorId] FOREIGN KEY ([AuthorId]) REFERENCES [AspNetUsers]([Id])
);
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_BlogPosts_AuthorId')
    CREATE INDEX [IX_BlogPosts_AuthorId] ON [BlogPosts]([AuthorId]);
GO

-- ============================================================
-- EF Core Migration History (để EF biết DB đã được tạo)
-- ============================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = '__EFMigrationsHistory')
CREATE TABLE [__EFMigrationsHistory] (
    [MigrationId]    NVARCHAR(150) NOT NULL,
    [ProductVersion] NVARCHAR(32)  NOT NULL,
    CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
);
GO

PRINT N'============================================================';
PRINT N' deploy_db.sql — Triển khai thành công!';
PRINT N' Tổng cộng: 14 bảng ứng dụng + 6 bảng ASP.NET Identity';
PRINT N'============================================================';
GO
