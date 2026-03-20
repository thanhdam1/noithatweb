using Microsoft.ML;
using Microsoft.ML.Trainers;
using Microsoft.EntityFrameworkCore;
using Web_NoiThat.Server.Data;

namespace Web_NoiThat.Server.Services;

/// <summary>
/// Dữ liệu đầu vào cho ML.NET – mỗi hàng biểu diễn "user X tương tác với product Y ở mức score Z"
/// </summary>
public class ProductEntry
{
    public float UserId { get; set; }
    public float ProductId { get; set; }
    public float Label { get; set; }   // Score: 5 = đã mua, 4 = đánh giá tốt, 3 = đánh giá vừa
}

/// <summary>
/// Kết quả dự đoán từ ML.NET
/// </summary>
public class ProductPrediction
{
    public float Score { get; set; }
}

/// <summary>
/// Service AI gợi ý sản phẩm dùng ML.NET Collaborative Filtering (Matrix Factorization).
/// </summary>
public class RecommendationService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<RecommendationService> _logger;
    private readonly string _modelPath;
    private readonly MLContext _mlContext;

    // Mapping userId (string) → float index để ML.NET xử lý được
    private Dictionary<string, float> _userMap = new();
    private ITransformer? _model;
    private DataViewSchema? _modelSchema;
    private bool _isModelReady;

    public RecommendationService(
        IServiceScopeFactory scopeFactory,
        ILogger<RecommendationService> logger,
        IWebHostEnvironment env)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
        _modelPath = Path.Combine(env.ContentRootPath, "recommendation_model.zip");
        _mlContext = new MLContext(seed: 42);
    }

    /// <summary>
    /// Huấn luyện model AI từ dữ liệu mua hàng + đánh giá trong DB.
    /// Gọi khi ứng dụng khởi động hoặc định kỳ.
    /// </summary>
    public async Task TrainModelAsync()
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            var entries = new List<ProductEntry>();

            // ── 1. Dữ liệu từ đơn hàng đã hoàn thành (Score = 5) ──
            var orderData = await db.OrderItems
                .Include(oi => oi.Order)
                .Where(oi => oi.Order.UserId != null
                    && (oi.Order.Status == Models.OrderStatus.Completed
                     || oi.Order.Status == Models.OrderStatus.Shipping))
                .Select(oi => new { oi.Order.UserId, oi.ProductId })
                .Distinct()
                .ToListAsync();

            foreach (var item in orderData)
            {
                if (item.UserId == null) continue;
                if (!_userMap.ContainsKey(item.UserId))
                    _userMap[item.UserId] = _userMap.Count + 1;

                entries.Add(new ProductEntry
                {
                    UserId = _userMap[item.UserId],
                    ProductId = item.ProductId,
                    Label = 5f
                });
            }

            // ── 2. Dữ liệu từ đánh giá sản phẩm (Score = Rating) ──
            var reviewData = await db.Reviews
                .Where(r => r.UserId != null && r.IsApproved)
                .Select(r => new { r.UserId, r.ProductId, r.Rating })
                .ToListAsync();

            foreach (var item in reviewData)
            {
                if (item.UserId == null) continue;
                if (!_userMap.ContainsKey(item.UserId))
                    _userMap[item.UserId] = _userMap.Count + 1;

                entries.Add(new ProductEntry
                {
                    UserId = _userMap[item.UserId],
                    ProductId = item.ProductId,
                    Label = item.Rating
                });
            }

            if (entries.Count < 2)
            {
                _logger.LogWarning("[AI] Không đủ dữ liệu để huấn luyện model ({Count} entries). Cần ít nhất 2.", entries.Count);
                _isModelReady = false;
                return;
            }

            _logger.LogInformation("[AI] Bắt đầu huấn luyện model với {Count} entries từ {Users} users...",
                entries.Count, _userMap.Count);

            // ── 3. Huấn luyện Matrix Factorization ──
            var dataView = _mlContext.Data.LoadFromEnumerable(entries);

            // MapValueToKey: chuyển float UserId/ProductId → U4 Key type
            var options = new MatrixFactorizationTrainer.Options
            {
                MatrixColumnIndexColumnName = "UserIdEncoded",
                MatrixRowIndexColumnName = "ProductIdEncoded",
                LabelColumnName = "Label",
                NumberOfIterations = 20,
                ApproximationRank = 32,
                LearningRate = 0.01
            };

            var pipeline = _mlContext.Transforms.Conversion
                .MapValueToKey("UserIdEncoded", "UserId")
                .Append(_mlContext.Transforms.Conversion
                    .MapValueToKey("ProductIdEncoded", "ProductId"))
                .Append(_mlContext.Recommendation().Trainers.MatrixFactorization(options));

            _model = pipeline.Fit(dataView);
            _modelSchema = dataView.Schema;

            // Lưu model ra file zip
            _mlContext.Model.Save(_model, _modelSchema, _modelPath);
            _isModelReady = true;

            _logger.LogInformation("[AI] Huấn luyện model thành công! Lưu tại: {Path}", _modelPath);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[AI] Lỗi khi huấn luyện model");
            _isModelReady = false;
        }
    }

    /// <summary>
    /// Dự đoán điểm yêu thích của một user cho một sản phẩm cụ thể.
    /// </summary>
    public float Predict(string userId, int productId)
    {
        if (!_isModelReady || _model == null || _modelSchema == null) return 0;
        if (!_userMap.TryGetValue(userId, out var userIdx)) return 0;

        var predEngine = _mlContext.Model.CreatePredictionEngine<ProductEntry, ProductPrediction>(_model, _modelSchema);
        var prediction = predEngine.Predict(new ProductEntry
        {
            UserId = userIdx,
            ProductId = productId
        });

        return prediction.Score;
    }

    /// <summary>
    /// Lấy top N sản phẩm được gợi ý cho user (sắp xếp theo điểm dự đoán giảm dần).
    /// </summary>
    public async Task<List<int>> GetRecommendationsAsync(string userId, int topN = 8)
    {
        if (!_isModelReady || _model == null || !_userMap.ContainsKey(userId))
            return new List<int>();

        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        // Lấy tất cả product active
        var allProductIds = await db.Products
            .Where(p => p.IsActive)
            .Select(p => p.Id)
            .ToListAsync();

        // Loại bỏ sản phẩm đã mua
        var purchasedIds = await db.OrderItems
            .Include(oi => oi.Order)
            .Where(oi => oi.Order.UserId == userId)
            .Select(oi => oi.ProductId)
            .Distinct()
            .ToListAsync();

        var candidateIds = allProductIds.Except(purchasedIds).ToList();

        // Dự đoán score cho mỗi sản phẩm
        var predictions = candidateIds
            .Select(pid => new { ProductId = pid, Score = Predict(userId, pid) })
            .Where(x => !float.IsNaN(x.Score) && x.Score > 0)
            .OrderByDescending(x => x.Score)
            .Take(topN)
            .Select(x => x.ProductId)
            .ToList();

        return predictions;
    }

    public bool IsModelReady => _isModelReady;
}
