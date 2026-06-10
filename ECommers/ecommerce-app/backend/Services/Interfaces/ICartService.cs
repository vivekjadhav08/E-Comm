using ECommerceAPI.Models;
using ECommerceAPI.Models.DTOs;

namespace ECommerceAPI.Services.Interfaces
{
    public interface ICartService
    {
        Task<CartDto?> GetUserCartAsync(int userId);
        Task<CartItemDto> AddToCartAsync(int userId, int productId, int quantity);
        Task<CartItemDto> UpdateCartItemQuantityAsync(int userId, int productId, int quantity);
        Task<bool> RemoveFromCartAsync(int userId, int productId);
        Task<bool> ClearCartAsync(int userId);
        Task<decimal> GetCartTotalAsync(int userId);
        Task<int> GetCartItemCountAsync(int userId);
       

    }
} 