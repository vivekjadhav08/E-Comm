using ECommerceAPI.Services.Interfaces;
using Microsoft.Extensions.Logging;

namespace ECommerceAPI.Services
{
    public class EmailService : IEmailService
    {
        private readonly ILogger<EmailService> _logger;

        public EmailService(ILogger<EmailService> logger)
        {
            _logger = logger;
        }

        public async Task<bool> SendOtpEmailAsync(string email, string otp, string userName)
        {
            try
            {
                // For development, log the OTP to console
                // In production, this would send an actual email
                _logger.LogInformation($"OTP Email to {email} for user {userName}: {otp}");
                
                // Simulate email sending delay
                await Task.Delay(100);
                
                // TODO: In production, implement actual email sending using:
                // - SendGrid
                // - MailKit
                // - Azure Communication Services
                // - SMTP with Gmail/Outlook
                
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send OTP email to {Email}", email);
                return false;
            }
        }

        public async Task<bool> SendPasswordResetEmailAsync(string email, string resetLink)
        {
            try
            {
                // For development, log the reset link to console
                _logger.LogInformation($"Password Reset Email to {email}: {resetLink}");
                
                // Simulate email sending delay
                await Task.Delay(100);
                
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send password reset email to {Email}", email);
                return false;
            }
        }
    }
} 