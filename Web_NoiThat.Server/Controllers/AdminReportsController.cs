using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_NoiThat.Server.Data;
using Web_NoiThat.Server.Models;

namespace Web_NoiThat.Server.Controllers;

[ApiController]
[Route("api/admin/reports")]
[Authorize(Roles = "Admin")]
public class AdminReportsController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminReportsController(AppDbContext db) => _db = db;

    [HttpGet("revenue")]
    public async Task<ActionResult> GetRevenueReport()
    {
        var baseOrderQuery = _db.Orders
            .Where(o => o.IsPaid || o.Status == OrderStatus.Completed);

        var totalRevenue = await baseOrderQuery.SumAsync(o => o.FinalAmount);
        var totalOrders = await baseOrderQuery.CountAsync();
        
        var totalUsers = await _db.Users.CountAsync();
        var pendingAppointments = await _db.Appointments.CountAsync(a => a.Status == AppointmentStatus.New);
        var totalProducts = await _db.Products.CountAsync(p => p.IsActive);

        // Group by month for chart - computed directly in SQL
        var chartDataRaw = await baseOrderQuery
            .GroupBy(o => new { o.CreatedAt.Year, o.CreatedAt.Month })
            .Select(g => new
            {
                Year = g.Key.Year,
                Month = g.Key.Month,
                Value = g.Sum(o => o.FinalAmount)
            })
            .OrderBy(c => c.Year).ThenBy(c => c.Month)
            .ToListAsync();

        var chartData = chartDataRaw.Select(c => new 
        {
            name = $"Tháng {c.Month}/{c.Year}",
            value = c.Value
        }).ToList();

        return Ok(new
        {
            totalRevenue,
            totalOrders,
            totalUsers,
            pendingAppointments,
            totalProducts,
            chartData
        });
    }
}
