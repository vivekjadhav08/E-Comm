using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ECommerceAPI.Helpers;
using ECommerceAPI.Services.Interfaces;

namespace ECommerceAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AiController : ControllerBase
    {
        private readonly IAzureAiService _azureAiService;

        public AiController(IAzureAiService azureAiService)
        {
            _azureAiService = azureAiService;
        }

        [HttpGet("recommendations")]
        public async Task<ActionResult<ApiResponse<string>>> GetProductRecommendations()
        {
            try
            {
                var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
                var recommendations = await _azureAiService.GetProductRecommendationsAsync(userId);
                return Ok(ApiResponse<string>.SuccessResult(recommendations, "Recommendations generated successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<string>.ErrorResult("Error generating recommendations", new List<string> { ex.Message }));
            }
        }

        [HttpPost("analyze-sentiment")]
        public async Task<ActionResult<ApiResponse<string>>> AnalyzeSentiment([FromBody] string review)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(review))
                    return BadRequest(ApiResponse<string>.ErrorResult("Review text is required"));

                var analysis = await _azureAiService.AnalyzeProductSentimentAsync(review);
                return Ok(ApiResponse<string>.SuccessResult(analysis, "Sentiment analysis completed"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<string>.ErrorResult("Error analyzing sentiment", new List<string> { ex.Message }));
            }
        }

        [HttpPost("generate-description")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<string>>> GenerateProductDescription([FromBody] object request)
        {
            try
            {
                // In a real implementation, you would have a proper DTO for this
                var productName = "Sample Product";
                var category = "Electronics";
                
                var description = await _azureAiService.GenerateProductDescriptionAsync(productName, category);
                return Ok(ApiResponse<string>.SuccessResult(description, "Product description generated successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<string>.ErrorResult("Error generating description", new List<string> { ex.Message }));
            }
        }

        [HttpGet("personalized-search")]
        public async Task<ActionResult<ApiResponse<string>>> GetPersonalizedSearch([FromQuery] string query)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(query))
                    return BadRequest(ApiResponse<string>.ErrorResult("Search query is required"));

                var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
                var results = await _azureAiService.GetPersonalizedSearchResultsAsync(query, userId);
                return Ok(ApiResponse<string>.SuccessResult(results, "Personalized search completed"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<string>.ErrorResult("Error performing personalized search", new List<string> { ex.Message }));
            }
        }

        [HttpGet("customer-behavior")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<string>>> AnalyzeCustomerBehavior([FromQuery] int userId)
        {
            try
            {
                var analysis = await _azureAiService.AnalyzeCustomerBehaviorAsync(userId);
                return Ok(ApiResponse<string>.SuccessResult(analysis, "Customer behavior analysis completed"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<string>.ErrorResult("Error analyzing customer behavior", new List<string> { ex.Message }));
            }
        }

        [HttpGet("order-summary/{orderId}")]
        public async Task<ActionResult<ApiResponse<string>>> GenerateOrderSummary(int orderId)
        {
            try
            {
                var summary = await _azureAiService.GenerateOrderSummaryAsync(orderId);
                return Ok(ApiResponse<string>.SuccessResult(summary, "Order summary generated successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<string>.ErrorResult("Error generating order summary", new List<string> { ex.Message }));
            }
        }
    }
} 