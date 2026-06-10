namespace ECommerceAPI.Services.Interfaces
{
    public interface IAzureAiService
    {
        Task<string> GetProductRecommendationsAsync(int userId);
        Task<string> AnalyzeProductSentimentAsync(string productReview);
        Task<string> GenerateProductDescriptionAsync(string productName, string category);
        Task<string> GetPersonalizedSearchResultsAsync(string searchQuery, int userId);
        Task<string> AnalyzeCustomerBehaviorAsync(int userId);
        Task<string> GenerateOrderSummaryAsync(int orderId);
    }
} 