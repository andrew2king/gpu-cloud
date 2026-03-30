import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState, AppDispatch } from '../store';
import { 
  login, 
  register, 
  logout, 
  fetchCurrentUser, 
  updateProfile,
  clearError,
  verifyMFALogin as verifyMFALoginAction
} from '../store/slices/authSlice';
import { authService } from '../services/authService';
import { LoginCredentials, RegisterData } from '../types/auth';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { 
    user, 
    token, 
    isAuthenticated, 
    isLoading, 
    error, 
    mfaRequired, 
    userId, 
    tempToken 
  } = useSelector((state: RootState) => state.auth);

  // Initialize auth state - skip for development purposes
  useEffect(() => {
    // Skip fetching current user for development purposes
    // if (token && !user) {
    //   dispatch(fetchCurrentUser());
    // }
  }, [dispatch, token, user]);

  const handleLogin = useCallback(async (credentials: LoginCredentials) => {
    try {
      const result = await dispatch(login(credentials)).unwrap();
      
      // Check if MFA is required
      if (result && result.mfaRequired) {
        // Return MFA required info
        return {
          mfaRequired: true,
          userId: result.userId,
          tempToken: result.tempToken
        };
      }
      
      // If MFA is not required, navigate to dashboard
      navigate('/dashboard');
      return { success: true };
    } catch (error: any) {
      console.error('Login error:', error);
      return { error: error || 'Login failed' };
    }
  }, [dispatch, navigate]);

  const handleRegister = useCallback(async (userData: RegisterData) => {
    const result = await dispatch(register(userData));
    if (register.fulfilled.match(result)) {
      return true; // Register successful
    } else {
      return false; // Register failed
    }
  }, [dispatch]);

  const handleLogout = useCallback(async () => {
    await dispatch(logout());
  }, [dispatch]);

  const handleUpdateProfile = useCallback(async (userData: any) => {
    await dispatch(updateProfile(userData));
  }, [dispatch]);

  const handleRequestSMSLoginCode = useCallback(async (userId: string, token: string) => {
    try {
      await authService.requestSMSLoginCode(userId, token);
      return { success: true, message: 'SMS验证码已发送' };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || '发送SMS验证码失败' };
    }
  }, []);

  const handleRequestEmailLoginCode = useCallback(async (userId: string, token: string) => {
    try {
      await authService.requestEmailLoginCode(userId, token);
      return { success: true, message: '邮件验证码已发送' };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || '发送邮件验证码失败' };
    }
  }, []);

  const handleVerifyMFALogin = useCallback(async (mfaData: {
    userId: string;
    method: 'totp' | 'sms' | 'email' | 'backup';
    code: string;
  }) => {
    try {
      const result = await dispatch(verifyMFALoginAction(mfaData)).unwrap();
      
      // If we get here, it means the MFA verification was successful
      // The result contains user and token
      navigate('/dashboard');
      return { success: true };
    } catch (error: any) {
      console.error('MFA验证错误:', error);
      return { 
        success: false, 
        message: error || 'MFA验证失败' 
      };
    }
  }, [dispatch, navigate]);

  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    mfaRequired,
    userId,
    tempToken,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    updateProfile: handleUpdateProfile,
    requestSMSLoginCode: handleRequestSMSLoginCode,
    requestEmailLoginCode: handleRequestEmailLoginCode,
    verifyMFALogin: handleVerifyMFALogin,
    clearError: clearAuthError,
  };
};