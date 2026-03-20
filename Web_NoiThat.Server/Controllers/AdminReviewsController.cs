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
    public async Task<ActionResult> GetReviews([FromQuery] int page = 1, [FromQuery] int pageSize = 15)
    {
        var query = _db.Reviews
            .Include(r => r.User)
            .Include(r => r.Product)
            .Include(r => r.Images)
            .OrderByDescending(r => r.CreatedAt);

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

    [HttpPut("{id}/toggle-status")]
    public async Task<ActionResult> ToggleStatus(int id)
    {
        var r = await _db.Reviews.FindAsync(id);
        if (r == null) return NotFound();
        
        r.IsApproved = !r.IsApproved;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Đã cập nhật trạng thái", isApproved = r.IsApproved });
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
}
