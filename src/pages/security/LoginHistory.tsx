import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import { 
  LocationOn as LocationIcon,
  DeviceHub as DeviceIcon,
  AccessTime as TimeIcon,
  Security as SecurityIcon,
  Refresh as RefreshIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { authActions } from '../../store/slices/authSlice';

interface LoginHistoryItem {
  id: string;
  timestamp: string;
  ipAddress: string;
  location: string;
  device: string;
  browser: string;
  status: 'success' | 'failed';
  mfaVerified: boolean;
}

const LoginHistory: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loginHistory, setLoginHistory] = useState<LoginHistoryItem[]>([]);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    fetchLoginHistory();
  }, []);

  const fetchLoginHistory = async () => {
    setLoading(true);
    setError('');
    try {
      // 这里应该调用API获取登录历史
      // 暂时使用模拟数据
      const mockData: LoginHistoryItem[] = [
        {
          id: '1',
          timestamp: '2023-06-15T10:30:00Z',
          ipAddress: '192.168.1.1',
          location: '北京市，中国',
          device: 'Windows 10',
          browser: 'Chrome 103.0',
          status: 'success',
          mfaVerified: true,
        },
        {
          id: '2',
          timestamp: '2023-06-14T18:45:00Z',
          ipAddress: '203.0.113.1',
          location: '上海市，中国',
          device: 'iPhone 13',
          browser: 'Safari 15.5',
          status: 'success',
          mfaVerified: true,
        },
        {
          id: '3',
          timestamp: '2023-06-14T09:15:00Z',
          ipAddress: '198.51.100.1',
          location: '广州市，中国',
          device: 'macOS Monterey',
          browser: 'Firefox 102.0',
          status: 'failed',
          mfaVerified: false,
        },
        {
          id: '4',
          timestamp: '2023-06-13T14:20:00Z',
          ipAddress: '192.168.1.1',
          location: '北京市，中国',
          device: 'Windows 10',
          browser: 'Chrome 103.0',
          status: 'success',
          mfaVerified: true,
        },
        {
          id: '5',
          timestamp: '2023-06-12T16:30:00Z',
          ipAddress: '203.0.113.1',
          location: '上海市，中国',
          device: 'Android 12',
          browser: 'Chrome 103.0',
          status: 'success',
          mfaVerified: false,
        },
      ];
      setLoginHistory(mockData);
    } catch (err: any) {
      setError(err.message || '获取登录历史失败');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TimeIcon sx={{ mr: 2, fontSize: 28 }} />
              <Typography variant="h4" component="h1">
                登录历史
              </Typography>
              <Chip label="DEMO 模式" color="primary" size="small" sx={{ ml: 2 }} />
            </Box>
            <IconButton onClick={fetchLoginHistory} disabled={loading}>
              {loading ? <CircularProgress size={24} /> : <RefreshIcon />}
            </IconButton>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                账户安全概览
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Chip
                  icon={<SecurityIcon />}
                  label="多因素认证已启用"
                  color="success"
                  variant="outlined"
                />
                <Chip
                  icon={<InfoIcon />}
                  label="最近30天有5次登录尝试"
                  color="info"
                  variant="outlined"
                />
                <Chip
                  icon={<LocationIcon />}
                  label="从3个不同位置登录"
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>

          <Divider sx={{ mb: 2 }} />

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>时间</TableCell>
                  <TableCell>IP地址</TableCell>
                  <TableCell>位置</TableCell>
                  <TableCell>设备</TableCell>
                  <TableCell>浏览器</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell>MFA验证</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loginHistory
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{formatDate(item.timestamp)}</TableCell>
                      <TableCell>{item.ipAddress}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LocationIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                          {item.location}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <DeviceIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                          {item.device}
                        </Box>
                      </TableCell>
                      <TableCell>{item.browser}</TableCell>
                      <TableCell>
                        <Chip
                          label={item.status === 'success' ? '成功' : '失败'}
                          color={item.status === 'success' ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={item.mfaVerified ? '已验证' : '未验证'}
                          color={item.mfaVerified ? 'success' : 'default'}
                          size="small"
                          variant={item.mfaVerified ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={loginHistory.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>
      </Box>
    </Container>
  );
};

export default LoginHistory;