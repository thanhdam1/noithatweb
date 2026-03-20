using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using StackExchange.Redis;
using Web_NoiThat.Server.Data;
using Web_NoiThat.Server.Models;
using Web_NoiThat.Server.Services;

var builder = WebApplication.CreateBuilder(args);

// ── Database ──────────────────────────────────────────────
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── Redis ─────────────────────────────────────────────────
var redisConn = builder.Configuration.GetConnectionString("Redis") ?? "localhost:6379";
builder.Services.AddSingleton<IConnectionMultiplexer>(
    ConnectionMultiplexer.Connect(redisConn));
builder.Services.AddScoped<IInventoryService, RedisInventoryService>();
builder.Services.Configure<SePayOption>(builder.Configuration.GetSection("SePay"));

// ── Email ─────────────────────────────────────────────────
builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("EmailSettings"));
builder.Services.AddTransient<IEmailService, EmailService>();

// ── AI Recommendation ─────────────────────────────────────
builder.Services.AddSingleton<RecommendationService>();

// ── Elasticsearch ─────────────────────────────────────────
builder.Services.AddSingleton<Elastic.Clients.Elasticsearch.ElasticsearchClient>(provider => 
{
    var settings = new Elastic.Clients.Elasticsearch.ElasticsearchClientSettings(new Uri("http://localhost:9200"));
    return new Elastic.Clients.Elasticsearch.ElasticsearchClient(settings);
});
builder.Services.AddScoped<IElasticSearchService, ElasticSearchService>();

// ── Rate Limiting ─────────────────────────────────────────
builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("OrderLimit", opt =>
    {
        opt.PermitLimit = 5;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
        opt.QueueLimit = 0;
    });
    options.RejectionStatusCode = 429;
});

// ── Identity ──────────────────────────────────────────────
builder.Services.AddIdentity<AppUser, IdentityRole>(options =>
{
    options.Password.RequireDigit = true;
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<AppDbContext>()
.AddDefaultTokenProviders();

// ── JWT Authentication ────────────────────────────────────
var jwtKey = builder.Configuration["Jwt:Key"]!;
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
  options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
    ValidateIssuer = true,
    ValidateAudience = true,
   ValidateLifetime = true,
     ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
   ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
    };
});

// ── CORS ──────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowViteClient", policy =>
      policy
    .WithOrigins(
 "https://localhost:61348", // SpaProxy (Vite HTTPS)
  "http://localhost:61348",
         "http://localhost:5173",   // Vite fallback
    "https://localhost:5173"
            )
 .AllowAnyHeader()
    .AllowAnyMethod()
 .AllowCredentials());
});

// ── Controllers + Swagger ─────────────────────────────────
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // camelCase JSON để khớp với TypeScript interfaces
        options.JsonSerializerOptions.PropertyNamingPolicy =
    System.Text.Json.JsonNamingPolicy.CamelCase;
  // Serialize enum thành string thay vì int
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
 {
        Title = "Web Nội Thất API",
        Version = "v1",
        Description = "API cho nền tảng thương mại điện tử nội thất"
    });

    // Thêm nút Authorize trong Swagger UI
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization: nhập 'Bearer {token}'",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
           Reference = new OpenApiReference
      {
   Type = ReferenceType.SecurityScheme,
      Id = "Bearer"
}
        },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
 c.SwaggerEndpoint("/swagger/v1/swagger.json", "Web Nội Thất API v1");
        c.RoutePrefix = "swagger";
    });
}

app.UseHttpsRedirection();
app.UseCors("AllowViteClient");
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapControllers();
app.MapFallbackToFile("/index.html");

// ── Auto migrate + Seed khi khởi động ─────────────────────
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();

    db.Database.Migrate();
    await DbSeeder.SeedAsync(db, userManager, roleManager);

    // Đồng bộ stock SQL → Redis
    var inventory = scope.ServiceProvider.GetRequiredService<IInventoryService>();
    await inventory.SyncFromDatabaseAsync(db);

    // Huấn luyện AI Recommendation model (chạy nền, không block startup)
    var aiService = app.Services.GetRequiredService<RecommendationService>();
    _ = Task.Run(async () =>
    {
        try { await aiService.TrainModelAsync(); }
        catch (Exception ex)
        {
            var logger = app.Services.GetRequiredService<ILogger<RecommendationService>>();
            logger.LogError(ex, "[AI] Lỗi train model lúc khởi động");
        }
    });
}

app.Run();
