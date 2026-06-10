import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';

const ProfileSchema = Yup.object().shape({
  firstName: Yup.string().max(50).required('First name is required'),
  lastName: Yup.string().max(50).required('Last name is required'),
  phoneNumber: Yup.string().max(20),
  address: Yup.string().max(200),
});

const PasswordSchema = Yup.object().shape({
  currentPassword: Yup.string().required('Current password is required'),
  newPassword: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
    .required('Confirm password is required'),
});

const DeleteAccountSchema = Yup.object().shape({
  password: Yup.string().required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
  reason: Yup.string().required('Reason is required'),
});

const UserProfilePage = () => {
  const { t } = useTranslation();
  const { user, setUser, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  
  // Check if user is on admin profile page
  const isAdminProfile = location.pathname === '/admin/profile';
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(ProfileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
      address: user?.address || '',
    },
  });

  const { 
    register: registerPassword, 
    handleSubmit: handleSubmitPassword, 
    formState: { errors: passwordErrors }, 
    reset: resetPassword 
  } = useForm({
    resolver: yupResolver(PasswordSchema),
  });

  const { 
    register: registerDelete, 
    handleSubmit: handleSubmitDelete, 
    formState: { errors: deleteErrors }, 
    reset: resetDelete 
  } = useForm({
    resolver: yupResolver(DeleteAccountSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      // Only send the fields that should be updated (exclude email since it's read-only)
      const updateData = {
          id: user.id,
          firstName: data.firstName,
          lastName: data.lastName,
          email: user.email,
          phoneNumber: data.phoneNumber || '',
          address: data.address || '',
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt || null
        };
      
      const result = await userService.update(user.id, updateData);
      
      // Update user data
      setUser(result.user);
      localStorage.setItem('user', JSON.stringify(result.user));
      
      toast.success(t('profile.profileUpdated'));
      
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (error) {
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setIsPasswordLoading(true);
    try {
      await userService.updatePassword(user.id, {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword
      });
      toast.success(t('profile.passwordChanged'));
      resetPassword();
      setShowPasswordForm(false);
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password. Please try again.');
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const onDeleteSubmit = async (data) => {
    setIsDeleteLoading(true);
    try {
      await userService.remove(user.id, {
        password: data.password,
        confirmPassword: data.confirmPassword,
        reason: data.reason
      });
      toast.success(t('profile.accountDeleted'));
      logout();
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || t('profile.accountDeleteError'));
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const handleBack = () => {
    if (isAdminProfile) {
      navigate('/admin');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 md:py-8">
      {/* Back Button for Admin */}
      {isAdminProfile && (
        <div className="mb-4">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors duration-200 font-medium"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Admin Dashboard
          </button>
        </div>
      )}

      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{t('profile.title')}</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
          {t('profile.personalInfo')}
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 sm:p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('profile.personalInfo')}</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">{t('profile.updateProfile')}</p>
          </div>

          <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('auth.firstName')} *
                </label>
                <input
                  id="firstName"
                  {...register('firstName')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                  placeholder={t('auth.firstName')}
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.firstName.message}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('auth.lastName')} *
                </label>
                <input
                  id="lastName"
                  {...register('lastName')}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                  placeholder={t('auth.lastName')}
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('auth.email')}
              </label>
              <input
                id="email"
                type="email"
                {...register('email')}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                placeholder={t('auth.email')}
              />
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {t('profile.emailCannotBeChanged')}
              </p>
            </div>

            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('profile.phoneNumber')}
              </label>
              <input
                id="phoneNumber"
                type="tel"
                {...register('phoneNumber')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                placeholder={t('profile.phoneNumber')}
              />
              {errors.phoneNumber && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.phoneNumber.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t('profile.address')}
              </label>
              <textarea
                id="address"
                {...register('address')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                placeholder={t('profile.address')}
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.address.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-sm sm:text-base"
            >
              {isLoading ? t('profile.updating') : t('profile.updateProfile')}
            </button>
          </form>
        </div>

        {/* Password Change Section */}
        <div className="mt-6 sm:mt-8">
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('profile.changePassword')}</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{t('profile.changePassword')}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="w-full sm:w-auto bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors duration-200 font-medium text-sm"
              >
                {showPasswordForm ? t('common.cancel') : t('profile.changePassword')}
              </button>
            </div>

            {showPasswordForm && (
              <form onSubmit={handleSubmitPassword(onPasswordSubmit)} className="space-y-4 sm:space-y-6">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t('profile.currentPassword')} *
                  </label>
                  <input
                    id="currentPassword"
                    type="password"
                    {...registerPassword('currentPassword')}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                    placeholder={t('profile.currentPassword')}
                  />
                  {passwordErrors.currentPassword && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {t('profile.newPassword')} *
                    </label>
                    <input
                      id="newPassword"
                      type="password"
                      {...registerPassword('newPassword')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                      placeholder={t('profile.newPassword')}
                    />
                    {passwordErrors.newPassword && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordErrors.newPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {t('profile.confirmNewPassword')} *
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      {...registerPassword('confirmPassword')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                      placeholder={t('profile.confirmNewPassword')}
                    />
                    {passwordErrors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordErrors.confirmPassword.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      resetPassword();
                      setShowPasswordForm(false);
                    }}
                    disabled={isPasswordLoading}
                    className="w-full sm:w-auto bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors duration-200 font-medium text-sm"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isPasswordLoading}
                    className="w-full sm:w-auto bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-sm"
                  >
                    {isPasswordLoading ? t('profile.updatingPassword') : t('profile.changePassword')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Delete Account Section - Only show for regular users */}
        {!isAdmin() && (
          <div className="mt-6 sm:mt-8">
            <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('profile.deleteAccount')}</h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                    {t('profile.deleteAccountWarning')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteForm(!showDeleteForm)}
                  className="w-full sm:w-auto bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium text-sm"
                >
                  {showDeleteForm ? t('common.cancel') : t('profile.deleteAccount')}
                </button>
              </div>

              {showDeleteForm && (
                <form onSubmit={handleSubmitDelete(onDeleteSubmit)} className="space-y-4 sm:space-y-6">
                  <div>
                    <label htmlFor="deletePassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {t('profile.password')} *
                    </label>
                    <input
                      id="deletePassword"
                      type="password"
                      {...registerDelete('password')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                      placeholder={t('profile.deleteAccountConfirmation')}
                    />
                    {deleteErrors.password && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{deleteErrors.password.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="confirmDeletePassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {t('profile.confirmPassword')} *
                    </label>
                    <input
                      id="confirmDeletePassword"
                      type="password"
                      {...registerDelete('confirmPassword')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                      placeholder={t('profile.confirmPassword')}
                    />
                    {deleteErrors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{deleteErrors.confirmPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="deleteReason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {t('profile.reason')} *
                    </label>
                    <textarea
                      id="deleteReason"
                      {...registerDelete('reason')}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-dark-700 dark:text-white dark:placeholder-gray-400"
                      placeholder={t('profile.reasonPlaceholder')}
                    />
                    {deleteErrors.reason && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{deleteErrors.reason.message}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        resetDelete();
                        setShowDeleteForm(false);
                      }}
                      disabled={isDeleteLoading}
                      className="w-full sm:w-auto bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors duration-200 font-medium text-sm"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={isDeleteLoading}
                      className="w-full sm:w-auto bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-sm"
                    >
                      {isDeleteLoading ? t('profile.deletingAccount') : t('profile.deleteAccountButton')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage;
