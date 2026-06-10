using ECommerceAPI.Models.DTOs;
using ECommerceAPI.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceAPI.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService _orderService;
        public OrderController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpGet("user/{userId}")]
        public async Task<ActionResult<IEnumerable<OrderDto>>> GetUserOrders(int userId)
        {
            try
            {
                var orders = await _orderService.GetUserOrdersAsync(userId);
                return Ok(orders);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to retrieve user orders", error = ex.Message });
            }
        }

        [HttpGet("user/{userId}/{orderId}")]
        public async Task<ActionResult<OrderDto>> GetOrderById(int userId, int orderId)
        {
            try
            {
                var order = await _orderService.GetOrderByIdAsync(orderId, userId);
                if (order == null) return NotFound(new { message = "Order not found" });
                return Ok(order);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to retrieve order", error = ex.Message });
            }
        }

        [HttpPost("user/{userId}")]
        public async Task<ActionResult<OrderDto>> CreateOrder(int userId, [FromBody] CreateOrderDto dto)
        {
            try
            {
                var order = await _orderService.CreateOrderAsync(userId, dto);
                return Ok(order);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to create order", error = ex.Message });
            }
        }

        [HttpPost("{orderId}/status")]
        public async Task<ActionResult<OrderDto>> UpdateOrderStatus(int orderId, [FromBody] UpdateOrderStatusRequest request)
        {
            try
            {
                var order = await _orderService.UpdateOrderStatusAsync(orderId, request.Status);
                return Ok(order);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to update order status", error = ex.Message });
            }
        }

        [HttpPost("user/{userId}/{orderId}/cancel")]
        public async Task<ActionResult> CancelOrder(int userId, int orderId)
        {
            try
            {
                var result = await _orderService.CancelOrderAsync(orderId, userId);
                if (!result) return NotFound(new { message = "Order not found or cannot be cancelled" });
                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to cancel order", error = ex.Message });
            }
        }

        [HttpPost("user/{userId}/{orderId}/return")]
        public async Task<ActionResult<OrderDto>> RequestReturn(int userId, int orderId, [FromBody] ReturnRequestDto dto)
        {
            try
            {
                var order = await _orderService.RequestReturnAsync(userId, orderId, dto.Reason);
                if (order == null) return BadRequest(new { message = "Return not allowed or order not found." });
                return Ok(order);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to request return", error = ex.Message });
            }
        }

        // Admin endpoints
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<ActionResult<object>> GetAllOrders([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            try
            {
                var allOrders = await _orderService.GetAllOrdersAsync();
                var total = allOrders.Count();
                var orders = allOrders.Skip((page - 1) * pageSize).Take(pageSize).ToList();
                return Ok(new { data = orders, total, page, pageSize });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to retrieve orders", error = ex.Message });
            }
        }

        [HttpGet("{orderId}")]
        public async Task<ActionResult<OrderDto>> GetOrderByIdAdmin(int orderId)
        {
            try
            {
                var order = await _orderService.GetOrderByIdAdminAsync(orderId);
                if (order == null) return NotFound(new { message = "Order not found" });
                return Ok(order);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to retrieve order", error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("delete/{orderId}")]
        public async Task<ActionResult> DeleteOrder(int orderId)
        {
            var result = await _orderService.DeleteOrderAsync(orderId);
            if (!result) return NotFound();
            return NoContent();
        }
    }

    public class UpdateOrderStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }

    public class ReturnRequestDto
    {
        public string Reason { get; set; } = string.Empty;
    }
} 