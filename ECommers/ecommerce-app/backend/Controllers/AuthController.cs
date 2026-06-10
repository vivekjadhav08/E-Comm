using Microsoft.AspNetCore.Mvc;
using ECommerceAPI.Models.DTOs;
using ECommerceAPI.Helpers;
using ECommerceAPI.Services.Interfaces;

namespace ECommerceAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Login(LoginDto loginDto)
        {
            var result = await _authService.LoginAsync(loginDto);
            if (result == null)
                return Unauthorized(ApiResponse<AuthResponseDto>.ErrorResult("Invalid email or password"));
            return Ok(ApiResponse<AuthResponseDto>.SuccessResult(result, "Login successful"));
        }

        [HttpPost("register")]
        public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Register(RegisterDto registerDto)
        {
            try
            {
                var result = await _authService.RegisterAsync(registerDto);
                return Ok(ApiResponse<AuthResponseDto>.SuccessResult(result, "Registration successful"));
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ApiResponse<AuthResponseDto>.ErrorResult(ex.Message));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<AuthResponseDto>.ErrorResult("Error during registration", new List<string> { ex.Message }));
            }
        }

        [HttpPost("forgot-password")]
        public async Task<ActionResult<ApiResponse<object>>> ForgotPassword(ForgotPasswordDto forgotPasswordDto)
        {
            try
            {
                var result = await _authService.ForgotPasswordAsync(forgotPasswordDto);
                if (result)
                {
                    return Ok(ApiResponse<object>.SuccessResult(null, "OTP sent to your email successfully"));
                }
                else
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("Failed to send OTP. Please check your email and try again."));
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error during forgot password process", new List<string> { ex.Message }));
            }
        }

        [HttpPost("verify-otp")]
        public async Task<ActionResult<ApiResponse<object>>> VerifyOtp(VerifyOtpDto verifyOtpDto)
        {
            try
            {
                var result = await _authService.VerifyOtpAsync(verifyOtpDto);
                if (result)
                {
                    return Ok(ApiResponse<object>.SuccessResult(null, "OTP verified successfully"));
                }
                else
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("Invalid or expired OTP"));
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error during OTP verification", new List<string> { ex.Message }));
            }
        }

        [HttpPost("reset-password")]
        public async Task<ActionResult<ApiResponse<object>>> ResetPassword(ResetPasswordDto resetPasswordDto)
        {
            try
            {
                var result = await _authService.ResetPasswordAsync(resetPasswordDto);
                if (result)
                {
                    return Ok(ApiResponse<object>.SuccessResult(null, "Password reset successfully"));
                }
                else
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("Failed to reset password. Please check your OTP and try again."));
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error during password reset", new List<string> { ex.Message }));
            }
        }

        [HttpPost("validate-token")]
        public async Task<ActionResult<ApiResponse<object>>> ValidateToken([FromBody] string token)
        {
            try
            {
                var isValid = await _authService.ValidateTokenAsync(token);
                return Ok(ApiResponse<object>.SuccessResult(new { isValid }, "Token validation completed"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error during token validation", new List<string> { ex.Message }));
            }
        }

        [HttpPost("refresh-token")]
        public async Task<ActionResult<ApiResponse<AuthResponseDto>>> RefreshToken([FromBody] string refreshToken)
        {
            try
            {
                var result = await _authService.RefreshTokenAsync(refreshToken);
                return Ok(ApiResponse<AuthResponseDto>.SuccessResult(result, "Token refreshed successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<AuthResponseDto>.ErrorResult("Error during token refresh", new List<string> { ex.Message }));
            }
        }
    }
} 