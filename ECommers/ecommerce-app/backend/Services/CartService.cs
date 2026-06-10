using ECommerceAPI.Models;
using ECommerceAPI.Models.DTOs;
using ECommerceAPI.Repository.Interfaces;
using ECommerceAPI.Services.Interfaces;

namespace ECommerceAPI.Services
{
    public class CartService : ICartService
    {
        private readonly ICartRepository _repo;
        private readonly IProductRepository _productRepo;
        public CartService(ICartRepository repo, IProductRepository productRepo)
        {
            _repo = repo;
            _productRepo = productRepo;
        }

        public async Task<CartDto?> GetUserCartAsync(int userId)
        {
            var cart = await _repo.GetByUserIdAsync(userId);
            if (cart == null) return null;
            return MapCartToDto(cart);
        }

        public async Task<CartItemDto> AddToCartAsync(int userId, int productId, int quantity)
        {
            var cart = await _repo.GetByUserIdAsync(userId) ?? await _repo.AddAsync(new Cart { UserId = userId });
            var product = await _productRepo.GetByIdAsync(productId);
            if (product == null) throw new Exception("Product not found");
            var cartItem = cart.CartItems.FirstOrDefault(ci => ci.ProductId == productId);
            if (cartItem == null)
            {
                cartItem = new CartItem { ProductId = productId, Quantity = quantity, CartId = cart.Id };
                cart.CartItems.Add(cartItem);
            }
            else
            {
                cartItem.Quantity += quantity;
                cartItem.UpdatedAt = DateTime.Now;
            }
            await _repo.UpdateAsync(cart);
            return MapCartItemToDto(cartItem, product);
        }

        public async Task<CartItemDto> UpdateCartItemQuantityAsync(int userId, int productId, int quantity)
        {
            var cart = await _repo.GetByUserIdAsync(userId) ?? throw new Exception("Cart not found");
            var cartItem = cart.CartItems.FirstOrDefault(ci => ci.ProductId == productId) ?? throw new Exception("Cart item not found");
            cartItem.Quantity = quantity;
            cartItem.UpdatedAt = DateTime.Now;
            await _repo.UpdateAsync(cart);
            
            // Fetch the product with category to ensure we have all required data
            var product = await _productRepo.GetByIdAsync(productId);
            if (product == null) throw new Exception("Product not found");
            
            return MapCartItemToDto(cartItem, product);
        }

        public async Task<bool> RemoveFromCartAsync(int userId, int productId)
        {
            var cart = await _repo.GetByUserIdAsync(userId);
            if (cart == null) return false;
            var cartItem = cart.CartItems.FirstOrDefault(ci => ci.ProductId == productId);
            if (cartItem == null) return false;
            cart.CartItems.Remove(cartItem);
            await _repo.UpdateAsync(cart);
            return true;
        }

        public async Task<bool> ClearCartAsync(int userId)
        {
            var cart = await _repo.GetByUserIdAsync(userId);
            if (cart == null) return false;
            cart.CartItems.Clear();
            await _repo.UpdateAsync(cart);
            return true;
        }

        public async Task<decimal> GetCartTotalAsync(int userId)
        {
            var cart = await _repo.GetByUserIdAsync(userId);
            if (cart == null) return 0;
            decimal total = 0;
            foreach (var item in cart.CartItems)
            {
                var product = await _productRepo.GetByIdAsync(item.ProductId);
                if (product != null)
                    total += product.Price * item.Quantity;
            }
            return total;
        }

        public async Task<int> GetCartItemCountAsync(int userId)
        {
            var cart = await _repo.GetByUserIdAsync(userId);
            return cart?.CartItems.Count ?? 0;
        }

        private static CartDto MapCartToDto(Cart cart)
        {
            return new CartDto
            {
                Id = cart.Id,
                UserId = cart.UserId,
                CreatedAt = cart.CreatedAt,
                UpdatedAt = cart.UpdatedAt,
                CartItems = cart.CartItems.Select(ci => new CartItemDto
                {
                    Id = ci.Id,
                    ProductId = ci.ProductId,
                    ProductName = ci.Product?.Name ?? string.Empty,
                    ProductImageUrl = ci.Product?.ImageUrl ?? string.Empty,
                    Quantity = ci.Quantity,
                    CreatedAt = ci.CreatedAt,
                    UpdatedAt = ci.UpdatedAt,
                    Price = ci.Product?.Price ?? 0,
                    CategoryName = ci.Product?.Category?.Name ?? string.Empty
                }).ToList()
            };
        }

        private static CartItemDto MapCartItemToDto(CartItem cartItem, Product? product)
        {
            return new CartItemDto
            {
                Id = cartItem.Id,
                ProductId = cartItem.ProductId,
                ProductName = product?.Name ?? string.Empty,
                ProductImageUrl = product?.ImageUrl ?? string.Empty,
                Quantity = cartItem.Quantity,
                CreatedAt = cartItem.CreatedAt,
                UpdatedAt = cartItem.UpdatedAt,
                Price = product?.Price ?? 0,
                CategoryName = product?.Category?.Name ?? string.Empty
            };
        }

    }
}
