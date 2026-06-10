using ECommerceAPI.Models.DTOs;

namespace ECommerceAPI.Services.Interfaces
{
    public interface IUserService
    {
        Task<UserDto?> GetUserByIdAsync(int id);
        Task<UserDto?> GetUserByEmailAsync(string email);
        Task<UserDto> CreateUserAsync(RegisterDto registerDto);
        Task<UserUpdateResponseDto> UpdateUserAsync(int id, UserDto userDto);
        Task<bool> UpdatePasswordAsync(int id, UpdatePasswordDto passwordDto);
        Task<bool> DeleteUserAsync(int id);
        Task<bool> DeleteAccountAsync(int id, DeleteAccountDto deleteAccountDto);
        Task<IEnumerable<UserDto>> GetAllUsersAsync(); // Admin only
        Task<bool> SetUserActiveStatusAsync(int id, bool isActive);
    }
} 