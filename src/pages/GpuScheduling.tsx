import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  LinearProgress,
  Divider,
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Speed as SpeedIcon,
  Memory as MemoryIcon,
  Public as RegionIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Timeline as TimelineIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { gpuSchedulingService, ResourcePoolStatus, SchedulingStrategy, SchedulingHistory } from '../services/gpuSchedulingService';
import { useLanguage } from '../utils/locales';

const GpuScheduling: React.FC = () => {
  const { t } = useLanguage();
  const [tabValue, setTabValue] = useState(0);
  const [poolStatus, setPoolStatus] = useState<ResourcePoolStatus | null>(null);
  const [strategies, setStrategies] = useState<SchedulingStrategy[]>([]);
  const [history, setHistory] = useState<SchedulingHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [scaleDialogOpen, setScaleDialogOpen] = useState(false);
  const [scaleType, setScaleType] = useState<'up' | 'down'>('up');
  const [scaleGpuType, setScaleGpuType] = useState('');
  const [scaleCount, setScaleCount] = useState(1);
  const [alert, setAlert] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    fetchData();
    // 定时刷新
    const interval = setInterval(() => {
      fetchPoolStatus();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [poolStatusData, strategiesData] = await Promise.all([
        gpuSchedulingService.getResourcePoolStatus(),
        gpuSchedulingService.getSchedulingStrategies()
      ]);

      setPoolStatus(poolStatusData);
      setStrategies(strategiesData);
    } catch (error: any) {
      console.error('Error fetching GPU scheduling data:', error);
      setAlert({
        open: true,
        message: `获取GPU调度数据失败: ${error.message}`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPoolStatus = async () => {
    try {
      const poolStatusData = await gpuSchedulingService.getResourcePoolStatus();
      setPoolStatus(poolStatusData);
    } catch (error) {
      console.error('Error refreshing pool status:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const historyData = await gpuSchedulingService.getSchedulingHistory(1, 20);
      setHistory(historyData.history);
    } catch (error: any) {
      console.error('Error fetching scheduling history:', error);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    if (newValue === 2) {
      fetchHistory();
    }
  };

  const handleScale = async () => {
    try {
      if (scaleType === 'up') {
        await gpuSchedulingService.scaleUp(scaleGpuType, scaleCount);
        setAlert({
          open: true,
          message: `GPU资源池已扩容: ${scaleGpuType} x${scaleCount}`,
          severity: 'success'
        });
      } else {
        await gpuSchedulingService.scaleDown(scaleGpuType, scaleCount);
        setAlert({
          open: true,
          message: `GPU资源池已缩容: ${scaleGpuType} x${scaleCount}`,
          severity: 'success'
        });
      }
      setScaleDialogOpen(false);
      fetchData();
    } catch (error: any) {
      setAlert({
        open: true,
        message: `${scaleType === 'up' ? '扩容' : '缩容'}失败: ${error.message}`,
        severity: 'error'
      });
    }
  };

  const handleOptimize = async () => {
    try {
      const result = await gpuSchedulingService.optimizeResourceAllocation();
      setAlert({
        open: true,
        message: `资源优化完成！迁移 ${result.optimizationResults.migratedInstances} 个实例，释放 ${result.optimizationResults.freedGPUs} 个GPU，预计节省 $${result.optimizationResults.estimatedCostSavings}/月`,
        severity: 'success'
      });
      fetchData();
    } catch (error: any) {
      setAlert({
        open: true,
        message: `优化失败: ${error.message}`,
        severity: 'error'
      });
    }
  };

  const getUtilizationColor = (value: number) => {
    if (value < 40) return 'success';
    if (value < 70) return 'warning';
    return 'error';
  };

  const getUtilizationStatus = (value: number) => {
    if (value < 40) return { label: '低负载', icon: <CheckIcon />, color: 'success' };
    if (value < 70) return { label: '中等负载', icon: <WarningIcon />, color: 'warning' };
    return { label: '高负载', icon: <ErrorIcon />, color: 'error' };
  };

  const getGpuTypes = () => {
    if (!poolStatus?.gpuTypes) return [];
    return Object.entries(poolStatus.gpuTypes).map(([name, data]) => ({
      name,
      ...data
    }));
  };

  const getRegions = () => {
    if (!poolStatus?.regions) return [];
    return Object.entries(poolStatus.regions).map(([code, data]: [string, any]) => ({
      code,
      ...data
    }));
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'schedule': return <SpeedIcon />;
      case 'scale-up': return <TrendingUpIcon />;
      case 'scale-down': return <TrendingDownIcon />;
      case 'optimize': return <TimelineIcon />;
      case 'migrate': return <MemoryIcon />;
      default: return <InfoIcon />;
    }
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      'schedule': '调度',
      'scale-up': '扩容',
      'scale-down': '缩容',
      'optimize': '优化',
      'migrate': '迁移'
    };
    return labels[action] || action;
  };

  return (
    <Box>
      {/* 页面标题 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            GPU调度管理
          </Typography>
          <Typography variant="body2" color="textSecondary">
            管理GPU资源池和调度策略
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip label="DEMO 模式" color="primary" size="small" />
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchData}
          >
            刷新
          </Button>
          <Button
            variant="contained"
            onClick={handleOptimize}
          >
            智能优化
          </Button>
        </Box>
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

      {/* 标签页 */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="资源池状态" />
          <Tab label="调度策略" />
          <Tab label="调度历史" />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* 资源池状态 */}
          {tabValue === 0 && poolStatus && (
            <Grid container spacing={3}>
              {/* 概览卡片 */}
              <Grid size={{ xs: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}>
                        <MemoryIcon />
                      </Avatar>
                      <Typography color="textSecondary" variant="body2">
                        总GPU容量
                      </Typography>
                    </Box>
                    <Typography variant="h3">{poolStatus.totalGPUs}</Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar sx={{ bgcolor: 'success.main', mr: 1 }}>
                        <CheckIcon />
                      </Avatar>
                      <Typography color="textSecondary" variant="body2">
                        可用GPU
                      </Typography>
                    </Box>
                    <Typography variant="h3" color="success.main">{poolStatus.availableGPUs}</Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar sx={{ bgcolor: 'warning.main', mr: 1 }}>
                        <SpeedIcon />
                      </Avatar>
                      <Typography color="textSecondary" variant="body2">
                        已用GPU
                      </Typography>
                    </Box>
                    <Typography variant="h3" color="warning.main">{poolStatus.usedGPUs}</Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 6, md: 3 }}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar sx={{ bgcolor: 'info.main', mr: 1 }}>
                        <TimelineIcon />
                      </Avatar>
                      <Typography color="textSecondary" variant="body2">
                        平均利用率
                      </Typography>
                    </Box>
                    <Typography variant="h3">{Math.round(poolStatus.utilizationRate)}%</Typography>
                    <LinearProgress
                      variant="determinate"
                      value={poolStatus.utilizationRate}
                      color={getUtilizationColor(poolStatus.utilizationRate)}
                      sx={{ mt: 1 }}
                    />
                  </CardContent>
                </Card>
              </Grid>

              {/* GPU类型分布 */}
              <Grid size={12}>
                <Card>
                  <CardHeader
                    title="GPU类型分布"
                    subheader="各类型GPU的资源使用情况"
                    action={
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => {
                          setScaleType('up');
                          setScaleDialogOpen(true);
                        }}
                      >
                        扩容资源池
                      </Button>
                    }
                  />
                  <CardContent>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>GPU类型</TableCell>
                            <TableCell align="center">总容量</TableCell>
                            <TableCell align="center">可用</TableCell>
                            <TableCell align="center">已用</TableCell>
                            <TableCell align="center">利用率</TableCell>
                            <TableCell align="center">状态</TableCell>
                            <TableCell align="center">操作</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {getGpuTypes().map((gpu) => {
                            const status = getUtilizationStatus(gpu.utilizationRate);
                            return (
                              <TableRow key={gpu.name}>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <MemoryIcon sx={{ mr: 1, color: 'primary.main' }} />
                                    <Typography variant="body2" fontWeight="medium">{gpu.name}</Typography>
                                  </Box>
                                </TableCell>
                                <TableCell align="center">
                                  <Typography variant="h6">{gpu.total}</Typography>
                                </TableCell>
                                <TableCell align="center">
                                  <Typography variant="h6" color="success.main">{gpu.available}</Typography>
                                </TableCell>
                                <TableCell align="center">
                                  <Typography variant="h6" color="warning.main">{gpu.used}</Typography>
                                </TableCell>
                                <TableCell align="center">
                                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <LinearProgress
                                      variant="determinate"
                                      value={gpu.utilizationRate}
                                      color={getUtilizationColor(gpu.utilizationRate)}
                                      sx={{ width: 80, mr: 1 }}
                                    />
                                    <Typography variant="body2">{Math.round(gpu.utilizationRate)}%</Typography>
                                  </Box>
                                </TableCell>
                                <TableCell align="center">
                                  <Chip
                                    icon={status.icon as React.ReactElement}
                                    label={status.label}
                                    color={status.color as any}
                                    size="small"
                                  />
                                </TableCell>
                                <TableCell align="center">
                                  <Tooltip title="扩容">
                                    <IconButton
                                      size="small"
                                      color="primary"
                                      onClick={() => {
                                        setScaleType('up');
                                        setScaleGpuType(gpu.name);
                                        setScaleDialogOpen(true);
                                      }}
                                    >
                                      <AddIcon />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="缩容">
                                    <IconButton
                                      size="small"
                                      color="error"
                                      onClick={() => {
                                        setScaleType('down');
                                        setScaleGpuType(gpu.name);
                                        setScaleDialogOpen(true);
                                      }}
                                      disabled={gpu.used >= gpu.total}
                                    >
                                      <RemoveIcon />
                                    </IconButton>
                                  </Tooltip>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>

              {/* 区域分布 */}
              <Grid size={12}>
                <Card>
                  <CardHeader
                    title="区域分布"
                    subheader="各区域GPU资源使用情况"
                  />
                  <CardContent>
                    <Grid container spacing={2}>
                      {getRegions().map((region) => {
                        const status = getUtilizationStatus(region.avgUtilizationRate || 0);
                        return (
                          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={region.code}>
                            <Paper variant="outlined" sx={{ p: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <RegionIcon sx={{ mr: 1, color: 'primary.main' }} />
                                <Typography variant="subtitle1">{region.code}</Typography>
                              </Box>
                              <Grid container spacing={1}>
                                <Grid size={6}>
                                  <Typography variant="caption" color="textSecondary">总容量</Typography>
                                  <Typography variant="h6">{region.totalCapacity || 0}</Typography>
                                </Grid>
                                <Grid size={6}>
                                  <Typography variant="caption" color="textSecondary">可用</Typography>
                                  <Typography variant="h6" color="success.main">{region.availableCapacity || 0}</Typography>
                                </Grid>
                              </Grid>
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="caption" color="textSecondary">利用率</Typography>
                                <LinearProgress
                                  variant="determinate"
                                  value={region.avgUtilizationRate || 0}
                                  color={getUtilizationColor(region.avgUtilizationRate || 0)}
                                  sx={{ mt: 0.5 }}
                                />
                                <Typography variant="body2" sx={{ mt: 0.5 }}>
                                  {Math.round(region.avgUtilizationRate || 0)}%
                                </Typography>
                              </Box>
                            </Paper>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* 调度策略 */}
          {tabValue === 1 && (
            <Grid container spacing={3}>
              {strategies.map((strategy) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={strategy.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      borderColor: strategy.isActive ? 'primary.main' : 'divider',
                      bgcolor: strategy.isActive ? 'action.selected' : 'background.paper'
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6">{strategy.name}</Typography>
                          <Typography variant="caption" color="textSecondary">{strategy.nameEn}</Typography>
                        </Box>
                        {strategy.isActive && (
                          <Chip label="当前策略" color="primary" size="small" />
                        )}
                      </Box>

                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        {strategy.description}
                      </Typography>

                      <Divider sx={{ my: 2 }} />

                      <Typography variant="caption" color="textSecondary">权重配置</Typography>
                      <Box sx={{ mt: 1 }}>
                        <Grid container spacing={1}>
                          <Grid size={6}>
                            <Typography variant="body2">性能: {(strategy.weights.performance * 100).toFixed(0)}%</Typography>
                            <LinearProgress variant="determinate" value={strategy.weights.performance * 100} color="primary" sx={{ height: 6 }} />
                          </Grid>
                          <Grid size={6}>
                            <Typography variant="body2">负载: {(strategy.weights.load * 100).toFixed(0)}%</Typography>
                            <LinearProgress variant="determinate" value={strategy.weights.load * 100} color="secondary" sx={{ height: 6 }} />
                          </Grid>
                          <Grid size={6}>
                            <Typography variant="body2">成本: {(strategy.weights.cost * 100).toFixed(0)}%</Typography>
                            <LinearProgress variant="determinate" value={strategy.weights.cost * 100} color="warning" sx={{ height: 6 }} />
                          </Grid>
                          {strategy.weights.prediction !== undefined && (
                            <Grid size={6}>
                              <Typography variant="body2">预测: {(strategy.weights.prediction * 100).toFixed(0)}%</Typography>
                              <LinearProgress variant="determinate" value={strategy.weights.prediction * 100} color="info" sx={{ height: 6 }} />
                            </Grid>
                          )}
                        </Grid>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* 调度历史 */}
          {tabValue === 2 && (
            <Card>
              <CardHeader
                title="调度历史"
                action={
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={fetchHistory}
                  >
                    刷新
                  </Button>
                }
              />
              <CardContent>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>时间</TableCell>
                        <TableCell>操作</TableCell>
                        <TableCell>详情</TableCell>
                        <TableCell>结果</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {history.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>
                            <Typography variant="body2">
                              {new Date(record.timestamp).toLocaleString('zh-CN')}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              icon={getActionIcon(record.action) as React.ReactElement}
                              label={getActionLabel(record.action)}
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                              {Object.entries(record.details).map(([key, value]) => (
                                <Chip
                                  key={key}
                                  label={`${key}: ${value}`}
                                  size="small"
                                  variant="outlined"
                                />
                              ))}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              icon={record.result === 'success' ? <CheckIcon /> : <ErrorIcon />}
                              label={record.result === 'success' ? '成功' : '失败'}
                              color={record.result === 'success' ? 'success' : 'error'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* 扩容/缩容对话框 */}
      <Dialog open={scaleDialogOpen} onClose={() => setScaleDialogOpen(false)}>
        <DialogTitle>{scaleType === 'up' ? '扩容' : '缩容'}GPU资源池</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>GPU类型</InputLabel>
            <Select
              value={scaleGpuType}
              label="GPU类型"
              onChange={(e) => setScaleGpuType(e.target.value)}
            >
              {getGpuTypes().map((gpu) => (
                <MenuItem key={gpu.name} value={gpu.name}>{gpu.name}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            margin="normal"
            label="数量"
            type="number"
            fullWidth
            value={scaleCount}
            onChange={(e) => setScaleCount(Math.max(1, Number(e.target.value)))}
            inputProps={{ min: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setScaleDialogOpen(false)}>取消</Button>
          <Button onClick={handleScale} variant="contained">
            {scaleType === 'up' ? '扩容' : '缩容'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GpuScheduling;