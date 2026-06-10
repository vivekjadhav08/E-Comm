using ECommerceAPI.Models;
using ECommerceAPI.Models.DTOs;
using ECommerceAPI.Repository.Interfaces;
using ECommerceAPI.Services.Interfaces;

namespace ECommerceAPI.Services
{
    public class OrderService : IOrderService
    {
        private readonly IOrderRepository _repo;
        private readonly IProductRepository _productRepo;
        public OrderService(IOrderRepository repo, IProductRepository productRepo)
        {
            _repo = repo;
            _productRepo = productRepo;
        }

        public async Task<IEnumerable<OrderDto>> GetUserOrdersAsync(int userId)
        {
            var orders = await _repo.GetByUserIdAsync(userId);
            return orders.Select(MapToDto);
        }

        public async Task<OrderDto?> GetOrderByIdAsync(int orderId, int userId)
        {
            var order = await _repo.GetByIdAsync(orderId);
            if (order == null || order.UserId != userId) return null;
            return MapToDto(order);
        }

        public async Task<OrderDto> CreateOrderAsync(int userId, CreateOrderDto createOrderDto)
        {
            decimal totalAmount = 0;
            var orderItems = new List<OrderItem>();
            foreach (var item in createOrderDto.OrderItems)
            {
                var product = await _productRepo.GetByIdAsync(item.ProductId);
                if (product == null) throw new Exception($"Product {item.ProductId} not found");
                var unitPrice = product.Price;
                var totalPrice = unitPrice * item.Quantity;
                totalAmount += totalPrice;
                orderItems.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = unitPrice,
                    TotalPrice = totalPrice
                });
            }
            var order = new Order
            {
                UserId = userId,
                OrderNumber = Guid.NewGuid().ToString().Substring(0, 8).ToUpper(),
                Status = "Pending",
                TotalAmount = totalAmount,
                ShippingAddress = createOrderDto.ShippingAddress,
                PhoneNumber = createOrderDto.PhoneNumber,
                Notes = createOrderDto.Notes,
                OrderDate = DateTime.Now,
                OrderItems = orderItems
            };
            var created = await _repo.AddAsync(order);
            return MapToDto(created);
        }

        public async Task<OrderDto> UpdateOrderStatusAsync(int orderId, string status)
        {
            var order = await _repo.GetByIdAsync(orderId) ?? throw new Exception("Order not found");
            order.Status = status;
            var now = DateTime.Now;
            switch (status)
            {
                case "Processing":
                    order.ProcessingDate = now;
                    break;
                case "Shipped":
                    order.ShippedDate = now;
                    // Set ETA to 5 days from now (example)
                    order.EstimatedDeliveryDate = now.AddDays(5);
                    break;
                case "Delivered":
                    order.DeliveredDate = now;
                    break;
                case "Cancelled":
                    order.CancelledDate = now;
                    break;
            }
            var updated = await _repo.UpdateAsync(order);
            return MapToDto(updated);
        }

        public async Task<bool> CancelOrderAsync(int orderId, int userId)
        {
            var order = await _repo.GetByIdAsync(orderId);
            if (order == null || order.UserId != userId) return false;
            order.Status = "Cancelled";
            await _repo.UpdateAsync(order);
            return true;
        }

        public async Task<IEnumerable<OrderDto>> GetAllOrdersAsync()
        {
            var orders = await _repo.GetAllAsync();
            return orders.Select(MapToDto);
        }

        public async Task<OrderDto?> GetOrderByIdAdminAsync(int orderId)
        {
            var order = await _repo.GetByIdAsync(orderId);
            return order == null ? null : MapToDto(order);
        }

        public async Task<bool> DeleteOrderAsync(int orderId)
        {
            return await _repo.DeleteAsync(orderId);
        }

        public async Task<OrderDto?> RequestReturnAsync(int userId, int orderId, string reason)
        {
            var order = await _repo.GetByIdAsync(orderId);
            if (order == null || order.UserId != userId) return null;
            if (order.Status != "Delivered" || order.ReturnStatus != "None") return null;
            order.ReturnRequestedDate = DateTime.Now;
            order.ReturnStatus = "Requested";
            order.ReturnReason = reason;
            var updated = await _repo.UpdateAsync(order);
            return MapToDto(updated);
        }

        private static OrderDto MapToDto(Order order)
        {
            return new OrderDto
            {
                Id = order.Id,
                OrderNumber = order.OrderNumber,
                Status = order.Status,
                TotalAmount = order.TotalAmount,
                ShippingAddress = order.ShippingAddress,
                PhoneNumber = order.PhoneNumber,
                Notes = order.Notes,
                OrderDate = order.OrderDate,
                ProcessingDate = order.ProcessingDate,
                ShippedDate = order.ShippedDate,
                DeliveredDate = order.DeliveredDate,
                CancelledDate = order.CancelledDate,
                EstimatedDeliveryDate = order.EstimatedDeliveryDate,
                UserId = order.UserId,
                UserName = $"{order.User?.FirstName} {order.User?.LastName}",
                UserEmail = order.User?.Email ?? string.Empty,
                OrderItems = order.OrderItems.Select(oi => new OrderItemDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductName = oi.Product?.Name ?? string.Empty,
                    ProductImageUrl = oi.Product?.ImageUrl ?? string.Empty,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice,
                    TotalPrice = oi.TotalPrice
                }).ToList()
            };
        }
    }
}
