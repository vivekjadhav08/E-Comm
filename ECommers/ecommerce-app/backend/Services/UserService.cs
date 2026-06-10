using ECommerceAPI.Models;
using ECommerceAPI.Models.DTOs;
using ECommerceAPI.Repository.Interfaces;
using ECommerceAPI.Services.Interfaces;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Extensions.Configuration;

namespace ECommerceAPI.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _repo;
        private readonly IConfiguration _config;
        
        public UserService(IUserRepository repo, IConfiguration config)
        {
            _repo = repo;
            _config = config;
        }

        public async Task<UserDto?> GetUserByIdAsync(int id)
        {
            var user = await _repo.GetByIdAsync(id);
            return user == null ? null : MapToDto(user);
        }

        public async Task<UserDto?> GetUserByEmailAsync(string email)
        {
            var user = await _repo.GetByEmailAsync(email);
            return user == null ? null : MapToDto(user);
        }

        public async Task<UserDto> CreateUserAsync(RegisterDto registerDto)
        {
            var user = new User
            {
                FirstName = registerDto.FirstName,
                LastName = registerDto.LastName,
                Email = registerDto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
                PhoneNumber = registerDto.PhoneNumber,
                Address = registerDto.Address,
                Role = "Customer",
                IsActive = true,
                CreatedAt = DateTime.Now
            };
            var created = await _repo.AddAsync(user);
            return MapToDto(created);
        }

        public async Task<UserUpdateResponseDto> UpdateUserAsync(int id, UserDto userDto)
        {
            var user = await _repo.GetByIdAsync(id) ?? throw new Exception("User not found");
            
            // Check if email is being changed
            bool emailChanged = user.Email != userDto.Email;
            
            // Only update allowed fields - don't change authentication-critical fields
            user.FirstName = userDto.FirstName;
            user.LastName = userDto.LastName;
            user.Email = userDto.Email;
            user.PhoneNumber = userDto.PhoneNumber;
            user.Address = userDto.Address;
            
            // Don't allow changing Role or IsActive through this endpoint for security
            // user.Role = userDto.Role; // Commented out for security
            // user.IsActive = userDto.IsActive; // Commented out for security
            
            var updated = await _repo.UpdateAsync(user);
            
            // Generate new token if email was changed
            string? newToken = null;
            if (emailChanged)
            {
                newToken = GenerateJwtToken(updated);
            }
            
            return new UserUpdateResponseDto
            {
                User = MapToDto(updated),
                NewToken = newToken,
                TokenUpdated = emailChanged
            };
        }

        public async Task<bool> UpdatePasswordAsync(int id, UpdatePasswordDto passwordDto)
        {
            var user = await _repo.GetByIdAsync(id, true) ?? throw new Exception("User not found");
            
            // Verify current password
            if (!BCrypt.Net.BCrypt.Verify(passwordDto.CurrentPassword, user.PasswordHash))
                return false;
            
            // Verify new password and confirm password match
            if (passwordDto.NewPassword != passwordDto.ConfirmPassword)
                return false;
            
            // Update password
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(passwordDto.NewPassword);
            await _repo.UpdateAsync(user);
            return true;
        }

        public async Task<bool> DeleteUserAsync(int id)
        {
            return await _repo.DeleteAsync(id);
        }

        public async Task<bool> DeleteAccountAsync(int id, DeleteAccountDto deleteAccountDto)
        {
            var user = await _repo.GetByIdAsync(id, true); // Include inactive users for deletion
            if (user == null) return false;
            
            // Verify password
            if (!BCrypt.Net.BCrypt.Verify(deleteAccountDto.Password, user.PasswordHash))
                return false;
            
            // Verify password confirmation
            if (deleteAccountDto.Password != deleteAccountDto.ConfirmPassword)
                return false;
            
            // Verify reason is provided
            if (string.IsNullOrWhiteSpace(deleteAccountDto.Reason))
                return false;
            
            // Perform soft delete
            return await _repo.DeleteAsync(id);
        }

        public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
        {
            var users = await _repo.GetAllAsync(true); // includeInactive = true
            return users.Select(MapToDto);
        }

        public async Task<bool> SetUserActiveStatusAsync(int id, bool isActive)
        {
            var user = await _repo.GetByIdAsync(id, true); // includeInactive = true
            if (user == null) return false;
            user.IsActive = isActive;
            await _repo.UpdateAsync(user);
            return true;
        }

        private static UserDto MapToDto(User user)
        {
            return new UserDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Address = user.Address,
                Role = user.Role,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
                LastLoginAt = user.LastLoginAt
            };
        }

        private string GenerateJwtToken(User user)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(_config["JwtSettings:SecretKey"]);
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.Now.AddHours(1),
                Issuer = _config["JwtSettings:Issuer"],
                Audience = _config["JwtSettings:Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }
    }
}
