using ECommerceAPI.Models.DTOs;
using ECommerceAPI.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceAPI.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;
        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<UserDto>> GetUserById(int id)
        {
            var user = await _userService.GetUserByIdAsync(id);
            if (user == null) return NotFound();
            return Ok(user);
        }

        [HttpGet("email/{email}")]
        public async Task<ActionResult<UserDto>> GetUserByEmail(string email)
        {
            var user = await _userService.GetUserByEmailAsync(email);
            if (user == null) return NotFound();
            return Ok(user);
        }

        [AllowAnonymous]
        [HttpPost]
        public async Task<ActionResult<UserDto>> CreateUser([FromBody] RegisterDto dto)
        {
            var user = await _userService.CreateUserAsync(dto);
            return Ok(user);
        }

        [HttpPost("update/{id}")]
        public async Task<ActionResult<UserUpdateResponseDto>> UpdateUser(int id, [FromBody] UserDto dto)
        {
            var result = await _userService.UpdateUserAsync(id, dto);
            return Ok(result);
        }

        [HttpPost("update-password/{id}")]
        public async Task<ActionResult> UpdatePassword(int id, [FromBody] UpdatePasswordDto dto)
        {
            try
            {
                var result = await _userService.UpdatePasswordAsync(id, dto);
                if (!result)
                    return BadRequest("Current password is incorrect or passwords do not match");
                return Ok(new { message = "Password updated successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("delete-account/{id}")]
        public async Task<ActionResult> DeleteAccount(int id, [FromBody] DeleteAccountDto dto)
        {
            try
            {
                var result = await _userService.DeleteAccountAsync(id, dto);
                if (!result)
                    return BadRequest("Password is incorrect, passwords do not match, or reason is required");
                return Ok(new { message = "Account deleted successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("delete/{id}")]
        public async Task<ActionResult> DeleteUser(int id)
        {
            var result = await _userService.DeleteUserAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<ActionResult<object>> GetAllUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var allUsers = await _userService.GetAllUsersAsync() ?? new List<UserDto>();
            var total = allUsers.Count();
            var users = allUsers.Skip((page - 1) * pageSize).Take(pageSize).ToList();
            return Ok(new { data = users, total, page, pageSize });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("set-active/{id}")]
        public async Task<ActionResult> SetUserActiveStatus(int id, [FromBody] bool isActive)
        {
            var result = await _userService.SetUserActiveStatusAsync(id, isActive);
            if (!result) return NotFound();
            return Ok();
        }
    }
} 