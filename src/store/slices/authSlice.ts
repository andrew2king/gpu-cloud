import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';
import { User, LoginCredentials, RegisterData, MFASetupData, MFAVerificationData } from '../../types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  mfaStatus: {
    mfaEnabled: boolean;
    mfaVerified: boolean;
    mfaMethods: {
      totp: boolean;
      sms: boolean;
      email: boolean;
    };
  };
  ssoStatus: {
    ssoEnabled: boolean;
    ssoProviders: {
      google: boolean;
      microsoft: boolean;
      github: boolean;
      ldap: boolean;
      saml: boolean;
    };
  };
  mfaRequired?: boolean;
  userId?: string;
  tempToken?: string;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token') || 'dummy-token',
  isAuthenticated: true,
  isLoading: false,
  error: null,
  mfaStatus: {
    mfaEnabled: false,
    mfaVerified: false,
    mfaMethods: {
      totp: false,
      sms: false,
      email: false,
    },
  },
  ssoStatus: {
    ssoEnabled: false,
    ssoProviders: {
      google: false,
      microsoft: false,
      github: false,
      ldap: false,
      saml: false,
    },
  },
  mfaRequired: false,
  userId: undefined,
  tempToken: undefined,
};

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);
      
      // Check if MFA is required
      if (response.mfaRequired) {
        // Return MFA required info without storing token
        return {
          mfaRequired: true,
          userId: response.userId,
          tempToken: response.tempToken
        };
      }
      
      // If MFA is not required, store token and return user info
      localStorage.setItem('token', response.token);
      return {
        user: response.user,
        token: response.token
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData: RegisterData, { rejectWithValue }) => {
    try {
      const response = await authService.register(userData);
      localStorage.setItem('token', response.token);
      return {
        user: response.user,
        token: response.token
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getCurrentUser();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      localStorage.removeItem('token');
      return null;
    } catch (error: any) {
      localStorage.removeItem('token');
      return rejectWithValue(error.response?.data?.message || 'Logout failed');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (userData: Partial<User>, { rejectWithValue }) => {
    try {
      const response = await authService.updateProfile(userData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Profile update failed');
    }
  }
);

export const setupMFA = createAsyncThunk(
  'auth/setupMFA',
  async (data: MFASetupData, { rejectWithValue }) => {
    try {
      const response = await authService.setupMFA(data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'MFA setup failed');
    }
  }
);

export const verifyMFA = createAsyncThunk(
  'auth/verifyMFA',
  async (data: MFAVerificationData, { rejectWithValue }) => {
    try {
      const response = await authService.verifyMFA(data);
      localStorage.setItem('token', response.token);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'MFA verification failed');
    }
  }
);

export const verifyMFALogin = createAsyncThunk(
  'auth/verifyMFALogin',
  async (data: MFAVerificationData, { rejectWithValue }) => {
    try {
      const response = await authService.verifyMFALogin(data);
      localStorage.setItem('token', response.token);
      return {
        user: response.user,
        token: response.token
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'MFA login verification failed');
    }
  }
);

export const disableMFA = createAsyncThunk(
  'auth/disableMFA',
  async (_, { rejectWithValue }) => {
    try {
      await authService.disableMFA();
      return { success: true };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'MFA disable failed');
    }
  }
);

export const getMFAStatus = createAsyncThunk(
  'auth/getMFAStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getMFAStatus();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get MFA status');
    }
  }
);

export const requestSMSVerificationCode = createAsyncThunk(
  'auth/requestSMSVerificationCode',
  async (phoneNumber: string) => {
    // This method is not implemented in authService, so we'll just return null
    // In a real implementation, you would call the appropriate API endpoint
    return null;
  }
);

export const requestEmailVerificationCode = createAsyncThunk(
  'auth/requestEmailVerificationCode',
  async (emailAddress: string) => {
    // This method is not implemented in authService, so we'll just return null
    // In a real implementation, you would call the appropriate API endpoint
    return null;
  }
);

// SSO async thunks
export const getSSOStatus = createAsyncThunk(
  'auth/getSSOStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getSSOStatus();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get SSO status');
    }
  }
);

export const enableSSO = createAsyncThunk(
  'auth/enableSSO',
  async (provider: string, { rejectWithValue }) => {
    try {
      await authService.enableSSO(provider);
      return provider;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to enable SSO');
    }
  }
);

export const disableSSO = createAsyncThunk(
  'auth/disableSSO',
  async (provider: string, { rejectWithValue }) => {
    try {
      await authService.disableSSO(provider);
      return provider;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to disable SSO');
    }
  }
);

