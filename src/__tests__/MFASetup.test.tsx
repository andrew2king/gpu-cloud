import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import MFASetup from '../pages/MFASetup';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock react-toastify
jest.mock('react-toastify', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

const MockMFASetup = () => {
  return (
    <BrowserRouter>
      <MFASetup />
    </BrowserRouter>
  );
};

describe('MFASetup Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders MFASetup component', () => {
    render(<MockMFASetup />);
    expect(screen.getByText('多因素认证设置')).toBeInTheDocument();
  });

  test('displays error when token is missing', async () => {
    // Mock localStorage without token
    localStorageMock.getItem.mockReturnValue(null);

    render(<MockMFASetup />);
    
    await waitFor(() => {
      expect(screen.getByText('请先登录')).toBeInTheDocument();
    });
  });

  test('fetches MFA status on mount', async () => {
    // Mock localStorage with token
    localStorageMock.getItem.mockReturnValue('abc123');

    // Mock successful API response
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: true,
          smsEnabled: false,
          emailEnabled: true,
        },
      },
    });

    render(<MockMFASetup />);
    
    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:8000/api/mfa/status',
        {
          headers: {
            Authorization: 'Bearer abc123',
          },
        }
      );
    });
  });

  test('shows MFA status correctly', async () => {
    // Mock localStorage with token
    localStorageMock.getItem.mockReturnValue('abc123');

    // Mock successful API response
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: true,
          smsEnabled: false,
          emailEnabled: true,
        },
      },
    });

    render(<MockMFASetup />);
    
    await waitFor(() => {
      expect(screen.getByText('认证器应用 已启用')).toBeInTheDocument();
      expect(screen.getByText('短信验证 未启用')).toBeInTheDocument();
      expect(screen.getByText('邮箱验证 已启用')).toBeInTheDocument();
    });
  });

  test('switches tabs correctly', async () => {
    // Mock localStorage with token
    localStorageMock.getItem.mockReturnValue('abc123');

    // Mock successful API response
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: true,
          smsEnabled: false,
          emailEnabled: true,
        },
      },
    });

    render(<MockMFASetup />);
    
    await waitFor(() => {
      expect(screen.getByText('认证器应用 已启用')).toBeInTheDocument();
    });

    // Switch to SMS tab
    const smsTab = screen.getByText('短信验证');
    fireEvent.click(smsTab);
    
    await waitFor(() => {
      expect(screen.getByText('短信验证未启用')).toBeInTheDocument();
    });
  });

  test('sets up TOTP correctly', async () => {
    // Mock localStorage with token
    localStorageMock.getItem.mockReturnValue('abc123');

    // Mock successful API responses
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: false,
          smsEnabled: false,
          emailEnabled: false,
        },
      },
    });

    mockedAxios.post.mockResolvedValueOnce({
      data: {
        data: {
          secret: 'test-secret',
          qrCodeUrl: 'test-qr-url',
          backupCodes: ['code1', 'code2'],
        },
      },
    });

    render(<MockMFASetup />);
    
    await waitFor(() => {
      expect(screen.getByText('认证器应用 未启用')).toBeInTheDocument();
    });

    // Click setup button
    const setupButton = screen.getByText('设置认证器应用');
    fireEvent.click(setupButton);
    
    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:8000/api/mfa/setup/totp',
        {},
        {
          headers: {
            Authorization: 'Bearer abc123',
          },
        }
      );
    });
  });

  test('disables MFA method correctly', async () => {
    // Mock localStorage with token
    localStorageMock.getItem.mockReturnValue('abc123');

    // Mock successful API responses
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: true,
          smsEnabled: false,
          emailEnabled: false,
        },
      },
    });

    mockedAxios.post.mockResolvedValueOnce({});

    render(<MockMFASetup />);
    
    await waitFor(() => {
      expect(screen.getByText('认证器应用 已启用')).toBeInTheDocument();
    });

    // Click disable button
    const disableButton = screen.getByText('禁用认证器应用');
    fireEvent.click(disableButton);
    
    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:8000/api/mfa/disable/totp',
        {},
        {
          headers: {
            Authorization: 'Bearer abc123',
          },
        }
      );
    });
  });
});