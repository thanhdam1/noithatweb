using Elastic.Clients.Elasticsearch;
using Elastic.Clients.Elasticsearch.QueryDsl;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Web_NoiThat.Server.Models;
using Web_NoiThat.Server.Data;
using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Web_NoiThat.Server.Services
{
    public class ProductSearchDoc
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal? SalePrice { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
    }

    public interface IElasticSearchService
    {
        Task IndexProductAsync(Product product);
        Task<IEnumerable<ProductSearchDoc>> SearchSuggestionsAsync(string keyword);
        Task<IEnumerable<string>> GetTrendingSearchesAsync();
    }

    public class ElasticSearchService : IElasticSearchService
    {
        private readonly ElasticsearchClient _client;
        private readonly IServiceScopeFactory _scopeFactory;
        private const string IndexName = "products";

        public ElasticSearchService(ElasticsearchClient client, IServiceScopeFactory scopeFactory)
        {
            _client = client;
            _scopeFactory = scopeFactory;
        }

        public async Task IndexProductAsync(Product product)
        {
            var searchDoc = new ProductSearchDoc
            {
                Id = product.Id,
                Name = product.Name ?? "",
                Slug = product.Slug ?? "",
                Price = product.Price,
                SalePrice = product.SalePrice,
                ImageUrl = product.MainImageUrl ?? ""
            };
            
            try
            {
                await _client.IndexAsync(searchDoc, idx => idx.Index(IndexName).Id(product.Id.ToString()));
            }
            catch (Exception ex)
            {
                // Ghi log nếu elastic bị lỗi nhưng không làm chết luồng chính
                Console.WriteLine($"Elastic search index error: {ex.Message}");
            }
        }

        public async Task<IEnumerable<ProductSearchDoc>> SearchSuggestionsAsync(string keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
                return Enumerable.Empty<ProductSearchDoc>();

            try
            {
                var response = await _client.SearchAsync<ProductSearchDoc>(s => s
                    .Index(IndexName)
                    .Size(10)
                    .Query(q => q
                        .Match(m => m
                            .Field(f => f.Name)
                            .Query(keyword)
                            .Fuzziness(new Fuzziness("AUTO"))
                        )
                    )
                );

                if (response.IsValidResponse && response.Documents.Any())
                {
                    return response.Documents;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Elastic search query error: {ex.Message}");
            }

            // DỰ PHÒNG: Nếu ElasticSearch chết hoặc chưa có dữ liệu, dùng SQL
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            
            var fallback = await db.Products
                .Where(p => EF.Functions.Like(p.Name, $"%{keyword}%") || p.Slug.Contains(keyword))
                .Take(10)
                .Select(p => new ProductSearchDoc
                {
                    Id = p.Id,
                    Name = p.Name ?? "",
                    Slug = p.Slug ?? "",
                    Price = p.Price,
                    SalePrice = p.SalePrice,
                    ImageUrl = p.MainImageUrl ?? ""
                }).ToListAsync();

            return fallback;
        }

        public async Task<IEnumerable<string>> GetTrendingSearchesAsync()
        {
            // Fallback danh sách tĩnh như spec
            return await Task.FromResult(new List<string>
            {
                "Giỏ mây", "Khay tre", "Đèn thả mây", "Bàn ghế gỗ tràm", "Túi xách cói", "Gương decor"
            });
        }
    }
}
