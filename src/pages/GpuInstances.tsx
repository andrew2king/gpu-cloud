import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Tooltip,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Power as PowerIcon,
  RestartAlt as RestartIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Speed as SpeedIcon,
  Memory as MemoryIcon,
  Thermostat as TempIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { gpuService } from '../services/gpuService';
import { GPUInstance } from '../types/gpu';
import { useLanguage } from '../utils/locales';
import { mockDataService } from '../mock';

const GpuInstances: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [tabValue, setTabValue] = useState(0);
  const [instances, setInstances] = useState<GPUInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedInstance, setSelectedInstance] = useState<GPUInstance | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'start' | 'stop' | 'restart' | 'delete' | null>(null);
  const [alert, setAlert] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // 实时指标数据
  const [metrics, setMetrics] = useState<Map<string, any>>(new Map());

  useEffect(() => {
    fetchInstances();

    // 设置定时更新指标
    const interval = setInterval(() => {
      updateMetrics();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchInstances = async () => {
    setLoading(true);
    try {
      const data = await gpuService.getInstances();
      setInstances(data);
    } catch (error: any) {
      console.error('Error fetching GPU instances:', error);
      setAlert({
        open: true,
        message: `获取GPU实例失败: ${error.response?.data?.message || error.message}`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateMetrics = async () => {
    try {
      await mockDataService.initialize();
      mockDataService.updateGpuMetrics();

      const newMetrics = new Map<string, any>();
      instances.forEach(instance => {
        if (instance.status === 'running') {
          const mockInstance = mockDataService.getGpuInstance(instance.id);
          if (mockInstance) {
            newMetrics.set(instance.id, mockInstance.metrics);
          }
        }
      });
      setMetrics(newMetrics);
    } catch (error) {
      console.error('Error updating metrics:', error);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, instance: GPUInstance) => {
    setAnchorEl(event.currentTarget);
    setSelectedInstance(instance);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleActionClick = (action: 'start' | 'stop' | 'restart' | 'delete') => {
    setConfirmAction(action);
    setConfirmDialogOpen(true);
    handleMenuClose();
  };

  const handleConfirmAction = async () => {
    if (!selectedInstance || !confirmAction) return;

    setConfirmDialogOpen(false);
    setLoading(true);

    try {
      switch (confirmAction) {
        case 'start':
          await gpuService.startInstance(selectedInstance.id);
          break;
        case 'stop':
          await gpuService.stopInstance(selectedInstance.id);
          break;
        case 'restart':
          await gpuService.restartInstance(selectedInstance.id);
          break;
        case 'delete':
          await gpuService.deleteInstance(selectedInstance.id);
          setInstances(prev => prev.filter(instance => instance.id !== selectedInstance.id));
          break;
      }

      if (confirmAction !== 'delete') {
        const updatedInstances = await gpuService.getInstances();
        setInstances(updatedInstances);
      }

      setAlert({
        open: true,
        message: `实例${confirmAction === 'start' ? '启动' : confirmAction === 'stop' ? '停止' : confirmAction === 'restart' ? '重启' : '删除'}成功`,
        severity: 'success'
      });
    } catch (error: any) {
      console.error(`Error ${confirmAction}ing instance:`, error);
      setAlert({
        open: true,
        message: `${confirmAction === 'start' ? '启动' : confirmAction === 'stop' ? '停止' : confirmAction === 'restart' ? '重启' : '删除'}实例失败: ${error.response?.data?.message || error.message}`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
      setSelectedInstance(null);
      setConfirmAction(null);
    }
  };

  const handleCreateInstance = () => {
    navigate('/gpu-rental/create');
  };

  const getStatusColor = (status: GPUInstance['status']) => {
    switch (status) {
      case 'running':
        return 'success';
      case 'stopped':
        return 'default';
      case 'starting':
      case 'stopping':
      case 'creating':
      case 'deleting':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: GPUInstance['status']) => {
    const labels: Record<string, string> = {
      running: '运行中',
      stopped: '已停止',
      starting: '启动中',
      stopping: '停止中',
      creating: '创建中',
      deleting: '删除中',
      error: '错误',
    };
    return labels[status] || status;
  };

  const getRegionLabel = (region: string) => {
    const labels: Record<string, string> = {
      'us-east-1': '美东',
      'us-west-1': '美西',
      'eu-west-1': '欧洲',
      'ap-southeast-1': '亚太',
    };
    return labels[region] || region;
  };

  const filteredInstances = instances.filter(instance => {
    switch (tabValue) {
      case 0: return true; // 所有实例
      case 1: return instance.status === 'running';
      case 2: return instance.status === 'stopped';
      case 3: return instance.status === 'creating' || instance.status === 'starting' || instance.status === 'stopping';
      default: return true;
    }
  });

  // 统计数据
  const stats = {
    total: instances.length,
    running: instances.filter(i => i.status === 'running').length,
    stopped: instances.filter(i => i.status === 'stopped').length,
    totalCost: instances.reduce((sum, i) => sum + (i.status === 'running' ? i.costPerHour : 0), 0),
  };

  return (
    <Box>
      {/* 页面标题和创建按钮 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1">
            GPU实例
          </Typography>
          <Typography variant="body2" color="textSecondary">
            管理您的GPU计算实例
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateInstance}
        >
          创建实例
        </Button>
      </Box>

      {alert.open && (
        <Alert
          severity={alert.severity}
          sx={{ mb: 2 }}
          onClose={() => setAlert({ ...alert, open: false })}
        >
          {alert.message}
        </Alert>
      )}

      {/* 统计卡片 */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography color="textSecondary" variant="body2">
                总实例
              </Typography>
              <Typography variant="h4">{stats.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography color="textSecondary" variant="body2">
                运行中
              </Typography>
              <Typography variant="h4" color="success.main">{stats.running}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography color="textSecondary" variant="body2">
                已停止
              </Typography>
              <Typography variant="h4" color="textSecondary">{stats.stopped}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography color="textSecondary" variant="body2">
                每小时费用
              </Typography>
              <Typography variant="h4" color="warning.main">${stats.totalCost.toFixed(2)}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 标签页 */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`全部 (${instances.length})`} />
          <Tab label={`运行中 (${instances.filter(i => i.status === 'running').length})`} />
          <Tab label={`已停止 (${instances.filter(i => i.status === 'stopped').length})`} />
          <Tab label="操作中" />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>实例名称</TableCell>
                <TableCell>GPU 类型</TableCell>
                <TableCell>状态</TableCell>
                <TableCell>区域</TableCell>
                <TableCell>配置</TableCell>
                <TableCell>实时指标</TableCell>
                <TableCell>费用</TableCell>
                <TableCell>操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInstances.length > 0 ? (
                filteredInstances.map((instance) => {
                  const instanceMetrics = metrics.get(instance.id);
                  return (
                    <TableRow key={instance.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {instance.name}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {instance.id.slice(0, 12)}...
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{instance.gpuName}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {instance.gpuCount}x GPU
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(instance.status)}
                          color={getStatusColor(instance.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{getRegionLabel(instance.region)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {instance.memory}GB 内存 / {instance.storage}GB 存储
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {instance.status === 'running' && instanceMetrics ? (
                          <Box sx={{ minWidth: 120 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                              <SpeedIcon fontSize="small" sx={{ mr: 0.5, color: 'primary.main' }} />
                              <Typography variant="caption">
                                GPU: {instanceMetrics.gpuUtilization.toFixed(0)}%
                              </Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={instanceMetrics.gpuUtilization}
                              sx={{ mb: 0.5, height: 6 }}
                            />
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <TempIcon fontSize="small" sx={{ mr: 0.5, color: instanceMetrics.temperature > 70 ? 'error.main' : 'success.main' }} />
                              <Typography variant="caption">
                                {instanceMetrics.temperature.toFixed(0)}°C
                              </Typography>
                            </Box>
                          </Box>
                        ) : (
                          <Typography variant="caption" color="textSecondary">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          ${instance.costPerHour.toFixed(2)}/时
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          aria-label="more"
                          onClick={(e) => handleMenuClick(e, instance)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography variant="body1" color="textSecondary">
                      暂无GPU实例
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={handleCreateInstance}
                      sx={{ mt: 2 }}
                    >
                      创建第一个实例
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* 操作菜单 */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {selectedInstance?.status === 'stopped' && (
          <MenuItem onClick={() => handleActionClick('start')}>
            <PowerIcon fontSize="small" sx={{ mr: 1 }} />
            启动
          </MenuItem>
        )}
        {selectedInstance?.status === 'running' && (
          <MenuItem onClick={() => handleActionClick('stop')}>
            <PowerIcon fontSize="small" sx={{ mr: 1 }} />
            停止
          </MenuItem>
        )}
        {selectedInstance?.status === 'running' && (
          <MenuItem onClick={() => handleActionClick('restart')}>
            <RestartIcon fontSize="small" sx={{ mr: 1 }} />
            重启
          </MenuItem>
        )}
        <MenuItem onClick={() => handleActionClick('delete')} sx={{ color: 'error.main' }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          删除
        </MenuItem>
      </Menu>

      {/* 确认对话框 */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle>
          {confirmAction === 'delete' ? '删除实例' :
           confirmAction === 'start' ? '启动实例' :
           confirmAction === 'stop' ? '停止实例' : '重启实例'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要{confirmAction === 'delete' ? '删除' : confirmAction === 'start' ? '启动' : confirmAction === 'stop' ? '停止' : '重启'}实例
            <strong>"{selectedInstance?.name}"</strong>吗？
            {confirmAction === 'delete' && ' 此操作不可撤销。'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>取消</Button>
          <Button
            onClick={handleConfirmAction}
            color={confirmAction === 'delete' ? 'error' : 'primary'}
            variant="contained"
          >
            {confirmAction === 'delete' ? '删除' : confirmAction === 'start' ? '启动' : confirmAction === 'stop' ? '停止' : '重启'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GpuInstances;