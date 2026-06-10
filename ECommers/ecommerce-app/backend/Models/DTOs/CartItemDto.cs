using System.ComponentModel.DataAnnotations;

namespace ECommerceAPI.Models.DTOs
{
    public class CartItemDto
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
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        // Add these fields for frontend cart display
        public decimal Price { get; set; }
        public string CategoryName { get; set; } = string.Empty;
    }
} 