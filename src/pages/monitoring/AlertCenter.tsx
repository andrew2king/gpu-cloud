import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Chip,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Badge,
} from '@mui/material';
import {
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CheckCircle as CheckIcon,
  Refresh as RefreshIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Notifications as NotificationsIcon,
  NotificationsActive as ActiveIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { mockDataService } from '../../mock';

interface Alert {
  id: string;
  name: string;
  severity: 'critical' | 'warning' | 'info';
  status: 'active' | 'acknowledged' | 'resolved';
  source: string;
  message: string;
  timestamp: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  acknowledgedBy?: string;
}

const AlertCenter: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchAlerts();
    // 每 30 秒刷新告警
    const interval = setInterval(() => {
      refreshAlerts();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      await mockDataService.initialize();
      const alertData = mockDataService.getAlerts();
      setAlerts(alertData.map((a: any) => ({
        id: a.id,
        name: a.name,
        severity: a.severity,
        status: a.status,
        source: a.source,
        message: a.message,
        timestamp: new Date(a.timestamp),
        acknowledgedAt: a.acknowledgedAt ? new Date(a.acknowledgedAt) : undefined,
        resolvedAt: a.resolvedAt ? new Date(a.resolvedAt) : undefined,
        acknowledgedBy: a.acknowledgedBy,
      })));
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshAlerts = async () => {
    try {
      mockDataService.generateRandomAlert && mockDataService.generateRandomAlert();
      const alertData = mockDataService.getAlerts();
      setAlerts(alertData.map((a: any) => ({
        id: a.id,
        name: a.name,
        severity: a.severity,
        status: a.status,
        source: a.source,
        message: a.message,
        timestamp: new Date(a.timestamp),
      })));
    } catch (error) {
      console.error('Error refreshing alerts:', error);
    }
  };

  const handleAcknowledge = (alertId: string) => {
    setAlerts(prev => prev.map(a =>
      a.id === alertId
        ? { ...a, status: 'acknowledged' as const, acknowledgedAt: new Date(), acknowledgedBy: 'admin' }
        : a
    ));
  };

  const handleResolve = (alertId: string) => {
    setAlerts(prev => prev.map(a =>
      a.id === alertId
        ? { ...a, status: 'resolved' as const, resolvedAt: new Date() }
        : a
    ));
  };

  const handleViewDetail = (alert: Alert) => {
    setSelectedAlert(alert);
    setDetailOpen(true);
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <ErrorIcon sx={{ color: 'error.main' }} />;
      case 'warning':
        return <WarningIcon sx={{ color: 'warning.main' }} />;
      default:
        return <InfoIcon sx={{ color: 'info.main' }} />;
    }
  };

  const getSeverityColor = (severity: string): 'error' | 'warning' | 'info' | 'default' => {
    switch (severity) {
      case 'critical': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string): 'success' | 'warning' | 'error' | 'default' => {
    switch (status) {
      case 'resolved': return 'success';
      case 'acknowledged': return 'warning';
      case 'active': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return '活跃';
      case 'acknowledged': return '已确认';
      case 'resolved': return '已解决';
      default: return status;
    }
  };

  // 过滤告警
  const filteredAlerts = alerts.filter(alert => {
    const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;
    const matchesStatus = statusFilter === 'all' || alert.status === statusFilter;
    const matchesTab = tabValue === 0 ||
                      (tabValue === 1 && alert.status === 'active') ||
                      (tabValue === 2 && alert.status === 'acknowledged') ||
                      (tabValue === 3 && alert.status === 'resolved');
    return matchesSeverity && matchesStatus && matchesTab;
  });

  // 统计数据
  const stats = {
    total: alerts.length,
    active: alerts.filter(a => a.status === 'active').length,
    critical: alerts.filter(a => a.severity === 'critical' && a.status === 'active').length,
    warning: alerts.filter(a => a.severity === 'warning' && a.status === 'active').length,
    acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* 页面标题 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            告警中心
          </Typography>
          <Typography variant="body2" color="textSecondary">
            实时监控告警和事件管理
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Badge badgeContent={stats.active} color="error">
            <NotificationsIcon />
          </Badge>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchAlerts}
          >
            刷新
          </Button>
          <Chip label="DEMO 模式" color="primary" size="small" />
        </Box>
      </Box>

      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">活跃告警</Typography>
              <Typography variant="h4" color="error.main">{stats.active}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">严重告警</Typography>
              <Typography variant="h4" color="error.main">{stats.critical}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">警告</Typography>
              <Typography variant="h4" color="warning.main">{stats.warning}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">已确认</Typography>
              <Typography variant="h4" color="warning.main">{stats.acknowledged}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">已解决</Typography>
              <Typography variant="h4" color="success.main">{stats.resolved}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 过滤器 */}
      <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>严重程度</InputLabel>
          <Select
            value={severityFilter}
            label="严重程度"
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <MenuItem value="all">全部</MenuItem>
            <MenuItem value="critical">严重</MenuItem>
            <MenuItem value="warning">警告</MenuItem>
            <MenuItem value="info">信息</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>状态</InputLabel>
          <Select
            value={statusFilter}
            label="状态"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">全部</MenuItem>
            <MenuItem value="active">活跃</MenuItem>
            <MenuItem value="acknowledged">已确认</MenuItem>
            <MenuItem value="resolved">已解决</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Tab 切换 */}
      <Paper sx={{ mb: 2 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label={`全部 (${stats.total})`} />
          <Tab label={`活跃 (${stats.active})`} icon={<Badge badgeContent={stats.active} color="error"><ActiveIcon /></Badge>} iconPosition="start" />
          <Tab label={`已确认 (${stats.acknowledged})`} />
          <Tab label={`已解决 (${stats.resolved})`} />
        </Tabs>
      </Paper>

      {/* 告警列表 */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>严重程度</TableCell>
              <TableCell>告警名称</TableCell>
              <TableCell>来源</TableCell>
              <TableCell>消息</TableCell>
              <TableCell>状态</TableCell>
              <TableCell>时间</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAlerts.map((alert) => (
              <TableRow key={alert.id} hover>
                <TableCell>
                  {getSeverityIcon(alert.severity)}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {alert.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={alert.source} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{
                      maxWidth: 300,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {alert.message}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={getStatusLabel(alert.status)}
                    size="small"
                    color={getStatusColor(alert.status)}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {alert.timestamp.toLocaleString('zh-CN')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="查看详情">
                      <IconButton size="small" onClick={() => handleViewDetail(alert)}>
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {alert.status === 'active' && (
                      <Tooltip title="确认">
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => handleAcknowledge(alert.id)}
                        >
                          <CheckIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {(alert.status === 'active' || alert.status === 'acknowledged') && (
                      <Tooltip title="解决">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleResolve(alert.id)}
                        >
                          <CheckIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 告警详情弹窗 */}
      <Dialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {selectedAlert && getSeverityIcon(selectedAlert.severity)}
            告警详情
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedAlert && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid size={6}>
                  <Typography variant="subtitle2">告警名称</Typography>
                  <Typography>{selectedAlert.name}</Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="subtitle2">严重程度</Typography>
                  <Chip
                    label={selectedAlert.severity}
                    size="small"
                    color={getSeverityColor(selectedAlert.severity)}
                  />
                </Grid>
                <Grid size={6}>
                  <Typography variant="subtitle2">来源</Typography>
                  <Typography>{selectedAlert.source}</Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="subtitle2">状态</Typography>
                  <Chip
                    label={getStatusLabel(selectedAlert.status)}
                    size="small"
                    color={getStatusColor(selectedAlert.status)}
                  />
                </Grid>
                <Grid size={12}>
                  <Typography variant="subtitle2">消息</Typography>
                  <Typography>{selectedAlert.message}</Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="subtitle2">触发时间</Typography>
                  <Typography>{selectedAlert.timestamp.toLocaleString('zh-CN')}</Typography>
                </Grid>
                {selectedAlert.acknowledgedAt && (
                  <Grid size={6}>
                    <Typography variant="subtitle2">确认时间</Typography>
                    <Typography>{selectedAlert.acknowledgedAt.toLocaleString('zh-CN')}</Typography>
                  </Grid>
                )}
                {selectedAlert.acknowledgedBy && (
                  <Grid size={6}>
                    <Typography variant="subtitle2">确认人</Typography>
                    <Typography>{selectedAlert.acknowledgedBy}</Typography>
                  </Grid>
                )}
                {selectedAlert.resolvedAt && (
                  <Grid size={6}>
                    <Typography variant="subtitle2">解决时间</Typography>
                    <Typography>{selectedAlert.resolvedAt.toLocaleString('zh-CN')}</Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {selectedAlert?.status === 'active' && (
            <Button
              color="warning"
              onClick={() => {
                handleAcknowledge(selectedAlert.id);
                setDetailOpen(false);
              }}
            >
              确认告警
            </Button>
          )}
          {(selectedAlert?.status === 'active' || selectedAlert?.status === 'acknowledged') && (
            <Button
              color="success"
              variant="contained"
              onClick={() => {
                handleResolve(selectedAlert.id);
                setDetailOpen(false);
              }}
            >
              解决告警
            </Button>
          )}
          <Button onClick={() => setDetailOpen(false)}>关闭</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AlertCenter;