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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  LinearProgress,
  Menu,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Cloud as PodIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Description as LogIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  HourglassEmpty as PendingIcon,
  PlayArrow as RunningIcon,
  Stop as StoppedIcon,
} from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { k8sService, K8sPod } from '../../services/k8sService';

const PodsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const clusterIdParam = searchParams.get('cluster');

  const [loading, setLoading] = useState(true);
  const [pods, setPods] = useState<K8sPod[]>([]);
  const [selectedPod, setSelectedPod] = useState<K8sPod | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [logsOpen, setLogsOpen] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [clusterFilter, setClusterFilter] = useState<string>(clusterIdParam || 'all');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchPods();
  }, [clusterIdParam]);

  const fetchPods = async () => {
    setLoading(true);
    try {
      const filter: any = {};
      if (namespaceFilter !== 'all') filter.namespace = namespaceFilter;
      if (clusterFilter !== 'all') filter.clusterId = clusterFilter;
      if (statusFilter !== 'all') filter.status = statusFilter;

      const data = await k8sService.getPods(filter);
      setPods(data);
    } catch (error) {
      console.error('Error fetching pods:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (pod: K8sPod) => {
    setSelectedPod(pod);
    setDetailOpen(true);
    setTabValue(0);
  };

  const handleViewLogs = async (pod: K8sPod) => {
    setSelectedPod(pod);
    setLogsOpen(true);
    try {
      const logData = await k8sService.getPodLogs(pod.id, { tailLines: 100 });
      setLogs(logData);
    } catch (error) {
      console.error('Error fetching logs:', error);
      setLogs(['Failed to fetch logs']);
    }
  };

  const handleDeletePod = async (pod: K8sPod) => {
    try {
      await k8sService.deletePod(pod.id);
      fetchPods();
    } catch (error) {
      console.error('Error deleting pod:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <RunningIcon sx={{ color: 'success.main', fontSize: 18 }} />;
      case 'pending':
        return <PendingIcon sx={{ color: 'warning.main', fontSize: 18 }} />;
      case 'failed':
        return <ErrorIcon sx={{ color: 'error.main', fontSize: 18 }} />;
      case 'succeeded':
        return <CheckIcon sx={{ color: 'success.main', fontSize: 18 }} />;
      default:
        return <WarningIcon sx={{ color: 'warning.main', fontSize: 18 }} />;
    }
  };

  const getStatusColor = (status: string): 'success' | 'warning' | 'error' | 'default' => {
    switch (status) {
      case 'running': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'error';
      case 'succeeded': return 'success';
      default: return 'default';
    }
  };

  const getPhaseColor = (phase: string): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    switch (phase) {
      case 'Running': return 'success';
      case 'Pending': return 'warning';
      case 'Failed': return 'error';
      case 'Succeeded': return 'info';
      default: return 'default';
    }
  };

  // 获取唯一命名空间列表
  const namespaces = ['all', ...Array.from(new Set(pods.map(p => p.namespace)))];

  // 获取唯一集群列表
  const clusters = ['all', ...Array.from(new Set(pods.map(p => p.clusterId)))];

  // 过滤 Pods
  const filteredPods = pods.filter(pod => {
    const matchesSearch = pod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          pod.nodeName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesNamespace = namespaceFilter === 'all' || pod.namespace === namespaceFilter;
    const matchesCluster = clusterFilter === 'all' || pod.clusterId === clusterFilter;
    const matchesStatus = statusFilter === 'all' || pod.status === statusFilter;
    return matchesSearch && matchesNamespace && matchesCluster && matchesStatus;
  });

  // 统计数据
  const stats = {
    total: pods.length,
    running: pods.filter(p => p.status === 'running').length,
    pending: pods.filter(p => p.status === 'pending').length,
    failed: pods.filter(p => p.status === 'failed').length,
    gpuPods: pods.filter(p => p.gpuAllocated > 0).length,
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
            Pods 管理
          </Typography>
          <Typography variant="body2" color="textSecondary">
            查看和管理 Kubernetes Pod 容器组
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchPods}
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
              <Typography color="textSecondary" variant="body2">总 Pods</Typography>
              <Typography variant="h4">{stats.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">运行中</Typography>
              <Typography variant="h4" color="success.main">{stats.running}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">等待中</Typography>
              <Typography variant="h4" color="warning.main">{stats.pending}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">失败</Typography>
              <Typography variant="h4" color="error.main">{stats.failed}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">GPU Pods</Typography>
              <Typography variant="h4" color="info.main">{stats.gpuPods}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 过滤器 */}
      <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="搜索 Pod 名称..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>命名空间</InputLabel>
          <Select
            value={namespaceFilter}
            label="命名空间"
            onChange={(e) => setNamespaceFilter(e.target.value)}
          >
            {namespaces.map(ns => (
              <MenuItem key={ns} value={ns}>
                {ns === 'all' ? '全部' : ns}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>集群</InputLabel>
          <Select
            value={clusterFilter}
            label="集群"
            onChange={(e) => setClusterFilter(e.target.value)}
          >
            {clusters.map(c => (
              <MenuItem key={c} value={c}>
                {c === 'all' ? '全部' : c.substring(0, 8)}
              </MenuItem>
            ))}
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
            <MenuItem value="running">运行中</MenuItem>
            <MenuItem value="pending">等待中</MenuItem>
            <MenuItem value="failed">失败</MenuItem>
            <MenuItem value="succeeded">成功</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Pods 表格 */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>名称</TableCell>
              <TableCell>命名空间</TableCell>
              <TableCell>状态</TableCell>
              <TableCell>节点</TableCell>
              <TableCell>GPU</TableCell>
              <TableCell>CPU/内存</TableCell>
              <TableCell>重启次数</TableCell>
              <TableCell>年龄</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPods.map((pod) => (
              <TableRow key={pod.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {getStatusIcon(pod.status)}
                    <Box sx={{ ml: 1 }}>
                      <Typography variant="body2" fontWeight="medium">
                        {pod.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {pod.podIp}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={pod.namespace} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(pod.status)}
                    label={pod.status}
                    color={getStatusColor(pod.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">{pod.nodeName}</Typography>
                    <Typography variant="caption" color="textSecondary">
                      {pod.nodeIp}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  {pod.gpuAllocated > 0 ? (
                    <Box>
                      <Typography variant="body2" color="primary">
                        {pod.gpuAllocated} GPU
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        使用率: {pod.gpuUsage.toFixed(1)}%
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="textSecondary">-</Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {pod.cpuUsage.toFixed(1)}%
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {pod.memoryUsage.toFixed(1)}%
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={pod.restarts}
                    size="small"
                    color={pod.restarts > 0 ? 'warning' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{pod.age}m</Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton size="small" onClick={() => handleViewDetail(pod)}>
                      <ViewIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleViewLogs(pod)}>
                      <LogIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDeletePod(pod)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pod 详情弹窗 */}
      <Dialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Pod 详情: {selectedPod?.name}
        </DialogTitle>
        <DialogContent>
          {selectedPod && (
            <Box>
              <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                <Tab label="基本信息" />
                <Tab label="容器" />
                <Tab label="事件" />
                <Tab label="标签" />
              </Tabs>

              <Box sx={{ mt: 2 }}>
                {tabValue === 0 && (
                  <Grid container spacing={2}>
                    <Grid size={6}>
                      <Typography variant="subtitle2">命名空间</Typography>
                      <Typography>{selectedPod.namespace}</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">状态</Typography>
                      <Chip
                        label={selectedPod.phase}
                        color={getPhaseColor(selectedPod.phase)}
                        size="small"
                      />
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">节点</Typography>
                      <Typography>{selectedPod.nodeName} ({selectedPod.nodeIp})</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">Pod IP</Typography>
                      <Typography>{selectedPod.podIp}</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">GPU 分配</Typography>
                      <Typography>{selectedPod.gpuAllocated} GPU</Typography>
                      {selectedPod.gpuAllocated > 0 && (
                        <LinearProgress
                          variant="determinate"
                          value={selectedPod.gpuUsage}
                          sx={{ mt: 1 }}
                        />
                      )}
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">年龄</Typography>
                      <Typography>{selectedPod.age} 分钟</Typography>
                    </Grid>
                    {selectedPod.message && (
                      <Grid size={12}>
                        <Typography variant="subtitle2">消息</Typography>
                        <Typography color="textSecondary">{selectedPod.message}</Typography>
                      </Grid>
                    )}
                  </Grid>
                )}

                {tabValue === 1 && (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>名称</TableCell>
                          <TableCell>镜像</TableCell>
                          <TableCell>状态</TableCell>
                          <TableCell>端口</TableCell>
                          <TableCell>重启</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedPod.containers.map((container: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell>{container.name}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {container.image}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip label={container.status} size="small" color="success" />
                            </TableCell>
                            <TableCell>
                              {container.ports?.map((port: any) => (
                                <Typography key={port} variant="body2">{port}</Typography>
                              )) || '-'}
                            </TableCell>
                            <TableCell>{container.restartCount || 0}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {tabValue === 2 && (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>类型</TableCell>
                          <TableCell>原因</TableCell>
                          <TableCell>消息</TableCell>
                          <TableCell>次数</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedPod.events.map((event: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell>
                              <Chip label={event.type} size="small" color={event.type === 'Normal' ? 'success' : 'warning'} />
                            </TableCell>
                            <TableCell>{event.reason}</TableCell>
                            <TableCell>{event.message}</TableCell>
                            <TableCell>{event.count}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {tabValue === 3 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {Object.entries(selectedPod.labels).map(([key, value]) => (
                      <Chip
                        key={key}
                        label={`${key}: ${value}`}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>关闭</Button>
          <Button
            variant="outlined"
            startIcon={<LogIcon />}
            onClick={() => {
              setDetailOpen(false);
              handleViewLogs(selectedPod!);
            }}
          >
            查看日志
          </Button>
        </DialogActions>
      </Dialog>

      {/* 日志弹窗 */}
      <Dialog
        open={logsOpen}
        onClose={() => setLogsOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Pod 日志: {selectedPod?.name}
        </DialogTitle>
        <DialogContent>
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              bgcolor: '#1e1e1e',
              color: '#d4d4d4',
              fontFamily: 'monospace',
              fontSize: 12,
              maxHeight: 400,
              overflow: 'auto',
            }}
          >
            {logs.length > 0 ? (
              logs.map((log, idx) => (
                <Typography key={idx} sx={{ mb: 0.5, whiteSpace: 'pre-wrap' }}>
                  {log}
                </Typography>
              ))
            ) : (
              <Typography color="textSecondary">暂无日志</Typography>
            )}
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogsOpen(false)}>关闭</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PodsPage;