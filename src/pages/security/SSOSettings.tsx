import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Alert,
  CircularProgress,
  Divider,
  InputAdornment,
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Security,
  Visibility,
  VisibilityOff,
  Google,
  Microsoft,
  GitHub,
  CorporateFare,
  GppGood,
  Settings,
  ContentCopy,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { 
  getMFAStatus, 
  getSSOStatus, 
  enableSSO, 
  disableSSO, 
  getSSOUrl 
} from '../../store/slices/authSlice';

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
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const SSOSettings = () => {
  const dispatch = useDispatch();
  const { user, mfaStatus, ssoStatus, isLoading } = useSelector((state: RootState) => state.auth);
  
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [ssoDialogOpen, setSsoDialogOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [ssoUrl, setSsoUrl] = useState('');

  // 获取MFA和SSO状态
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          dispatch(getMFAStatus() as any),
          dispatch(getSSOStatus() as any)
        ]);
      } catch (error) {
        setError('获取安全状态失败');
        console.error('获取安全状态失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dispatch]);

  // 处理标签页切换
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // 打开SSO配置对话框
  const openSsoDialog = (provider: string) => {
    setSelectedProvider(provider);
    setSsoDialogOpen(true);
  };

  // 关闭SSO配置对话框
  const closeSsoDialog = () => {
    setSsoDialogOpen(false);
    setSelectedProvider('');
    setSsoUrl('');
  };

  // 启用SSO
  const handleEnableSSO = async () => {
    try {
      setLoading(true);
      await dispatch(enableSSO(selectedProvider) as any);
      setSuccess(`${getProviderName(selectedProvider)} SSO已启用`);
      setSsoDialogOpen(false);
      toast.success(`${getProviderName(selectedProvider)} SSO已启用`);
    } catch (error) {
      setError(`启用${getProviderName(selectedProvider)} SSO失败`);
      console.error(`启用${getProviderName(selectedProvider)} SSO失败:`, error);
    } finally {
      setLoading(false);
    }
  };

  // 禁用SSO
  const handleDisableSSO = async (provider: string) => {
    try {
      setLoading(true);
      await dispatch(disableSSO(provider) as any);
      setSuccess(`${getProviderName(provider)} SSO已禁用`);
      toast.success(`${getProviderName(provider)} SSO已禁用`);
    } catch (error) {
      setError(`禁用${getProviderName(provider)} SSO失败`);
      console.error(`禁用${getProviderName(provider)} SSO失败:`, error);
    } finally {
      setLoading(false);
    }
  };

  // 获取SSO URL
  const handleGetSSOUrl = async () => {
    try {
      setLoading(true);
      const response = await dispatch(getSSOUrl(selectedProvider) as any);
      setSsoUrl(response.payload.url);
    } catch (error) {
      setError(`获取${getProviderName(selectedProvider)} SSO URL失败`);
      console.error(`获取${getProviderName(selectedProvider)} SSO URL失败:`, error);
    } finally {
      setLoading(false);
    }
  };

  // 获取提供商名称
  const getProviderName = (provider: string) => {
    switch (provider) {
      case 'google':
        return 'Google';
      case 'microsoft':
        return 'Microsoft';
      case 'github':
        return 'GitHub';
      case 'ldap':
        return 'LDAP';
      case 'saml':
        return 'SAML';
      default:
        return provider;
    }
  };

  // 获取提供商图标
  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'google':
        return <Google />;
      case 'microsoft':
        return <Microsoft />;
      case 'github':
        return <GitHub />;
      case 'ldap':
        return <CorporateFare />;
      case 'saml':
        return <GppGood />;
      default:
        return <Settings />;
    }
  };

  // 获取提供商描述
  const getProviderDescription = (provider: string) => {
    switch (provider) {
      case 'google':
        return '使用Google账户登录';
      case 'microsoft':
        return '使用Microsoft账户登录';
      case 'github':
        return '使用GitHub账户登录';
      case 'ldap':
        return '使用LDAP目录服务登录';
      case 'saml':
        return '使用SAML身份提供商登录';
      default:
        return '';
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', mt: 4, p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">
          单点登录(SSO)设置
        </Typography>
        <Chip label="DEMO 模式" color="primary" size="small" sx={{ ml: 2 }} />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            账户安全概览
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Security sx={{ mr: 1 }} />
                <Typography variant="body1">
                  多因素认证 (MFA): {mfaStatus.mfaEnabled ? '已启用' : '未启用'}
                </Typography>
                {mfaStatus.mfaEnabled && (
                  <Chip 
                    label={mfaStatus.mfaVerified ? '已验证' : '未验证'} 
                    color={mfaStatus.mfaVerified ? 'success' : 'warning'} 
                    size="small" 
                    sx={{ ml: 1 }}
                  />
                )}
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <GppGood sx={{ mr: 1 }} />
                <Typography variant="body1">
                  单点登录 (SSO): {ssoStatus.ssoEnabled ? '已启用' : '未启用'}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            SSO提供商配置
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            配置单点登录提供商，允许用户使用第三方账户登录系统。
          </Typography>

          <Grid container spacing={3}>
            {Object.entries(ssoStatus.ssoProviders).map(([provider, enabled]) => (
              <Grid size={{ xs: 12, md: 6 }} key={provider}>
                <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {getProviderIcon(provider)}
                    <Box sx={{ ml: 2 }}>
                      <Typography variant="subtitle1">{getProviderName(provider)}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {getProviderDescription(provider)}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Switch
                      checked={enabled}
                      onChange={() => {
                        if (enabled) {
                          handleDisableSSO(provider);
                        } else {
                          openSsoDialog(provider);
                        }
                      }}
                      disabled={isLoading}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{ ml: 1 }}
                      onClick={() => openSsoDialog(provider)}
                    >
                      配置
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* SSO配置对话框 */}
      <Dialog open={ssoDialogOpen} onClose={closeSsoDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          配置 {getProviderName(selectedProvider)} SSO
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" paragraph>
            {getProviderDescription(selectedProvider)}
          </Typography>

          <Grid container spacing={2}>
            <Grid size={12}>
              <Typography variant="subtitle1" gutterBottom>
                配置步骤:
              </Typography>
              <List>
                <ListItem>
                  <ListItemText primary="1. 在提供商平台上创建应用" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="2. 配置回调URL" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="3. 获取客户端ID和密钥" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="4. 在下方输入配置信息" />
                </ListItem>
              </List>
            </Grid>
            
            <Grid size={12}>
              <Typography variant="subtitle1" gutterBottom>
                回调URL:
              </Typography>
              <TextField
                fullWidth
                value={`${window.location.origin}/api/sso/callback/${selectedProvider}`}
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/api/sso/callback/${selectedProvider}`);
                          toast.success('已复制到剪贴板');
                        }}
                      >
                        <ContentCopy />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {ssoUrl && (
              <Grid size={12}>
                <Typography variant="subtitle1" gutterBottom>
                  SSO登录URL:
                </Typography>
                <TextField
                  fullWidth
                  value={ssoUrl}
                  InputProps={{
                    readOnly: true,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => {
                            navigator.clipboard.writeText(ssoUrl);
                            toast.success('已复制到剪贴板');
                          }}
                        >
                          <ContentCopy />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            )}

            <Grid size={12}>
              <Typography variant="subtitle1" gutterBottom>
                客户端ID:
              </Typography>
              <TextField fullWidth placeholder="输入客户端ID" />
            </Grid>

            <Grid size={12}>
              <Typography variant="subtitle1" gutterBottom>
                客户端密钥:
              </Typography>
              <TextField
                fullWidth
                type="password"
                placeholder="输入客户端密钥"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton>
                        <VisibilityOff />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeSsoDialog}>取消</Button>
          <Button
            onClick={handleGetSSOUrl}
            disabled={isLoading}
          >
            获取SSO URL
          </Button>
          <Button
            onClick={handleEnableSSO}
            variant="contained"
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : '启用'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SSOSettings;