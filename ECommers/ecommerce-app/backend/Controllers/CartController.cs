using ECommerceAPI.Models.DTOs;
using ECommerceAPI.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceAPI.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;
        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        [HttpGet("user/{userId}")]
        public async Task<ActionResult<CartDto>> GetUserCart(int userId)
        {
            var cart = await _cartService.GetUserCartAsync(userId);
            if (cart == null) return NotFound();
            return Ok(cart);
        }

        [HttpPost("user/{userId}/add")]
        public async Task<ActionResult<CartItemDto>> AddToCart(int userId, [FromBody] AddToCartRequest request)
        {
            var item = await _cartService.AddToCartAsync(userId, request.ProductId, request.Quantity);
            return Ok(item);
        }

        [HttpPost("user/{userId}/update")]
        public async Task<ActionResult<CartItemDto>> UpdateCartItem(int userId, [FromBody] UpdateCartItemRequest request)
        {
            try
            {
                var item = await _cartService.UpdateCartItemQuantityAsync(userId, request.ProductId, request.Quantity);
                return Ok(item);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("user/{userId}/remove/{productId}")]
        public async Task<ActionResult> RemoveFromCart(int userId, int productId)
        {
            var result = await _cartService.RemoveFromCartAsync(userId, productId);
            if (!result) return NotFound();
            return NoContent();
        }

        [HttpPost("user/{userId}/clear")]
        public async Task<ActionResult> ClearCart(int userId)
        {
            var result = await _cartService.ClearCartAsync(userId);
            if (!result) return NotFound();
            return NoContent();
        }

        [HttpGet("user/{userId}/total")]
        public async Task<ActionResult<decimal>> GetCartTotal(int userId)
        {
            var total = await _cartService.GetCartTotalAsync(userId);
            return Ok(total);
        }

        [HttpGet("user/{userId}/count")]
        public async Task<ActionResult<int>> GetCartItemCount(int userId)
        {
            var count = await _cartService.GetCartItemCountAsync(userId);
            return Ok(count);
        }
    }

    public class AddToCartRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }

    public class UpdateCartItemRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
} 