import axios from 'axios';
import { User, LoginCredentials, RegisterData, AuthResponse, PasswordResetRequest, PasswordResetData, MFASetupData, MFAVerificationData, MFAResponse, MFAStatusResponse, SSOStatusResponse, SSOUrlResponse, SSOCallbackData } from '../types/auth';

// 使用直接URL替代代理，避免代理配置问题
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Skip 401 redirect for development purposes
    // if (error.response?.status === 401) {
    //   localStorage.removeItem('token');
    //   window.location.href = '/login';
    // }
    return Promise.reject(error);
  }
);

export const authService = {
  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<{ success: boolean; message: string; token?: string; user?: User; mfaRequired?: boolean; userId?: string; tempToken?: string }>('/auth/login', credentials);
    
    // Check if login was successful
    if (!response.data.success) {
      throw new Error(response.data.message || 'Login failed');
    }
    
    // Convert backend response format to frontend AuthResponse format
    if (response.data.mfaRequired) {
      // MFA is required, return MFA-related fields
      return {
        success: response.data.success,
        message: response.data.message,
        mfaRequired: response.data.mfaRequired,
        userId: response.data.userId,
        tempToken: response.data.tempToken,
        token: '',
        user: {} as User
      };
    } else {
      // Regular login, return token and user
      return {
        success: response.data.success,
        message: response.data.message,
        token: response.data.token || '',
        user: response.data.user || {} as User
      };
    }
  },

  // Register user
  async register(userData: RegisterData): Promise<AuthResponse> {
    const response = await api.post<{ success: boolean; message: string; token: string; user: User }>('/auth/register', userData);
    // Convert backend response format to frontend AuthResponse format
    return {
      success: response.data.success,
      message: response.data.message,
      token: response.data.token,
      user: response.data.user
    };
  },

  // Logout user
  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  // Get current user
  async getCurrentUser(): Promise<User> {
    const response = await api.get<{ success: boolean; data: { user: User }; error?: string }>('/auth/me');
    
    // Check if request was successful
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch user');
    }
    
    return response.data.data.user;
  },

  // Request password reset
  async requestPasswordReset(data: PasswordResetRequest): Promise<void> {
    await api.post('/auth/forgot-password', data);
  },

  // Reset password
  async resetPassword(data: PasswordResetData): Promise<void> {
    await api.post('/auth/reset-password', data);
  },

  // Update password
  async updatePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.put('/auth/password', {
      currentPassword,
      newPassword,
    });
  },

  // Update profile
  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await api.put<User>('/auth/profile', userData);
    return response.data;
  },

  // Verify email
  async verifyEmail(token: string): Promise<void> {
    await api.post('/auth/verify-email', { token });
  },

  // Resend verification email
  async resendVerificationEmail(): Promise<void> {
    await api.post('/auth/resend-verification');
  },

  // MFA Setup
  async setupMFA(data: MFASetupData): Promise<MFAResponse> {
    const response = await api.post<{ success: boolean; message?: string; data?: { secret?: string; qrCodeUrl?: string; expiresAt?: string } }>('/auth/mfa/setup', data);
    return {
      success: response.data.success,
      message: response.data.message || '',
      secret: response.data.data?.secret,
      qrCodeUrl: response.data.data?.qrCodeUrl,
      backupCodes: []
    };
  },

  // MFA Verification
  async verifyMFA(data: MFAVerificationData): Promise<AuthResponse & { backupCodes?: string[] }> {
    const response = await api.post<{ success: boolean; message?: string; data?: { token?: string; mfaEnabled?: boolean } }>('/auth/mfa/verify', {
      type: data.method,
      token: data.code,
      userId: data.userId
    });
    // Convert backend response format to frontend AuthResponse format
    return {
      success: response.data.success,
      message: response.data.message || '',
      token: response.data.data?.token || '',
      user: {} as User,
      backupCodes: []
    };
  },

  // MFA Login Verification
  async verifyMFALogin(data: MFAVerificationData): Promise<AuthResponse> {
    const response = await api.post<{ success: boolean; message?: string; data?: { token?: string; mfaEnabled?: boolean; user?: User } }>('/auth/mfa/login-verify', {
      type: data.method,
      token: data.code,
      userId: data.userId
    });
    // Convert backend response format to frontend AuthResponse format
    return {
      success: response.data.success,
      message: response.data.message || '',
      token: response.data.data?.token || '',
      user: response.data.data?.user || {} as User
    };
  },

  // Disable MFA
  async disableMFA(): Promise<void> {
    await api.delete('/auth/mfa');
  },

  // Get MFA Status
  async getMFAStatus(): Promise<MFAStatusResponse> {
    const response = await api.get<{ success: boolean; data?: { totp?: { enabled: boolean }; sms?: { enabled: boolean }; email?: { enabled: boolean } } }>('/auth/mfa/status');
    
    // Convert backend response format to frontend MFAStatusResponse format
    const mfaMethods = { 
      totp: response.data.data?.totp?.enabled || false, 
      sms: response.data.data?.sms?.enabled || false, 
      email: response.data.data?.email?.enabled || false 
    };
    
    // Check if any MFA method is enabled
    const mfaEnabled = Object.values(mfaMethods).some(enabled => enabled);
    
    return {
      success: response.data.success,
      mfaEnabled,
      mfaVerified: mfaEnabled, // Use mfaEnabled as mfaVerified since backend doesn't have mfaVerified
      mfaMethods
    };
  },

  // Request SMS verification code for MFA login
  async requestSMSLoginCode(userId: string, token: string): Promise<void> {
    await api.post('/auth/mfa/request-login-code', { 
      userId,
      type: 'sms',
      token
    });
  },

  // Request email verification code for MFA login
  async requestEmailLoginCode(userId: string, token: string): Promise<void> {
    await api.post('/auth/mfa/request-login-code', { 
      userId,
      type: 'email',
      token
    });
  },

  // SSO methods
  async getSSOStatus(): Promise<SSOStatusResponse> {
    const response = await api.get<{ success: boolean; ssoEnabled: boolean; ssoProviders: { google: boolean; microsoft: boolean; github: boolean; ldap: boolean; saml: boolean } }>('/api/sso/status');
    return {
      success: response.data.success,
      ssoEnabled: response.data.ssoEnabled,
      ssoProviders: response.data.ssoProviders
    };
  },

  async enableSSO(provider: string): Promise<SSOStatusResponse> {
    const response = await api.post<{ success: boolean; ssoEnabled: boolean; ssoProviders: { google: boolean; microsoft: boolean; github: boolean; ldap: boolean; saml: boolean } }>('/api/sso/enable', { provider });
    return {
      success: response.data.success,
      ssoEnabled: response.data.ssoEnabled,
      ssoProviders: response.data.ssoProviders
    };
  },

  async disableSSO(provider: string): Promise<SSOStatusResponse> {
    const response = await api.post<{ success: boolean; ssoEnabled: boolean; ssoProviders: { google: boolean; microsoft: boolean; github: boolean; ldap: boolean; saml: boolean } }>('/api/sso/disable', { provider });
    return {
      success: response.data.success,
      ssoEnabled: response.data.ssoEnabled,
      ssoProviders: response.data.ssoProviders
    };
  },

  async getSSOUrl(provider: string): Promise<SSOUrlResponse> {
    const response = await api.get<{ success: boolean; url: string }>(`/api/sso/url/${provider}`);
    return {
      success: response.data.success,
      url: response.data.url
    };
  },

  async ssoCallback(data: SSOCallbackData): Promise<AuthResponse> {
    const response = await api.post<{ success: boolean; message: string; token: string; user: User }>(`/api/sso/callback/${data.provider}`, {
      code: data.code,
      state: data.state
    });
    // Convert backend response format to frontend AuthResponse format
    return {
      success: response.data.success,
      message: response.data.message,
      token: response.data.token,
      user: response.data.user
    };
  },
};