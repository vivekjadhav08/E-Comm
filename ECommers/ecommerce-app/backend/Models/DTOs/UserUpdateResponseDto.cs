namespace ECommerceAPI.Models.DTOs
{
    public class UserUpdateResponseDto
    {
        public UserDto User { get; set; } = new UserDto();
        public string? NewToken { get; set; }
        public bool TokenUpdated { get; set; }
    }
} 