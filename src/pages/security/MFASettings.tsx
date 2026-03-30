import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Card,
  CardContent,
  Divider,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
} from '@mui/material';
import { 
  Lock as LockIcon,
  PhoneAndroid as PhoneIcon,
  Email as EmailIcon,
  QrCode as QrCodeIcon,
  Key as KeyIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { authActions } from '../../store/slices/authSlice';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`mfa-tabpanel-${index}`}
      aria-labelledby={`mfa-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const MFASettings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [mfaMethod, setMfaMethod] = useState<'totp' | 'sms' | 'email'>('totp');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [showSetupDialog, setShowSetupDialog] = useState(false);
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const dispatch = useAppDispatch();
  const { user, mfaStatus } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const loadMFAStatus = async () => {
      try {
        await dispatch(authActions.getMFAStatus()).unwrap();
      } catch (error) {
        console.error('Failed to load MFA status:', error);
        setError('无法加载MFA状态，请稍后再试');
      }
    };

    loadMFAStatus();
  }, [dispatch]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSetupMFA = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dispatch(
        authActions.setupMFA({ method: mfaMethod, phoneNumber, emailAddress })
      ).unwrap();
      
      if (response.success) {
        setQrCodeUrl(response.qrCodeUrl || '');
        setSecret(response.secret || '');
        setShowSetupDialog(false);
        setShowVerifyDialog(true);
      }
    } catch (err: any) {
      setError(err.message || '设置MFA失败');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMFA = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dispatch(
        authActions.verifyMFA({ method: mfaMethod, code: verificationCode, userId: user?.id })
      ).unwrap();
      
      if (response.success) {
        setBackupCodes(response.backupCodes || []);
        setShowVerifyDialog(false);
        setShowBackupCodes(true);
        setSuccess('MFA设置成功！');
        dispatch(authActions.getMFAStatus());
      }
    } catch (err: any) {
      setError(err.message || '验证MFA失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDisableMFA = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dispatch(authActions.disableMFA()).unwrap();
      
      if (response.success) {
        setShowDisableDialog(false);
        setSuccess('MFA已禁用');
        dispatch(authActions.getMFAStatus());
      }
    } catch (err: any) {
      setError(err.message || '禁用MFA失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSMSCode = async () => {
    setLoading(true);
    setError('');
    try {
      await dispatch(authActions.requestSMSVerificationCode(phoneNumber)).unwrap();
      setSuccess('短信验证码已发送');
    } catch (err: any) {
      setError(err.message || '发送短信验证码失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestEmailCode = async () => {
    setLoading(true);
    setError('');
    try {
      await dispatch(authActions.requestEmailVerificationCode(emailAddress)).unwrap();
      setSuccess('邮件验证码已发送');
    } catch (err: any) {
      setError(err.message || '发送邮件验证码失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <LockIcon sx={{ mr: 2, fontSize: 28 }} />
            <Typography variant="h4" component="h1">
              多因素认证设置
            </Typography>
            <Chip label="DEMO 模式" color="primary" size="small" sx={{ ml: 2 }} />
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="MFA settings tabs">
              <Tab label="概览" id="mfa-tab-0" aria-controls="mfa-tabpanel-0" />
              <Tab label="设置MFA" id="mfa-tab-1" aria-controls="mfa-tabpanel-1" />
              <Tab label="备份代码" id="mfa-tab-2" aria-controls="mfa-tabpanel-2" />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  当前MFA状态
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="body1" sx={{ mr: 2 }}>
                    MFA已启用:
                  </Typography>
                  <Switch
                    checked={mfaStatus.mfaEnabled || false}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setTabValue(1);
                      } else {
                        setShowDisableDialog(true);
                      }
                    }}
                    color="primary"
                  />
                </Box>

                {mfaStatus.mfaEnabled && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      已启用的MFA方法
                    </Typography>
                    <List>
                      {mfaStatus.mfaMethods?.totp && (
                        <ListItem>
                          <ListItemIcon>
                            <QrCodeIcon />
                          </ListItemIcon>
                          <ListItemText primary="身份验证器应用 (TOTP)" />
                        </ListItem>
                      )}
                      {mfaStatus.mfaMethods?.sms && (
                        <ListItem>
                          <ListItemIcon>
                            <PhoneIcon />
                          </ListItemIcon>
                          <ListItemText primary="短信验证" />
                        </ListItem>
                      )}
                      {mfaStatus.mfaMethods?.email && (
                        <ListItem>
                          <ListItemIcon>
                            <EmailIcon />
                          </ListItemIcon>
                          <ListItemText primary="邮件验证" />
                        </ListItem>
                      )}
                    </List>
                  </>
                )}
              </CardContent>
            </Card>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  添加新的MFA方法
                </Typography>
                <FormControl fullWidth margin="normal">
                  <InputLabel id="mfa-method-label">选择MFA方法</InputLabel>
                  <Select
                    labelId="mfa-method-label"
                    value={mfaMethod}
                    label="选择MFA方法"
                    onChange={(e) => setMfaMethod(e.target.value)}
                  >
                    <MenuItem value="totp">身份验证器应用 (TOTP)</MenuItem>
                    <MenuItem value="sms">短信验证</MenuItem>
                    <MenuItem value="email">邮件验证</MenuItem>
                  </Select>
                </FormControl>

                {mfaMethod === 'sms' && (
                  <TextField
                    fullWidth
                    margin="normal"
                    label="手机号码"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+86 13800138000"
                  />
                )}

                {mfaMethod === 'email' && (
                  <TextField
                    fullWidth
                    margin="normal"
                    label="邮箱地址"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="example@example.com"
                  />
                )}

                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => setShowSetupDialog(true)}
                    disabled={loading || (mfaMethod === 'sms' && !phoneNumber) || (mfaMethod === 'email' && !emailAddress)}
                  >
                    {loading ? <CircularProgress size={24} /> : '设置'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  备份代码
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  备份代码可以在您无法使用主要MFA方法时用于登录。请妥善保存这些代码。
                </Typography>

                {showBackupCodes && backupCodes.length > 0 ? (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body1" gutterBottom>
                      您的备份代码：
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                      <List>
                        {backupCodes.map((code, index) => (
                          <ListItem key={index} divider={index < backupCodes.length - 1}>
                            <ListItemText primary={code} />
                          </ListItem>
                        ))}
                      </List>
                    </Paper>
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                      请将这些代码保存在安全的地方。每个代码只能使用一次。
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body1" paragraph>
                      您尚未生成备份代码。
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => {
                        setMfaMethod('totp');
                        setShowSetupDialog(true);
                      }}
                    >
                      生成备份代码
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </TabPanel>
        </Paper>
      </Box>

      {/* 设置MFA确认对话框 */}
      <Dialog
        open={showSetupDialog}
        onClose={() => setShowSetupDialog(false)}
        aria-labelledby="setup-mfa-dialog-title"
      >
        <DialogTitle id="setup-mfa-dialog-title">设置MFA</DialogTitle>
        <DialogContent>
          <Typography>
            您确定要设置{mfaMethod === 'totp' ? '身份验证器应用' : mfaMethod === 'sms' ? '短信验证' : '邮件验证'}作为您的MFA方法吗？
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSetupDialog(false)}>取消</Button>
          <Button onClick={handleSetupMFA} color="primary" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : '确认'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 验证MFA对话框 */}
      <Dialog
        open={showVerifyDialog}
        onClose={() => setShowVerifyDialog(false)}
        aria-labelledby="verify-mfa-dialog-title"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="verify-mfa-dialog-title">验证MFA</DialogTitle>
        <DialogContent>
          {mfaMethod === 'totp' && qrCodeUrl && (
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <Typography variant="body1" paragraph>
                请使用身份验证器应用扫描下方二维码：
              </Typography>
              <img src={qrCodeUrl} alt="MFA QR Code" style={{ maxWidth: '100%' }} />
              {secret && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  或手动输入密钥: {secret}
                </Typography>
              )}
            </Box>
          )}
          
          {mfaMethod === 'sms' && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body1" paragraph>
                我们将向您的手机号码 {phoneNumber} 发送验证码。
              </Typography>
              <Button
                variant="outlined"
                onClick={handleRequestSMSCode}
                disabled={loading}
                sx={{ mb: 2 }}
              >
                {loading ? <CircularProgress size={24} /> : '发送验证码'}
              </Button>
            </Box>
          )}
          
          {mfaMethod === 'email' && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body1" paragraph>
                我们将向您的邮箱地址 {emailAddress} 发送验证码。
              </Typography>
              <Button
                variant="outlined"
                onClick={handleRequestEmailCode}
                disabled={loading}
                sx={{ mb: 2 }}
              >
                {loading ? <CircularProgress size={24} /> : '发送验证码'}
              </Button>
            </Box>
          )}
          
          <TextField
            autoFocus
            margin="dense"
            id="verification-code"
            label="验证码"
            type="text"
            fullWidth
            variant="outlined"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowVerifyDialog(false)}>取消</Button>
          <Button onClick={handleVerifyMFA} color="primary" disabled={loading || !verificationCode}>
            {loading ? <CircularProgress size={24} /> : '验证'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 禁用MFA确认对话框 */}
      <Dialog
        open={showDisableDialog}
        onClose={() => setShowDisableDialog(false)}
        aria-labelledby="disable-mfa-dialog-title"
      >
        <DialogTitle id="disable-mfa-dialog-title">禁用MFA</DialogTitle>
        <DialogContent>
          <Typography>
            您确定要禁用多因素认证吗？这将降低您账户的安全性。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDisableDialog(false)}>取消</Button>
          <Button onClick={handleDisableMFA} color="primary" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : '确认禁用'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MFASettings;