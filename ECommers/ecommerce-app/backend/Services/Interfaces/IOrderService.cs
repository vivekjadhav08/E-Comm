using ECommerceAPI.Models.DTOs;

namespace ECommerceAPI.Services.Interfaces
{
    public interface IOrderService
    {
        Task<IEnumerable<OrderDto>> GetUserOrdersAsync(int userId);
        Task<OrderDto?> GetOrderByIdAsync(int orderId, int userId);
        Task<OrderDto> CreateOrderAsync(int userId, CreateOrderDto createOrderDto);
        Task<OrderDto> UpdateOrderStatusAsync(int orderId, string status);
        Task<bool> CancelOrderAsync(int orderId, int userId);
        Task<IEnumerable<OrderDto>> GetAllOrdersAsync(); // Admin only
        Task<OrderDto?> GetOrderByIdAdminAsync(int orderId); // Admin only
        Task<bool> DeleteOrderAsync(int orderId); // Admin only
        Task<OrderDto?> RequestReturnAsync(int userId, int orderId, string reason);
    }
} 