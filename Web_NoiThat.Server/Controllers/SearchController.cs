using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using Web_NoiThat.Server.Services;

namespace Web_NoiThat.Server.Controllers
{
    [ApiController]
    [Route("api/search")]
    public class SearchController : ControllerBase
    {
        private readonly IElasticSearchService _elasticSearchService;

        public SearchController(IElasticSearchService elasticSearchService)
        {
            _elasticSearchService = elasticSearchService;
        }

        [HttpGet("suggest")]
        public async Task<IActionResult> Suggest([FromQuery] string q)
        {
            if (string.IsNullOrWhiteSpace(q))
                return Ok(new object[] { });

            var results = await _elasticSearchService.SearchSuggestionsAsync(q);
            return Ok(results);
        }

        [HttpGet("trending")]
        public async Task<IActionResult> Trending()
        {
            var trends = await _elasticSearchService.GetTrendingSearchesAsync();
            return Ok(trends);
        }
    }
}
