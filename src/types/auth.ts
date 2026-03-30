export interface Role {
  id: string;
  name: string;
  description?: string;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  name?: string;
  phone?: string;
  address?: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  roles: Role[];
  permissions: Permission[];
  isActive: boolean;
  isVerified: boolean;
  preferences?: {
    darkMode: boolean;
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      push: boolean;
      billing: boolean;
      security: boolean;
    };
  };
  mfaEnabled?: boolean;
  mfaVerified?: boolean;
  mfaMethods?: {
    totp: boolean;
    sms: boolean;
    email: boolean;
  };
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName?: string;
  lastName?: string;
  company?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
  mfaRequired?: boolean;
  userId?: string;
  tempToken?: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetData {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface MFASetupData {
  method: 'totp' | 'sms' | 'email';
  phoneNumber?: string;
  emailAddress?: string;
}

export interface MFAVerificationData {
  method: 'totp' | 'sms' | 'email' | 'backup';
  code: string;
  userId?: string;
}

export interface MFAResponse {
  success: boolean;
  message: string;
  secret?: string;
  qrCodeUrl?: string;
  backupCodes?: string[];
}

export interface MFAStatusResponse {
  success: boolean;
  mfaEnabled: boolean;
  mfaVerified: boolean;
  mfaMethods: {
    totp: boolean;
    sms: boolean;
    email: boolean;
  };
}

export interface SSOStatusResponse {
  success: boolean;
  ssoEnabled: boolean;
  ssoProviders: {
    google: boolean;
    microsoft: boolean;
    github: boolean;
    ldap: boolean;
    saml: boolean;
  };
}

export interface SSOUrlResponse {
  success: boolean;
  url: string;
}

export interface SSOCallbackData {
  provider: string;
  code: string;
  state: string;
}