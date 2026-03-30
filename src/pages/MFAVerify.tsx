import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  Security,
  CheckCircle,
  Refresh,
  Sms,
  MarkEmailRead,
  Smartphone,
  Keyboard,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';

const MFAVerify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [mfaMethods, setMfaMethods] = useState({
    totpEnabled: false,
    smsEnabled: false,
    emailEnabled: false,
  });
  const [error, setError] = useState('');
  const { requestSMSLoginCode, requestEmailLoginCode, verifyMFALogin } = useAuth();

  // 从URL参数获取用户ID和令牌
  const queryParams = new URLSearchParams(location.search);
  const userId = queryParams.get('userId');
  const token = queryParams.get('token');

  // 获取用户MFA方法
  const fetchMfaMethods = useCallback(async () => {
    if (!userId || !token) {
      setError('缺少必要的参数，请重新登录');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/auth/mfa/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('获取MFA状态失败');
      }
      
      const data = await response.json();
      const mfaData = data.data || {};
      setMfaMethods({
        totpEnabled: mfaData.totp?.enabled || false,
        smsEnabled: mfaData.sms?.enabled || false,
        emailEnabled: mfaData.email?.enabled || false,
      });
      
      // 设置默认标签页
      if (mfaData.totp?.enabled) {
        setActiveTab(0);
      } else if (mfaData.sms?.enabled) {
        setActiveTab(1);
      } else if (mfaData.email?.enabled) {
        setActiveTab(2);
      } else {
        setError('未启用任何MFA验证方式，请联系管理员');
      }
    } catch (error) {
      setError('获取MFA状态失败，请重试');
      console.error('获取MFA状态失败:', error);
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  // 验证TOTP
  const verifyTotp = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('请输入6位验证码');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const result = await verifyMFALogin({
        userId: userId || '',
        method: 'totp',
        code: verificationCode
      });
      
      if (result.success) {
        toast.success('MFA验证成功');
        navigate('/dashboard');
      } else {
        setError(result.message || '验证失败，请重试');
      }
    } catch (err) {
      setError('验证失败，请重试');
      console.error('TOTP验证失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 验证短信验证码
  const verifySms = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('请输入6位验证码');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const result = await verifyMFALogin({
        userId: userId || '',
        method: 'sms',
        code: verificationCode
      });
      
      if (result.success) {
        toast.success('短信验证成功');
        navigate('/dashboard');
      } else {
        setError(result.message || '验证失败，请重试');
      }
    } catch (err) {
      setError('验证失败，请重试');
      console.error('短信验证失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 验证邮箱验证码
  const verifyEmail = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('请输入6位验证码');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const result = await verifyMFALogin({
        userId: userId || '',
        method: 'email',
        code: verificationCode
      });
      
      if (result.success) {
        toast.success('邮箱验证成功');
        navigate('/dashboard');
      } else {
        setError(result.message || '验证失败，请重试');
      }
    } catch (err) {
      setError('验证失败，请重试');
      console.error('邮箱验证失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 请求短信验证码
  const requestSmsCode = async () => {
    if (!userId || !token) {
      setError('缺少必要的参数，请重新登录');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      await requestSMSLoginCode(userId || '', token || '');
      toast.success('短信验证码已发送');
    } catch (err: any) {
      setError(err.response?.data?.error || '发送短信验证码失败，请重试');
      console.error('发送短信验证码失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 请求邮箱验证码
  const requestEmailCode = async () => {
    if (!userId || !token) {
      setError('缺少必要的参数，请重新登录');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      await requestEmailLoginCode(userId || '', token || '');
      toast.success('邮箱验证码已发送');
    } catch (err: any) {
      setError(err.response?.data?.error || '发送邮箱验证码失败，请重试');
      console.error('发送邮箱验证码失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 处理表单提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 检查所选MFA方法是否启用
    if (activeTab === 0 && !mfaMethods.totpEnabled) {
      setError('认证器应用未启用，请选择其他验证方式');
      return;
    }
    
    if (activeTab === 1 && !mfaMethods.smsEnabled) {
      setError('短信验证未启用，请选择其他验证方式');
      return;
    }
    
    if (activeTab === 2 && !mfaMethods.emailEnabled) {
      setError('邮箱验证未启用，请选择其他验证方式');
      return;
    }
    
    // 根据当前标签页调用相应的验证方法
    switch (activeTab) {
      case 0:
        await verifyTotp();
        break;
      case 1:
        await verifySms();
        break;
      case 2:
        await verifyEmail();
        break;
      default:
        setError('无效的验证方式');
    }
  };

  // 处理标签页切换
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    // 检查用户是否可以访问所选标签页
    if (newValue === 0 && !mfaMethods.totpEnabled) {
      setError('认证器应用未启用，请选择其他验证方式');
      return;
    }
    if (newValue === 1 && !mfaMethods.smsEnabled) {
      setError('短信验证未启用，请选择其他验证方式');
      return;
    }
    if (newValue === 2 && !mfaMethods.emailEnabled) {
      setError('邮箱验证未启用，请选择其他验证方式');
      return;
    }
    
    setActiveTab(newValue);
    setError('');
    setVerificationCode('');
  };

  // 初始化
  useEffect(() => {
    // 检查URL参数中是否有用户ID和令牌
    if (!token || !userId) {
      setError('缺少必要的认证信息，请重新登录');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      return;
    }
    
    // 获取用户MFA方法
    fetchMfaMethods();
  }, [token, userId, navigate, fetchMfaMethods]);

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', mt: 8, p: 2 }}>
      <Card elevation={3}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Security sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" component="h1" gutterBottom>
              多因素认证
            </Typography>
            <Typography variant="body1" color="text.secondary">
              请使用您设置的多因素认证方法完成验证
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Tabs value={activeTab} onChange={handleTabChange} aria-label="MFA验证标签页" centered>
            {mfaMethods.totpEnabled && (
              <Tab label="认证器应用" icon={<Smartphone />} />
            )}
            {mfaMethods.smsEnabled && (
              <Tab label="短信验证" icon={<Sms />} />
            )}
            {mfaMethods.emailEnabled && (
              <Tab label="邮箱验证" icon={<MarkEmailRead />} />
            )}
          </Tabs>

          <Box sx={{ mt: 3 }}>
            <form onSubmit={handleSubmit}>
              {activeTab === 0 && (
                <Box>
                  {mfaMethods.totpEnabled ? (
                    <>
                      <Typography paragraph>
                        请打开您的认证器应用（如Google Authenticator、Authy等），输入显示的6位验证码。
                      </Typography>
                      <TextField
                        fullWidth
                        label="验证码"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        placeholder="请输入6位验证码"
                        inputProps={{ maxLength: 6 }}
                        sx={{ mb: 3 }}
                      />
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={loading || verificationCode.length !== 6}
                        startIcon={loading ? <CircularProgress size={20} /> : <CheckCircle />}
                      >
                        {loading ? '验证中...' : '验证'}
                      </Button>
                    </>
                  ) : (
                    <Alert severity="warning" sx={{ mb: 3 }}>
                      认证器应用未启用，请选择其他验证方式
                    </Alert>
                  )}
                </Box>
              )}

              {activeTab === 1 && (
                <Box>
                  {mfaMethods.smsEnabled ? (
                    <>
                      <Typography paragraph>
                        我们已向您的手机发送了验证码，请输入收到的6位验证码。
                      </Typography>
                      <TextField
                        fullWidth
                        label="验证码"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        placeholder="请输入6位验证码"
                        inputProps={{ maxLength: 6 }}
                        sx={{ mb: 3 }}
                      />
                      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                        <Button
                          type="submit"
                          fullWidth
                          variant="contained"
                          size="large"
                          disabled={loading || verificationCode.length !== 6}
                          startIcon={loading ? <CircularProgress size={20} /> : <CheckCircle />}
                        >
                          {loading ? '验证中...' : '验证'}
                        </Button>
                        <Button
                          fullWidth
                          variant="outlined"
                          size="large"
                          onClick={requestSmsCode}
                          disabled={loading}
                          startIcon={loading ? <CircularProgress size={20} /> : <Refresh />}
                        >
                          重新发送
                        </Button>
                      </Box>
                    </>
                  ) : (
                    <Alert severity="warning" sx={{ mb: 3 }}>
                      短信验证未启用，请选择其他验证方式
                    </Alert>
                  )}
                </Box>
              )}

              {activeTab === 2 && (
                <Box>
                  {mfaMethods.emailEnabled ? (
                    <>
                      <Typography paragraph>
                        我们已向您的邮箱发送了验证码，请输入收到的6位验证码。
                      </Typography>
                      <TextField
                        fullWidth
                        label="验证码"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        placeholder="请输入6位验证码"
                        inputProps={{ maxLength: 6 }}
                        sx={{ mb: 3 }}
                      />
                      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                        <Button
                          type="submit"
                          fullWidth
                          variant="contained"
                          size="large"
                          disabled={loading || verificationCode.length !== 6}
                          startIcon={loading ? <CircularProgress size={20} /> : <CheckCircle />}
                        >
                          {loading ? '验证中...' : '验证'}
                        </Button>
                        <Button
                          fullWidth
                          variant="outlined"
                          size="large"
                          onClick={requestEmailCode}
                          disabled={loading}
                          startIcon={loading ? <CircularProgress size={20} /> : <Refresh />}
                        >
                          重新发送
                        </Button>
                      </Box>
                    </>
                  ) : (
                    <Alert severity="warning" sx={{ mb: 3 }}>
                      邮箱验证未启用，请选择其他验证方式
                    </Alert>
                  )}
                </Box>
              )}
            </form>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              无法使用任何验证方法？
            </Typography>
            <Button
              variant="text"
              color="primary"
              onClick={() => navigate('/login')}
              sx={{ mt: 1 }}
            >
              返回登录页面
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default MFAVerify;