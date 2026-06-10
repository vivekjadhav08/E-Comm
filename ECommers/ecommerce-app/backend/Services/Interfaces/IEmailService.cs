namespace ECommerceAPI.Services.Interfaces
{
    public interface IEmailService
    {
        Task<bool> SendOtpEmailAsync(string email, string otp, string userName);
        Task<bool> SendPasswordResetEmailAsync(string email, string resetLink);
    }
} 