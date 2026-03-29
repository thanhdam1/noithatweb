using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_NoiThat.Server.Data;

namespace Web_NoiThat.Server.Controllers;

[ApiController]
[Route("api/admin/reviews")]
[Authorize(Roles = "Admin")]
public class AdminReviewsController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminReviewsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> GetReviews([FromQuery] int page = 1, [FromQuery] int pageSize = 15, [FromQuery] bool? approved = null)
    {
        var query = _db.Reviews
            .Include(r => r.User)
            .Include(r => r.Product)
            .Include(r => r.Images)
            .AsQueryable();

        if (approved.HasValue)
            query = query.Where(r => r.IsApproved == approved.Value);

        query = query.OrderByDescending(r => r.CreatedAt);

        var total = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize)
            .Select(r => new
            {
                r.Id,
                UserName = r.User != null ? r.User.FullName : "Ẩn danh",
                ProductName = r.Product.Name,
                r.Rating,
                r.Comment,
                r.AdminReply,
                r.IsApproved,
                Images = r.Images.Select(i => i.Url).ToList(),
                r.CreatedAt
            }).ToListAsync();

        return Ok(new { total, items, page, pageSize });
    }

    public class ReplyRequest { public string Reply { get; set; } = string.Empty; }

    [HttpPut("{id}/approve")]
    public async Task<ActionResult> Approve(int id)
    {
        var r = await _db.Reviews.FindAsync(id);
        if (r == null) return NotFound();
        
        r.IsApproved = true;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Đã duyệt đánh giá", isApproved = r.IsApproved });
    }

    [HttpPut("{id}/hide")]
    public async Task<ActionResult> Hide(int id)
    {
        var r = await _db.Reviews.FindAsync(id);
        if (r == null) return NotFound();
        
        r.IsApproved = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Đã ẩn đánh giá", isApproved = r.IsApproved });
    }

    [HttpPut("{id}/reply")]
    public async Task<ActionResult> Reply(int id, [FromBody] ReplyRequest req)
    {
        var r = await _db.Reviews.FindAsync(id);
        if (r == null) return NotFound();

        r.AdminReply = req.Reply;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Đã phản hồi", adminReply = r.AdminReply });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var r = await _db.Reviews.FindAsync(id);
        if (r == null) return NotFound();

        _db.Reviews.Remove(r);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Đã xóa đánh giá vĩnh viễn" });
    }
}
