import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Tabs,
  Tab,
  IconButton,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Security,
  Phone,
  Email,
  QrCode,
  CheckCircle,
  Visibility,
  VisibilityOff,
  CopyAll,
  Refresh,
  Sms,
  MarkEmailRead,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import axios from 'axios';

const MFASetup = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [mfaStatus, setMfaStatus] = useState({
    totpEnabled: false,
    smsEnabled: false,
    emailEnabled: false,
  });
  const [totpData, setTotpData] = useState({
    secret: '',
    qrCodeUrl: '',
    backupCodes: [],
  });
  const [verificationCode, setVerificationCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(0);
  const [showSecret, setShowSecret] = useState(false);
  const [backupCodesDialog, setBackupCodesDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  // 获取用户MFA状态
  const fetchMfaStatus = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa/status`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setMfaStatus(response.data.data);
    } catch (error) {
      toast.error('获取MFA状态失败');
      console.error('获取MFA状态失败:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // 设置TOTP
  const setupTotp = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa/setup`, {
        type: 'totp'
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setTotpData(response.data.data);
      setStep(1);
    } catch (error) {
      toast.error('设置TOTP失败');
      console.error('设置TOTP失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 验证TOTP
  const verifyTotp = async () => {
    try {
      setLoading(true);
      await axios.post(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa/verify`, {
          type: 'totp',
          token: verificationCode
        }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success('TOTP验证成功');
      setStep(2);
      setBackupCodesDialog(true);
      fetchMfaStatus();
    } catch (error) {
      toast.error('TOTP验证失败');
      console.error('TOTP验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 设置短信验证
  const setupSms = async () => {
    try {
      setLoading(true);
      await axios.post(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa/setup`, {
          type: 'sms',
          phoneNumber
        }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success('短信验证码已发送');
      setStep(1);
    } catch (error) {
      toast.error('设置短信验证失败');
      console.error('设置短信验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 验证短信验证码
  const verifySms = async () => {
    try {
      setLoading(true);
      await axios.post(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa/verify`, {
          type: 'sms',
          token: verificationCode
        }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success('短信验证成功');
      setStep(2);
      fetchMfaStatus();
    } catch (error) {
      toast.error('短信验证失败');
      console.error('短信验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 设置邮箱验证
  const setupEmail = async () => {
    try {
      setLoading(true);
      await axios.post(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa/setup`, {
          type: 'email'
        }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success('邮箱验证码已发送');
      setStep(1);
    } catch (error) {
      toast.error('设置邮箱验证失败');
      console.error('设置邮箱验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 验证邮箱验证码
  const verifyEmail = async () => {
    try {
      setLoading(true);
      await axios.post(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa/verify`, {
          type: 'email',
          token: verificationCode
        }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success('邮箱验证成功');
      setStep(2);
      fetchMfaStatus();
    } catch (error) {
      toast.error('邮箱验证失败');
      console.error('邮箱验证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 禁用MFA
  const disableMfa = async (type: 'totp' | 'sms' | 'email') => {
    try {
      setLoading(true);
      await axios.delete(`${process.env.REACT_APP_API_URL || '/api'}/auth/mfa`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success(`${type.toUpperCase()}已禁用`);
      fetchMfaStatus();
    } catch (error) {
      toast.error(`禁用${type.toUpperCase()}失败`);
      console.error(`禁用${type.toUpperCase()}失败:`, error);
    } finally {
      setLoading(false);
    }
  };

  // 复制密钥
  const copySecret = () => {
    navigator.clipboard.writeText(totpData.secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 重新发送验证码
  const resendCode = async () => {
    if (activeTab === 1) {
      await setupSms();
    } else if (activeTab === 2) {
      await setupEmail();
    }
  };

  // 完成设置
  const completeSetup = () => {
    setBackupCodesDialog(false);
    setStep(0);
    setVerificationCode('');
  };

  // 初始化
  useEffect(() => {
    // 检查用户是否已登录
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('请先登录');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      return;
    }

    fetchMfaStatus();
  }, [fetchMfaStatus, navigate]);

  // 处理标签页变化
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    setStep(0);
    setVerificationCode('');
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4, p: 2 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <Security sx={{ mr: 2 }} />
        多因素认证设置
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="body1" paragraph>
            多因素认证（MFA）为您的账户提供额外的安全保护。启用后，登录时除了需要密码外，还需要提供额外的验证信息。
          </Typography>
          
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Alert 
                severity={mfaStatus.totpEnabled ? "success" : "info"}
                icon={mfaStatus.totpEnabled ? <CheckCircle /> : <QrCode />}
              >
                <Typography variant="subtitle2">
                  认证器应用 {mfaStatus.totpEnabled ? '已启用' : '未启用'}
                </Typography>
              </Alert>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Alert 
                severity={mfaStatus.smsEnabled ? "success" : "info"}
                icon={mfaStatus.smsEnabled ? <CheckCircle /> : <Phone />}
              >
                <Typography variant="subtitle2">
                  短信验证 {mfaStatus.smsEnabled ? '已启用' : '未启用'}
                </Typography>
              </Alert>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Alert 
                severity={mfaStatus.emailEnabled ? "success" : "info"}
                icon={mfaStatus.emailEnabled ? <CheckCircle /> : <Email />}
              >
                <Typography variant="subtitle2">
                  邮箱验证 {mfaStatus.emailEnabled ? '已启用' : '未启用'}
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="MFA设置标签页">
            <Tab label="认证器应用" icon={<QrCode />} />
            <Tab label="短信验证" icon={<Sms />} />
            <Tab label="邮箱验证" icon={<MarkEmailRead />} />
          </Tabs>

          <Box sx={{ mt: 2 }}>
            {activeTab === 0 && (
              <Box>
                {mfaStatus.totpEnabled ? (
                  <Box>
                    <Alert severity="success" sx={{ mb: 2 }}>
                      认证器应用已启用
                    </Alert>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={() => disableMfa('totp')}
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={24} /> : '禁用认证器应用'}
                    </Button>
                  </Box>
                ) : (
                  <Stepper activeStep={step} orientation="vertical">
                    <Step>
                      <StepLabel>设置认证器应用</StepLabel>
                      <StepContent>
                        <Typography paragraph>
                          请使用Google Authenticator、Authy或其他支持TOTP的应用扫描下方二维码，或手动输入密钥。
                        </Typography>
                        
                        {step === 0 && (
                          <Button
                            variant="contained"
                            onClick={setupTotp}
                            disabled={loading}
                            startIcon={loading ? <CircularProgress size={20} /> : <QrCode />}
                          >
                            生成二维码
                          </Button>
                        )}
                        
                        {step === 1 && (
                          <Box>
                            <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                              <img src={totpData.qrCodeUrl} alt="TOTP QR Code" />
                            </Box>
                            
                            <TextField
                              fullWidth
                              label="密钥"
                              value={totpData.secret}
                              InputProps={{
                                readOnly: true,
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton onClick={() => setShowSecret(!showSecret)}>
                                      {showSecret ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                    <IconButton onClick={copySecret}>
                                      <CopyAll />
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                              type={showSecret ? 'text' : 'password'}
                              sx={{ mb: 2 }}
                            />
                            
                            {copied && (
                              <Alert severity="success" sx={{ mb: 2 }}>
                                密钥已复制到剪贴板
                              </Alert>
                            )}
                            
                            <TextField
                              fullWidth
                              label="验证码"
                              value={verificationCode}
                              onChange={(e) => setVerificationCode(e.target.value)}
                              placeholder="请输入应用中的6位验证码"
                              sx={{ mb: 2 }}
                            />
                            
                            <Box sx={{ display: 'flex', gap: 2 }}>
                              <Button
                                variant="contained"
                                onClick={verifyTotp}
                                disabled={loading || verificationCode.length !== 6}
                              >
                                {loading ? <CircularProgress size={24} /> : '验证并启用'}
                              </Button>
                              <Button onClick={() => setStep(0)}>
                                返回
                              </Button>
                            </Box>
                          </Box>
                        )}
                        
                        {step === 2 && (
                          <Box>
                            <Alert severity="success" sx={{ mb: 2 }}>
                              认证器应用已成功启用！
                            </Alert>
                            <Button
                              variant="contained"
                              onClick={completeSetup}
                            >
                              完成
                            </Button>
                          </Box>
                        )}
                      </StepContent>
                    </Step>
                  </Stepper>
                )}
              </Box>
            )}

            {activeTab === 1 && (
              <Box>
                {mfaStatus.smsEnabled ? (
                  <Box>
                    <Alert severity="success" sx={{ mb: 2 }}>
                      短信验证已启用
                    </Alert>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={() => disableMfa('sms')}
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={24} /> : '禁用短信验证'}
                    </Button>
                  </Box>
                ) : (
                  <Stepper activeStep={step} orientation="vertical">
                    <Step>
                      <StepLabel>设置手机号码</StepLabel>
                      <StepContent>
                        <Typography paragraph>
                          请输入您的手机号码，我们将发送验证码到该号码。
                        </Typography>
                        
                        {step === 0 && (
                          <Box>
                            <TextField
                              fullWidth
                              label="手机号码"
                              value={phoneNumber}
                              onChange={(e) => setPhoneNumber(e.target.value)}
                              placeholder="请输入手机号码"
                              sx={{ mb: 2 }}
                            />
                            <Button
                              variant="contained"
                              onClick={setupSms}
                              disabled={loading || !phoneNumber}
                              startIcon={loading ? <CircularProgress size={20} /> : <Phone />}
                            >
                              发送验证码
                            </Button>
                          </Box>
                        )}
                        
                        {step === 1 && (
                          <Box>
                            <TextField
                              fullWidth
                              label="验证码"
                              value={verificationCode}
                              onChange={(e) => setVerificationCode(e.target.value)}
                              placeholder="请输入收到的6位验证码"
                              sx={{ mb: 2 }}
                            />
                            
                            <Box sx={{ display: 'flex', gap: 2 }}>
                              <Button
                                variant="contained"
                                onClick={verifySms}
                                disabled={loading || verificationCode.length !== 6}
                              >
                                {loading ? <CircularProgress size={24} /> : '验证并启用'}
                              </Button>
                              <Button
                                onClick={resendCode}
                                startIcon={<Refresh />}
                                disabled={loading}
                              >
                                重新发送
                              </Button>
                              <Button onClick={() => setStep(0)}>
                                返回
                              </Button>
                            </Box>
                          </Box>
                        )}
                        
                        {step === 2 && (
                          <Box>
                            <Alert severity="success" sx={{ mb: 2 }}>
                              短信验证已成功启用！
                            </Alert>
                            <Button
                              variant="contained"
                              onClick={() => {
                                setStep(0);
                                setVerificationCode('');
                              }}
                            >
                              完成
                            </Button>
                          </Box>
                        )}
                      </StepContent>
                    </Step>
                  </Stepper>
                )}
              </Box>
            )}

            {activeTab === 2 && (
              <Box>
                {mfaStatus.emailEnabled ? (
                  <Box>
                    <Alert severity="success" sx={{ mb: 2 }}>
                      邮箱验证已启用
                    </Alert>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={() => disableMfa('email')}
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={24} /> : '禁用邮箱验证'}
                    </Button>
                  </Box>
                ) : (
                  <Stepper activeStep={step} orientation="vertical">
                    <Step>
                      <StepLabel>发送邮箱验证码</StepLabel>
                      <StepContent>
                        <Typography paragraph>
                          我们将向您的注册邮箱发送验证码。
                        </Typography>
                        
                        {step === 0 && (
                          <Button
                            variant="contained"
                            onClick={setupEmail}
                            disabled={loading}
                            startIcon={loading ? <CircularProgress size={20} /> : <Email />}
                          >
                            发送验证码
                          </Button>
                        )}
                        
                        {step === 1 && (
                          <Box>
                            <TextField
                              fullWidth
                              label="验证码"
                              value={verificationCode}
                              onChange={(e) => setVerificationCode(e.target.value)}
                              placeholder="请输入收到的6位验证码"
                              sx={{ mb: 2 }}
                            />
                            
                            <Box sx={{ display: 'flex', gap: 2 }}>
                              <Button
                                variant="contained"
                                onClick={verifyEmail}
                                disabled={loading || verificationCode.length !== 6}
                              >
                                {loading ? <CircularProgress size={24} /> : '验证并启用'}
                              </Button>
                              <Button
                                onClick={resendCode}
                                startIcon={<Refresh />}
                                disabled={loading}
                              >
                                重新发送
                              </Button>
                              <Button onClick={() => setStep(0)}>
                                返回
                              </Button>
                            </Box>
                          </Box>
                        )}
                        
                        {step === 2 && (
                          <Box>
                            <Alert severity="success" sx={{ mb: 2 }}>
                              邮箱验证已成功启用！
                            </Alert>
                            <Button
                              variant="contained"
                              onClick={() => {
                                setStep(0);
                                setVerificationCode('');
                              }}
                            >
                              完成
                            </Button>
                          </Box>
                        )}
                      </StepContent>
                    </Step>
                  </Stepper>
                )}
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>

      <Dialog open={backupCodesDialog} onClose={() => setBackupCodesDialog(false)}>
        <DialogTitle>备份验证码</DialogTitle>
        <DialogContent>
          <Typography paragraph>
            请妥善保存以下备份验证码，当您无法使用认证器应用时，可以使用这些验证码登录。
          </Typography>
          <Typography paragraph color="error">
            每个验证码只能使用一次，请勿与他人分享。
          </Typography>
          <Paper variant="outlined" sx={{ p: 2, maxHeight: 300, overflow: 'auto' }}>
            <List>
              {totpData.backupCodes.map((code, index) => (
                <ListItem key={index}>
                  <ListItemText primary={code} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBackupCodesDialog(false)}>
            我已保存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MFASetup;