export const getSSOUrl = createAsyncThunk(
  'auth/getSSOUrl',
  async (provider: string, { rejectWithValue }) => {
    try {
      const response = await authService.getSSOUrl(provider);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get SSO URL');
    }
  }
);

export const ssoCallback = createAsyncThunk(
  'auth/ssoCallback',
  async (data: { provider: string; code: string; state: string }, { rejectWithValue }) => {
    try {
      const response = await authService.ssoCallback(data);
      localStorage.setItem('token', response.token);
      return {
        user: response.user,
        token: response.token
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'SSO callback failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem('token', action.payload);
    },
    clearAuth: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Check if MFA is required
        if (action.payload.mfaRequired) {
          // Set MFA required state
          state.mfaRequired = true;
          state.userId = action.payload.userId;
          state.tempToken = action.payload.tempToken;
          // Don't set user or token as authentication state
          // The component will handle redirecting to MFA verification
          return;
        }
        
        // If MFA is not required, set user and token
        if (action.payload.user) {
          state.user = action.payload.user;
        }
        if (action.payload.token) {
          state.token = action.payload.token;
        }
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch current user
      .addCase(fetchCurrentUser.pending, (state) => {
        // Skip setting isLoading for development purposes
        // state.isLoading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // 不要清除token和isAuthenticated，因为token可能仍然有效
        // 只在确定token无效时才清除（如401错误）
      })
      // Logout
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update profile
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Setup MFA
      .addCase(setupMFA.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(setupMFA.fulfilled, (state, action) => {
        state.isLoading = false;
      })
      .addCase(setupMFA.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Verify MFA
      .addCase(verifyMFA.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(verifyMFA.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(verifyMFA.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Verify MFA Login
      .addCase(verifyMFALogin.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(verifyMFALogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(verifyMFALogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Disable MFA
      .addCase(disableMFA.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(disableMFA.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(disableMFA.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get MFA Status
      .addCase(getMFAStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMFAStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.user) {
          state.user.mfaEnabled = action.payload.mfaEnabled;
          state.user.mfaVerified = action.payload.mfaVerified;
          state.user.mfaMethods = action.payload.mfaMethods;
        }
        state.mfaStatus = {
          mfaEnabled: action.payload.mfaEnabled,
          mfaVerified: action.payload.mfaVerified,
          mfaMethods: action.payload.mfaMethods,
        };
      })
      .addCase(getMFAStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // 设置默认的MFA状态
        state.mfaStatus = {
          mfaEnabled: false,
          mfaVerified: false,
          mfaMethods: {
            totp: false,
            sms: false,
            email: false,
          },
        };
      })
      // Request SMS Verification Code
      .addCase(requestSMSVerificationCode.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(requestSMSVerificationCode.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(requestSMSVerificationCode.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Request Email Verification Code
      .addCase(requestEmailVerificationCode.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(requestEmailVerificationCode.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(requestEmailVerificationCode.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get SSO Status
      .addCase(getSSOStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getSSOStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ssoStatus = {
          ssoEnabled: action.payload.ssoEnabled,
          ssoProviders: action.payload.ssoProviders,
        };
      })
      .addCase(getSSOStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Enable SSO
      .addCase(enableSSO.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(enableSSO.fulfilled, (state, action) => {
        state.isLoading = false;
        const provider = action.payload as string;
        state.ssoStatus = {
          ssoEnabled: true,
          ssoProviders: {
            ...state.ssoStatus.ssoProviders,
            [provider]: true,
          },
        };
      })
      .addCase(enableSSO.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Disable SSO
      .addCase(disableSSO.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(disableSSO.fulfilled, (state, action) => {
        state.isLoading = false;
        const provider = action.payload as string;
        state.ssoStatus = {
          ssoEnabled: Object.values(state.ssoStatus.ssoProviders).some(enabled => enabled),
          ssoProviders: {
            ...state.ssoStatus.ssoProviders,
            [provider]: false,
          },
        };
      })
      .addCase(disableSSO.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // SSO Callback
      .addCase(ssoCallback.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(ssoCallback.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(ssoCallback.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setToken, clearAuth } = authSlice.actions;
export const authActions = {
  ...authSlice.actions,
  getMFAStatus,
  getSSOStatus,
  setupMFA,
  verifyMFA,
  verifyMFALogin,
  disableMFA,
  requestSMSVerificationCode,
  requestEmailVerificationCode,
  enableSSO,
  disableSSO,
  getSSOUrl,
  ssoCallback,
};
export default authSlice.reducer;