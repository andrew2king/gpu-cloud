import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { showNotification } from '../store/slices/uiSlice';
import { useLanguage } from '../utils/locales';

export const Settings: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { theme } = useSelector((state: RootState) => state.ui);
  const { t } = useLanguage();
  
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  const [profileSettings, setProfileSettings] = useState({
    name: (user as any)?.name || '',
    email: (user as any)?.email || '',
    company: (user as any)?.company || '',
  });
  
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    billingAlerts: true,
    securityAlerts: true,
  });
  
  const [appearanceSettings, setAppearanceSettings] = useState({
    darkMode: theme === 'dark',
    compactView: false,
  });

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setNotificationSettings(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleAppearanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setAppearanceSettings(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    setNotification(null);
    
    try {
      // Here you would typically make an API call to save settings
      // For now, we'll just simulate it with a timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      dispatch(showNotification({
        message: '设置保存成功',
        severity: 'success',
        title: '成功'
      }));
      
      setNotification({
        type: 'success',
        message: '设置保存成功'
      });
    } catch (error) {
      dispatch(showNotification({
        message: '保存设置失败',
        severity: 'error',
        title: '错误'
      }));
      
      setNotification({
        type: 'error',
        message: '保存设置失败'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" gutterBottom>
        设置
      </Typography>
      
      {notification && (
        <Alert 
          severity={notification.type} 
          sx={{ mb: 3 }}
          onClose={() => setNotification(null)}
        >
          {notification.message}
        </Alert>
      )}
      
      <Grid container spacing={3}>
        {/* Profile Settings */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                个人资料设置
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box component="form" sx={{ mt: 2 }}>
                <TextField
                  fullWidth
                  label="姓名"
                  name="name"
                  value={profileSettings.name}
                  onChange={handleProfileChange}
                  margin="normal"
                  variant="outlined"
                />
                <TextField
                  fullWidth
                  label="邮箱"
                  name="email"
                  value={profileSettings.email}
                  onChange={handleProfileChange}
                  margin="normal"
                  variant="outlined"
                  type="email"
                />
                <TextField
                  fullWidth
                  label="公司"
                  name="company"
                  value={profileSettings.company}
                  onChange={handleProfileChange}
                  margin="normal"
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Notification Settings */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                通知设置
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box sx={{ mt: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.emailNotifications}
                      onChange={handleNotificationChange}
                      name="emailNotifications"
                      color="primary"
                    />
                  }
                  label="邮件通知"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.pushNotifications}
                      onChange={handleNotificationChange}
                      name="pushNotifications"
                      color="primary"
                    />
                  }
                  label="推送通知"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.billingAlerts}
                      onChange={handleNotificationChange}
                      name="billingAlerts"
                      color="primary"
                    />
                  }
                  label="账单提醒"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.securityAlerts}
                      onChange={handleNotificationChange}
                      name="securityAlerts"
                      color="primary"
                    />
                  }
                  label="安全提醒"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Appearance Settings */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                外观设置
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box sx={{ mt: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={appearanceSettings.darkMode}
                      onChange={handleAppearanceChange}
                      name="darkMode"
                      color="primary"
                    />
                  }
                  label="深色模式"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={appearanceSettings.compactView}
                      onChange={handleAppearanceChange}
                      name="compactView"
                      color="primary"
                    />
                  }
                  label="紧凑视图"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Save Button */}
        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
              onClick={handleSaveSettings}
              disabled={loading}
            >
              {loading ? '保存中...' : '保存设置'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};