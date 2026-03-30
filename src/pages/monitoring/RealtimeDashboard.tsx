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
  LinearProgress,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Speed as SpeedIcon,
  Thermostat as TempIcon,
  Memory as MemoryIcon,
  Power as PowerIcon,
  ShowChart as ChartIcon,
  Refresh as RefreshIcon,
  Cloud as ClusterIcon,
  Search as SearchIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { k8sService } from '../../services/k8sService';
import { mockDataService } from '../../mock';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const RealtimeDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [gpuMetrics, setGpuMetrics] = useState<any[]>([]);
  const [podMetrics, setPodMetrics] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [clusterFilter, setClusterFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [timeRange, setTimeRange] = useState<string>('15m');

  // 图表数据
  const [chartData, setChartData] = useState<any>({
    gpuUtilization: { labels: [], data: [] },
    memoryUtilization: { labels: [], data: [] },
    temperature: { labels: [], data: [] },
  });

  useEffect(() => {
    fetchData();
    // 每 10 秒刷新一次
    const interval = setInterval(() => {
      refreshMetrics();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await mockDataService.initialize();
      mockDataService.updateGpuMetrics();
      mockDataService.updatePodMetrics();

      const gpuData = mockDataService.getGpuInstances();
      const podData = await k8sService.getPods();
      const alertData = mockDataService.getAlerts();

      setGpuMetrics(gpuData.map((g: any) => ({
        id: g.id,
        name: g.name,
        gpuType: g.gpuType.name,
        region: g.region.displayName,
        status: g.status,
        gpuUtilization: g.metrics.gpuUtilization,
        memoryUtilization: g.metrics.memoryUtilization,
        temperature: g.metrics.temperature,
        powerConsumption: g.metrics.powerConsumption,
        clockSpeed: g.metrics.clockSpeed,
        throughput: g.metrics.throughthrough || g.metrics.throughput,
      })));

      setPodMetrics(podData.map(p => ({
        id: p.id,
        name: p.name,
        namespace: p.namespace,
        status: p.status,
        gpuAllocated: p.gpuAllocated,
        gpuUsage: p.gpuUsage,
        cpuUsage: p.cpuUsage,
        memoryUsage: p.memoryUsage,
      })));

      setAlerts(alertData);

      // 初始化图表数据
      initChartData(gpuData);
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshMetrics = async () => {
    setRefreshing(true);
    try {
      mockDataService.updateGpuMetrics();
      mockDataService.updatePodMetrics();

      const gpuData = mockDataService.getGpuInstances();
      const podData = await k8sService.getPods();
      const alertData = mockDataService.getAlerts();

      setGpuMetrics(gpuData.map((g: any) => ({
        id: g.id,
        name: g.name,
        gpuType: g.gpuType.name,
        region: g.region.displayName,
        status: g.status,
        gpuUtilization: g.metrics.gpuUtilization,
        memoryUtilization: g.metrics.memoryUtilization,
        temperature: g.metrics.temperature,
        powerConsumption: g.metrics.powerConsumption,
        clockSpeed: g.metrics.clockSpeed,
        throughput: g.metrics.throughput,
      })));

      setPodMetrics(podData.map(p => ({
        id: p.id,
        name: p.name,
        namespace: p.namespace,
        status: p.status,
        gpuAllocated: p.gpuAllocated,
        gpuUsage: p.gpuUsage,
        cpuUsage: p.cpuUsage,
        memoryUsage: p.memoryUsage,
      })));

      setAlerts(alertData);
      updateChartData(gpuData);
    } catch (error) {
      console.error('Error refreshing metrics:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const initChartData = (gpuData: any[]) => {
    const now = new Date();
    const labels = [];
    for (let i = 15; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60000);
      labels.push(time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }));
    }

    const avgGpuUtil = gpuData.length > 0
      ? gpuData.reduce((sum: number, g: any) => sum + g.metrics.gpuUtilization, 0) / gpuData.length
      : 0;
    const avgMemUtil = gpuData.length > 0
      ? gpuData.reduce((sum: number, g: any) => sum + g.metrics.memoryUtilization, 0) / gpuData.length
      : 0;
    const avgTemp = gpuData.length > 0
      ? gpuData.reduce((sum: number, g: any) => sum + g.metrics.temperature, 0) / gpuData.length
      : 0;

    setChartData({
      gpuUtilization: {
        labels,
        data: labels.map(() => avgGpuUtil + (Math.random() - 0.5) * 10),
      },
      memoryUtilization: {
        labels,
        data: labels.map(() => avgMemUtil + (Math.random() - 0.5) * 10),
      },
      temperature: {
        labels,
        data: labels.map(() => avgTemp + (Math.random() - 0.5) * 5),
      },
    });
  };

  const updateChartData = (gpuData: any[]) => {
    const now = new Date();
    const newLabel = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    const avgGpuUtil = gpuData.length > 0
      ? gpuData.reduce((sum: number, g: any) => sum + g.metrics.gpuUtilization, 0) / gpuData.length
      : 0;
    const avgMemUtil = gpuData.length > 0
      ? gpuData.reduce((sum: number, g: any) => sum + g.metrics.memoryUtilization, 0) / gpuData.length
      : 0;
    const avgTemp = gpuData.length > 0
      ? gpuData.reduce((sum: number, g: any) => sum + g.metrics.temperature, 0) / gpuData.length
      : 0;

    setChartData((prev: any) => ({
      gpuUtilization: {
        labels: [...prev.gpuUtilization.labels.slice(1), newLabel],
        data: [...prev.gpuUtilization.data.slice(1), avgGpuUtil],
      },
      memoryUtilization: {
        labels: [...prev.memoryUtilization.labels.slice(1), newLabel],
        data: [...prev.memoryUtilization.data.slice(1), avgMemUtil],
      },
      temperature: {
        labels: [...prev.temperature.labels.slice(1), newLabel],
        data: [...prev.temperature.data.slice(1), avgTemp],
      },
    }));
  };

  // 统计数据
  const stats = {
    totalGpus: gpuMetrics.length,
    avgGpuUtil: gpuMetrics.length > 0
      ? gpuMetrics.reduce((sum, g) => sum + g.gpuUtilization, 0) / gpuMetrics.length
      : 0,
    avgMemoryUtil: gpuMetrics.length > 0
      ? gpuMetrics.reduce((sum, g) => sum + g.memoryUtilization, 0) / gpuMetrics.length
      : 0,
    avgTemperature: gpuMetrics.length > 0
      ? gpuMetrics.reduce((sum, g) => sum + g.temperature, 0) / gpuMetrics.length
      : 0,
    highTempGpus: gpuMetrics.filter(g => g.temperature > 80).length,
    criticalAlerts: alerts.filter(a => a.severity === 'critical').length,
    warningAlerts: alerts.filter(a => a.severity === 'warning').length,
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'error';
      case 'warning': return 'warning';
      default: return 'info';
    }
  };

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <ErrorIcon />;
      case 'warning': return <WarningIcon />;
      default: return <CheckIcon />;
    }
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
            实时监控仪表板
          </Typography>
          <Typography variant="body2" color="textSecondary">
            GPU 和 Pod 实时性能指标监控
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {refreshing && <CircularProgress size={20} />}
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={refreshMetrics}
            disabled={refreshing}
          >
            刷新
          </Button>
          <Chip label="DEMO 模式" color="primary" size="small" />
          <Typography variant="caption" color="textSecondary">
            每 10 秒自动刷新
          </Typography>
        </Box>
      </Box>

      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">GPU 平均利用率</Typography>
              <Typography variant="h4" color="primary">
                {stats.avgGpuUtil.toFixed(1)}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={stats.avgGpuUtil}
                sx={{ mt: 1, height: 8 }}
                color={stats.avgGpuUtil > 80 ? 'error' : 'primary'}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">内存利用率</Typography>
              <Typography variant="h4" color="secondary">
                {stats.avgMemoryUtil.toFixed(1)}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={stats.avgMemoryUtil}
                sx={{ mt: 1, height: 8 }}
                color="secondary"
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">平均温度</Typography>
              <Typography variant="h4" color={stats.avgTemperature > 70 ? 'error' : 'success'}>
                {stats.avgTemperature.toFixed(1)}°C
              </Typography>
              {stats.highTempGpus > 0 && (
                <Typography variant="caption" color="error.main">
                  {stats.highTempGpus} GPU 过热
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">严重告警</Typography>
              <Typography variant="h4" color="error.main">
                {stats.criticalAlerts}
              </Typography>
              <Typography variant="caption" color="warning.main">
                {stats.warningAlerts} 个警告
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">监控 GPU</Typography>
              <Typography variant="h4">{stats.totalGpus}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 图表 */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                <SpeedIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                GPU 利用率趋势
              </Typography>
              <Box sx={{ height: 200 }}>
                <Line
                  data={{
                    labels: chartData.gpuUtilization.labels,
                    datasets: [{
                      label: '利用率 (%)',
                      data: chartData.gpuUtilization.data,
                      borderColor: '#1976d2',
                      backgroundColor: 'rgba(25, 118, 210, 0.1)',
                      fill: true,
                      tension: 0.4,
                    }],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { min: 0, max: 100 },
                    },
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                <MemoryIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                内存利用率趋势
              </Typography>
              <Box sx={{ height: 200 }}>
                <Line
                  data={{
                    labels: chartData.memoryUtilization.labels,
                    datasets: [{
                      label: '利用率 (%)',
                      data: chartData.memoryUtilization.data,
                      borderColor: '#dc004e',
                      backgroundColor: 'rgba(220, 0, 78, 0.1)',
                      fill: true,
                      tension: 0.4,
                    }],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { min: 0, max: 100 },
                    },
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                <TempIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                温度趋势
              </Typography>
              <Box sx={{ height: 200 }}>
                <Line
                  data={{
                    labels: chartData.temperature.labels,
                    datasets: [{
                      label: '温度 (°C)',
                      data: chartData.temperature.data,
                      borderColor: '#ff9800',
                      backgroundColor: 'rgba(255, 152, 0, 0.1)',
                      fill: true,
                      tension: 0.4,
                    }],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { min: 20, max: 100 },
                    },
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* GPU 实例详情 */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                GPU 实例性能
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>名称</TableCell>
                      <TableCell>GPU 类型</TableCell>
                      <TableCell>GPU 利用率</TableCell>
                      <TableCell>内存利用率</TableCell>
                      <TableCell>温度</TableCell>
                      <TableCell>功耗</TableCell>
                      <TableCell>吞吐量</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {gpuMetrics.map((gpu) => (
                      <TableRow key={gpu.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ bgcolor: 'primary.main', width: 24, height: 24, mr: 1 }}>
                              <SpeedIcon sx={{ fontSize: 14 }} />
                            </Avatar>
                            <Typography variant="body2">{gpu.name}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={gpu.gpuType} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">{gpu.gpuUtilization.toFixed(1)}%</Typography>
                            <LinearProgress
                              variant="determinate"
                              value={gpu.gpuUtilization}
                              sx={{ width: 60, height: 6 }}
                              color={gpu.gpuUtilization > 80 ? 'error' : 'primary'}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">{gpu.memoryUtilization.toFixed(1)}%</Typography>
                            <LinearProgress
                              variant="determinate"
                              value={gpu.memoryUtilization}
                              sx={{ width: 60, height: 6 }}
                              color="secondary"
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color={gpu.temperature > 80 ? 'error.main' : 'textPrimary'}
                          >
                            {gpu.temperature.toFixed(1)}°C
                          </Typography>
                        </TableCell>
                        <TableCell>{gpu.powerConsumption}W</TableCell>
                        <TableCell>{gpu.throughput?.toFixed(2) || '-'} TFLOPS</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* 告警列表 */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                最近告警
              </Typography>
              {alerts.length > 0 ? (
                <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {alerts.slice(0, 10).map((alert) => (
                    <Paper
                      key={alert.id}
                      variant="outlined"
                      sx={{
                        p: 2,
                        mb: 1,
                        bgcolor: alert.severity === 'critical' ? 'error.light' : 'warning.light',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        {getAlertIcon(alert.severity)}
                        <Typography variant="body2" fontWeight="medium" sx={{ ml: 1 }}>
                          {alert.name}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="textSecondary">
                        {alert.message}
                      </Typography>
                      <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mt: 1 }}>
                        {new Date(alert.timestamp).toLocaleString('zh-CN')}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CheckIcon sx={{ fontSize: 48, color: 'success.main' }} />
                  <Typography color="textSecondary">无告警</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RealtimeDashboard;