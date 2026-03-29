using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_NoiThat.Server.Data;
using Web_NoiThat.Server.Models;

namespace Web_NoiThat.Server.Controllers;

public class CreateReviewRequest
{
    public int ProductId { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public List<IFormFile>? Images { get; set; }
}

[ApiController]
[Route("api/[controller]")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public ReviewsController(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    // POST /api/reviews
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateReview([FromForm] CreateReviewRequest req)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        if (req.Rating < 1 || req.Rating > 5)
            return BadRequest(new { message = "Số sao không hợp lệ." });

        // Check user đã mua sản phẩm này chưa (Paid hoặc Completed)
        var hasBought = await _db.Orders
            .AnyAsync(o => o.UserId == userId 
                && (o.IsPaid || o.Status == OrderStatus.Completed)
                && o.Items.Any(i => i.ProductId == req.ProductId));

        if (!hasBought)
            return BadRequest(new { message = "Bạn phải mua sản phẩm này mới được phép đánh giá." });

        var review = new Review
        {
            ProductId = req.ProductId,
            UserId = userId,
            Rating = req.Rating,
            Comment = req.Comment,
            IsApproved = true, // Tạm auto-approve để hiển thị luôn
            CreatedAt = DateTime.UtcNow,
            Images = new List<ReviewImage>()
        };

        // Xử lý upload ảnh
        if (req.Images != null && req.Images.Count > 0)
        {
            var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            var uploadsFolder = Path.Combine(webRoot, "images", "reviews");
            Directory.CreateDirectory(uploadsFolder);

            foreach (var file in req.Images)
            {
                if (file.Length > 0)
                {
                    var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
                    var filePath = Path.Combine(uploadsFolder, fileName);
                    
                    using (var stream = new FileStream(filePath, FileMode.Create))
                    {
                        await file.CopyToAsync(stream);
                    }
                    
                    review.Images.Add(new ReviewImage { Url = $"/images/reviews/{fileName}" });
                }
            }
        }

        _db.Reviews.Add(review);
        await _db.SaveChangesAsync(); // Lưu review

        // Update AverageRating và ReviewCount của Product
        var product = await _db.Products
            .Include(p => p.Reviews)
            .FirstOrDefaultAsync(p => p.Id == req.ProductId);

        if (product != null)
        {
            await _db.SaveChangesAsync(); // product cascade or context will sync automatically?
            // Nothing to do since AverageRating is likely calculated in memory or we should cache it?
            // Actually, in ProductDetailPage, it's calculated on the fly.
        }

        return Ok(new { message = "Cảm ơn bạn đã đánh giá sản phẩm." });
    }
}
