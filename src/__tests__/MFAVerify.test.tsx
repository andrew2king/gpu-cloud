import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import MFAVerify from '../pages/MFAVerify';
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

const MockMFAVerify = () => {
  return (
    <BrowserRouter>
      <MFAVerify />
    </BrowserRouter>
  );
};

describe('MFAVerify Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders MFAVerify component', () => {
    render(<MockMFAVerify />);
    expect(screen.getByText('多因素认证')).toBeInTheDocument();
  });

  test('displays error when userId or token is missing', async () => {
    // Mock URL parameters without userId and token
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { search: '' },
    });

    render(<MockMFAVerify />);
    
    await waitFor(() => {
      expect(screen.getByText('缺少必要的认证信息，请重新登录')).toBeInTheDocument();
    });
  });

  test('fetches MFA methods on mount', async () => {
    // Mock URL parameters
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { search: '?userId=123&token=abc123' },
    });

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

    render(<MockMFAVerify />);
    
    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:8000/api/mfa/methods/123',
        {
          headers: {
            Authorization: 'Bearer abc123',
          },
        }
      );
    });
  });

  test('validates TOTP code length', async () => {
    // Mock URL parameters
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { search: '?userId=123&token=abc123' },
    });

    // Mock successful API response
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: true,
          smsEnabled: false,
          emailEnabled: false,
        },
      },
    });

    render(<MockMFAVerify />);
    
    await waitFor(() => {
      expect(screen.getByText('认证器应用')).toBeInTheDocument();
    });

    // Try to submit with invalid code length
    const input = screen.getByPlaceholderText('请输入6位验证码');
    fireEvent.change(input, { target: { value: '123' } });
    
    const submitButton = screen.getByText('验证');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('请输入6位验证码')).toBeInTheDocument();
    });
  });

  test('validates backup code length', async () => {
    // Mock URL parameters
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { search: '?userId=123&token=abc123' },
    });

    // Mock successful API response
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: false,
          smsEnabled: false,
          emailEnabled: false,
        },
      },
    });

    render(<MockMFAVerify />);
    
    await waitFor(() => {
      expect(screen.getByText('备份码')).toBeInTheDocument();
    });

    // Switch to backup code tab
    const backupTab = screen.getByText('备份码');
    fireEvent.click(backupTab);

    // Try to submit with invalid code length
    const input = screen.getByPlaceholderText('请输入8位备份码');
    fireEvent.change(input, { target: { value: '123' } });
    
    const submitButton = screen.getByText('验证');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('请输入8位备份码')).toBeInTheDocument();
    });
  });

  test('prevents tab switching to disabled MFA methods', async () => {
    // Mock URL parameters
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { search: '?userId=123&token=abc123' },
    });

    // Mock successful API response
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        data: {
          totpEnabled: true,
          smsEnabled: false,
          emailEnabled: false,
        },
      },
    });

    render(<MockMFAVerify />);
    
    await waitFor(() => {
      expect(screen.getByText('认证器应用')).toBeInTheDocument();
    });

    // Try to switch to SMS tab (which is disabled)
    const smsTab = screen.getByText('短信验证');
    fireEvent.click(smsTab);
    
    await waitFor(() => {
      expect(screen.getByText('短信验证未启用，请选择其他验证方式')).toBeInTheDocument();
    });
  });
});