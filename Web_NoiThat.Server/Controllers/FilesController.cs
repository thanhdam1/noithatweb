using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Web_NoiThat.Server.Controllers;

/// <summary>
/// POST /api/files/upload — Upload file ảnh sản phẩm (Admin only)
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class FilesController : ControllerBase
{
    private readonly IWebHostEnvironment _env;
    private readonly ILogger<FilesController> _logger;

    private static readonly HashSet<string> AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    private const long MaxFileSize = 5 * 1024 * 1024; // 5 MB

    public FilesController(IWebHostEnvironment env, ILogger<FilesController> logger)
    {
        _env = env;
        _logger = logger;
    }

    // POST /api/files/upload
    [HttpPost("upload")]
    public async Task<ActionResult<object>> Upload(IFormFile file)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "Không có file nào được gửi." });

        if (file.Length > MaxFileSize)
            return BadRequest(new { message = "File quá lớn. Giới hạn 5MB." });

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            return BadRequest(new { message = $"Định dạng {ext} không được hỗ trợ. Chấp nhận: jpg, png, webp, gif." });

        // Tạo thư mục uploads/products nếu chưa có
        var uploadsDir = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), "uploads", "products");
        Directory.CreateDirectory(uploadsDir);

        // Tạo tên file duy nhất để tránh trùng
        var uniqueName = $"{Guid.NewGuid():N}{ext}";
        var filePath = Path.Combine(uploadsDir, uniqueName);

        await using var stream = new FileStream(filePath, FileMode.Create);
        await file.CopyToAsync(stream);

        var url = $"/uploads/products/{uniqueName}";
        _logger.LogInformation("[Upload] File saved: {Url}, Size: {Size}KB", url, file.Length / 1024);

        return Ok(new { url, fileName = uniqueName, size = file.Length });
    }
}
