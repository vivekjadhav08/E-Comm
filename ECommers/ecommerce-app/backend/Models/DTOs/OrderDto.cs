using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace ECommerceAPI.Models.DTOs
{
    public class OrderDto
    {
        public int Id { get; set; }
        [Required, StringLength(20)]
        public string OrderNumber { get; set; } = string.Empty;
        [Required, StringLength(20)]
        public string Status { get; set; } = string.Empty;
        [Required]
        public decimal TotalAmount { get; set; }
        [Required, StringLength(200)]
        public string ShippingAddress { get; set; } = string.Empty;
        [StringLength(20)]
        public string PhoneNumber { get; set; } = string.Empty;
        [StringLength(500)]
        public string? Notes { get; set; }
        public DateTime OrderDate { get; set; }
        public DateTime? ProcessingDate { get; set; }
        public DateTime? ShippedDate { get; set; }
        public DateTime? DeliveredDate { get; set; }
        public DateTime? CancelledDate { get; set; }
        public DateTime? EstimatedDeliveryDate { get; set; }
        public DateTime? ReturnRequestedDate { get; set; }
        public string? ReturnStatus { get; set; }
        public string? ReturnReason { get; set; }
        public DateTime? ReturnedDate { get; set; }
        public string? ReturnNotes { get; set; }
        public List<OrderItemDto> OrderItems { get; set; } = new List<OrderItemDto>();
        
        // User information for admin dashboard
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
    }

    public class OrderItemDto
    {
        public int Id { get; set; }
        [Required]
        public int ProductId { get; set; }
        [StringLength(100)]
        public string ProductName { get; set; } = string.Empty;
        [StringLength(200)]
        public string ProductImageUrl { get; set; } = string.Empty;
        [Required, Range(1, int.MaxValue)]
        public int Quantity { get; set; }
        [Required]
        public decimal UnitPrice { get; set; }
        [Required]
        public decimal TotalPrice { get; set; }
    }

    public class CreateOrderDto
    {
        [Required, StringLength(200)]
        public string ShippingAddress { get; set; } = string.Empty;
        [StringLength(20)]
        public string PhoneNumber { get; set; } = string.Empty;
        [StringLength(500)]
        public string? Notes { get; set; }
        [Required]
        public List<CreateOrderItemDto> OrderItems { get; set; } = new List<CreateOrderItemDto>();
    }

    public class CreateOrderItemDto
    {
        [Required]
        public int ProductId { get; set; }
        [Required, Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }
} 