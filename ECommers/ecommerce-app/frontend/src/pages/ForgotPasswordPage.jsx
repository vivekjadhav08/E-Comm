import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Email is required'),
});

const OtpSchema = Yup.object().shape({
  otp: Yup.string()
    .matches(/^\d{6}$/, 'OTP must be 6 digits')
    .required('OTP is required'),
});

const ResetPasswordSchema = Yup.object().shape({
  newPassword: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
    .required('Confirm password is required'),
});

const ForgotPasswordPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [canResend, setCanResend] = useState(true);
  const [attemptsLeft, setAttemptsLeft] = useState(2);

  // Check attempts on component mount
  useEffect(() => {
    checkAttempts();
  }, []);

  // Timer effect
  useEffect(() => {
    let interval = null;
    if (timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            setCanResend(true);
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timeLeft]);

  const checkAttempts = () => {
    const today = new Date().toDateString();
    const attemptsData = localStorage.getItem('passwordResetAttempts');
    
    if (attemptsData) {
      const data = JSON.parse(attemptsData);
      if (data.date === today) {
        setAttemptsLeft(Math.max(0, 2 - data.count));
      } else {
        // Reset for new day
        setAttemptsLeft(2);
        localStorage.removeItem('passwordResetAttempts');
      }
    } else {
      setAttemptsLeft(2);
    }
  };

  const updateAttempts = () => {
    const today = new Date().toDateString();
    const attemptsData = localStorage.getItem('passwordResetAttempts');
    
    if (attemptsData) {
      const data = JSON.parse(attemptsData);
      if (data.date === today) {
        data.count += 1;
      } else {
        data.date = today;
        data.count = 1;
      }
      localStorage.setItem('passwordResetAttempts', JSON.stringify(data));
    } else {
      localStorage.setItem('passwordResetAttempts', JSON.stringify({
        date: today,
        count: 1
      }));
    }
    
    checkAttempts();
  };

  const startTimer = () => {
    setTimeLeft(300); // 5 minutes = 300 seconds
    setCanResend(false);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    formState: { errors: emailErrors },
  } = useForm({
    resolver: yupResolver(ForgotPasswordSchema),
  });

  const {
    register: registerOtp,
    handleSubmit: handleSubmitOtp,
    formState: { errors: otpErrors },
  } = useForm({
    resolver: yupResolver(OtpSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: yupResolver(ResetPasswordSchema),
  });

  const onEmailSubmit = async (data) => {
    if (attemptsLeft <= 0) {
      toast.error(t('auth.maxAttemptsReached'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.forgotPassword(data.email);
      if (response.success) {
        setEmail(data.email);
        setOtpSent(true);
        setStep(2);
        startTimer();
        updateAttempts();
        toast.success(t('auth.otpSent'));
      } else {
        toast.error(response.message || 'Failed to send OTP');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const onOtpSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await authService.verifyOtp(email, data.otp);
      if (response.success) {
        setOtp(data.otp);
        setStep(3);
        toast.success(t('auth.otpVerified'));
      } else {
        toast.error(response.message || t('auth.invalidOtp'));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || t('auth.invalidOtp'));
    } finally {
      setIsLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await authService.resetPassword(
        email,
        otp,
        data.newPassword,
        data.confirmPassword
      );
      if (response.success) {
        toast.success(t('auth.resetPasswordSuccess'));
        navigate('/login');
      } else {
        toast.error(response.message || 'Failed to reset password');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    if (attemptsLeft <= 0) {
      toast.error(t('auth.maxAttemptsReached'));
      return;
    }

    if (!canResend) {
      toast.error(t('auth.waitBeforeResend'));
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.forgotPassword(email);
      if (response.success) {
        startTimer();
        updateAttempts();
        toast.success(t('auth.otpSent'));
      } else {
        toast.error(response.message || 'Failed to resend OTP');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="flex justify-center">
            <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">E</span>
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
            {t('auth.forgotPassword')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
            {t('common.or')}{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              {t('auth.login')}
            </Link>
          </p>
        </div>

        {/* Step 1: Email Input */}
        {step === 1 && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmitEmail(onEmailSubmit)}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('auth.email')}
              </label>
              <input
                id="email"
                type="email"
                {...registerEmail('email')}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-dark-700 dark:text-white"
                placeholder={t('auth.email')}
              />
              {emailErrors.email && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {emailErrors.email.message}
                </p>
              )}
            </div>

            {attemptsLeft <= 0 && (
              <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {t('auth.maxAttemptsReached')}
                </p>
                <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                  {t('auth.tryAgainTomorrow')}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || attemptsLeft <= 0}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('common.loading') : t('auth.sendOtp')}
            </button>

            {attemptsLeft > 0 && attemptsLeft < 2 && (
              <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                {t('auth.attemptsLeft', { count: attemptsLeft })}
              </p>
            )}
          </form>
        )}

        {/* Step 2: OTP Input */}
        {step === 2 && (
          <div className="mt-8 space-y-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('auth.otpSentTo', { email })}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {t('auth.enterOtp')}
              </p>
            </div>

            <form onSubmit={handleSubmitOtp(onOtpSubmit)}>
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  OTP
                </label>
                <input
                  id="otp"
                  type="text"
                  maxLength={6}
                  {...registerOtp('otp')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-dark-700 dark:text-white text-center text-lg tracking-widest"
                  placeholder="000000"
                />
                {otpErrors.otp && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {otpErrors.otp.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col space-y-3 mt-6">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? t('common.loading') : t('auth.verifyOtp')}
                </button>

                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={isLoading || !canResend || attemptsLeft <= 0}
                  className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-dark-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {!canResend && timeLeft > 0 
                    ? `${t('auth.resendOtp')} (${formatTime(timeLeft)})`
                    : attemptsLeft <= 0 
                      ? t('auth.maxAttemptsReached')
                      : t('auth.resendOtp')
                  }
                </button>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-dark-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  {t('common.back')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmitPassword(onPasswordSubmit)}>
            <div className="space-y-4">
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {t('auth.newPassword')}
                </label>
                <input
                  id="newPassword"
                  type="password"
                  {...registerPassword('newPassword')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-dark-700 dark:text-white"
                  placeholder={t('auth.newPassword')}
                />
                {passwordErrors.newPassword && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {passwordErrors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {t('auth.confirmNewPassword')}
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  {...registerPassword('confirmPassword')}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-dark-700 dark:text-white"
                  placeholder={t('auth.confirmNewPassword')}
                />
                {passwordErrors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {passwordErrors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col space-y-3">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? t('common.loading') : t('auth.resetPassword')}
              </button>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full flex justify-center py-2 px-4 border border-gray-300 dark:border-dark-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                {t('common.back')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage; 