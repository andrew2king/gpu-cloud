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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Alert,
} from '@mui/material';
import {
  Apps as DeploymentIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  RestartAlt as RestartIcon,
  Tune as ScaleIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  PlayArrow as RunningIcon,
} from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { k8sService, K8sDeployment } from '../../services/k8sService';

const K8sDeploymentsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const clusterIdParam = searchParams.get('cluster');

  const [loading, setLoading] = useState(true);
  const [deployments, setDeployments] = useState<K8sDeployment[]>([]);
  const [selectedDeployment, setSelectedDeployment] = useState<K8sDeployment | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [scaleOpen, setScaleOpen] = useState(false);
  const [scaleValue, setScaleValue] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState<string>('all');
  const [clusterFilter, setClusterFilter] = useState<string>(clusterIdParam || 'all');
  const [tabValue, setTabValue] = useState(0);
  const [scaleLoading, setScaleLoading] = useState(false);
  const [restartLoading, setRestartLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchDeployments();
  }, [clusterIdParam]);

  const fetchDeployments = async () => {
    setLoading(true);
    try {
      const filter: any = {};
      if (namespaceFilter !== 'all') filter.namespace = namespaceFilter;
      if (clusterFilter !== 'all') filter.clusterId = clusterFilter;

      const data = await k8sService.getDeployments(filter);
      setDeployments(data);
    } catch (error) {
      console.error('Error fetching deployments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (deployment: K8sDeployment) => {
    setSelectedDeployment(deployment);
    setDetailOpen(true);
    setTabValue(0);
  };

  const handleScale = (deployment: K8sDeployment) => {
    setSelectedDeployment(deployment);
    setScaleValue(deployment.replicas);
    setScaleOpen(true);
  };

  const handleScaleConfirm = async () => {
    if (!selectedDeployment) return;

    setScaleLoading(true);
    try {
      const updated = await k8sService.scaleDeployment(selectedDeployment.id, scaleValue);
      setDeployments(prev => prev.map(d => d.id === updated.id ? updated : d));
      setSuccessMessage(`成功调整副本数为 ${scaleValue}`);
      setScaleOpen(false);
    } catch (error) {
      console.error('Error scaling deployment:', error);
    } finally {
      setScaleLoading(false);
    }
  };

  const handleRestart = async (deployment: K8sDeployment) => {
    setRestartLoading(true);
    try {
      await k8sService.restartDeployment(deployment.id);
      setSuccessMessage(`成功重启 Deployment ${deployment.name}`);
      fetchDeployments();
    } catch (error) {
      console.error('Error restarting deployment:', error);
    } finally {
      setRestartLoading(false);
    }
  };

  const getHealthStatus = (deployment: K8sDeployment) => {
    if (deployment.unavailableReplicas > 0) return 'error';
    if (deployment.readyReplicas < deployment.replicas) return 'warning';
    return 'success';
  };

  const getHealthIcon = (deployment: K8sDeployment) => {
    const status = getHealthStatus(deployment);
    switch (status) {
      case 'success':
        return <CheckIcon sx={{ color: 'success.main', fontSize: 18 }} />;
      case 'warning':
        return <WarningIcon sx={{ color: 'warning.main', fontSize: 18 }} />;
      case 'error':
        return <ErrorIcon sx={{ color: 'error.main', fontSize: 18 }} />;
      default:
        return <WarningIcon sx={{ color: 'warning.main', fontSize: 18 }} />;
    }
  };

  // 获取唯一命名空间列表
  const namespaces = ['all', ...Array.from(new Set(deployments.map(d => d.namespace)))];

  // 获取唯一集群列表
  const clusters = ['all', ...Array.from(new Set(deployments.map(d => d.clusterId)))];

  // 过滤 Deployments
  const filteredDeployments = deployments.filter(deployment => {
    const matchesSearch = deployment.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesNamespace = namespaceFilter === 'all' || deployment.namespace === namespaceFilter;
    const matchesCluster = clusterFilter === 'all' || deployment.clusterId === clusterFilter;
    return matchesSearch && matchesNamespace && matchesCluster;
  });

  // 统计数据
  const stats = {
    total: deployments.length,
    healthy: deployments.filter(d => getHealthStatus(d) === 'success').length,
    updating: deployments.filter(d => getHealthStatus(d) === 'warning').length,
    unhealthy: deployments.filter(d => getHealthStatus(d) === 'error').length,
    totalReplicas: deployments.reduce((sum, d) => sum + d.replicas, 0),
    totalReady: deployments.reduce((sum, d) => sum + d.readyReplicas, 0),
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
      {/* 成功消息 */}
      {successMessage && (
        <Alert
          severity="success"
          onClose={() => setSuccessMessage(null)}
          sx={{ mb: 2 }}
        >
          {successMessage}
        </Alert>
      )}

      {/* 页面标题 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Deployments 管理
          </Typography>
          <Typography variant="body2" color="textSecondary">
            管理应用部署和副本数
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchDeployments}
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
              <Typography color="textSecondary" variant="body2">总 Deployments</Typography>
              <Typography variant="h4">{stats.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">健康</Typography>
              <Typography variant="h4" color="success.main">{stats.healthy}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">更新中</Typography>
              <Typography variant="h4" color="warning.main">{stats.updating}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">异常</Typography>
              <Typography variant="h4" color="error.main">{stats.unhealthy}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">副本数</Typography>
              <Typography variant="h4">{stats.totalReady}/{stats.totalReplicas}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 过滤器 */}
      <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="搜索 Deployment 名称..."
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
      </Box>

      {/* Deployments 表格 */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>名称</TableCell>
              <TableCell>命名空间</TableCell>
              <TableCell>副本状态</TableCell>
              <TableCell>镜像</TableCell>
              <TableCell>策略</TableCell>
              <TableCell>年龄</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDeployments.map((deployment) => (
              <TableRow key={deployment.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {getHealthIcon(deployment)}
                    <Typography variant="body2" sx={{ ml: 1 }} fontWeight="medium">
                      {deployment.name}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={deployment.namespace} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">
                        {deployment.readyReplicas}/{deployment.replicas}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={(deployment.readyReplicas / deployment.replicas) * 100}
                        sx={{ width: 60, height: 6 }}
                        color={getHealthStatus(deployment)}
                      />
                    </Box>
                    {deployment.unavailableReplicas > 0 && (
                      <Typography variant="caption" color="error.main">
                        {deployment.unavailableReplicas} 不可用
                      </Typography>
                    )}
                    {deployment.updatedReplicas < deployment.replicas && deployment.updatedReplicas > 0 && (
                      <Typography variant="caption" color="warning.main">
                        {deployment.updatedReplicas} 已更新
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  {deployment.containers.map((container: any) => (
                    <Typography
                      key={container.name}
                      variant="body2"
                      sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {container.image}
                    </Typography>
                  ))}
                </TableCell>
                <TableCell>
                  <Chip label={deployment.strategy} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{deployment.age}m</Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton size="small" onClick={() => handleViewDetail(deployment)}>
                      <ViewIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleScale(deployment)}
                    >
                      <ScaleIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="warning"
                      onClick={() => handleRestart(deployment)}
                      disabled={restartLoading}
                    >
                      <RestartIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Deployment 详情弹窗 */}
      <Dialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Deployment 详情: {selectedDeployment?.name}
        </DialogTitle>
        <DialogContent>
          {selectedDeployment && (
            <Box>
              <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                <Tab label="基本信息" />
                <Tab label="容器" />
                <Tab label="条件" />
                <Tab label="事件" />
              </Tabs>

              <Box sx={{ mt: 2 }}>
                {tabValue === 0 && (
                  <Grid container spacing={2}>
                    <Grid size={6}>
                      <Typography variant="subtitle2">命名空间</Typography>
                      <Typography>{selectedDeployment.namespace}</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">副本数</Typography>
                      <Typography>
                        期望: {selectedDeployment.replicas},
                        就绪: {selectedDeployment.readyReplicas},
                        可用: {selectedDeployment.availableReplicas}
                      </Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">更新策略</Typography>
                      <Typography>{selectedDeployment.strategy}</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">已更新副本</Typography>
                      <Typography>{selectedDeployment.updatedReplicas}</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">年龄</Typography>
                      <Typography>{selectedDeployment.age} 分钟</Typography>
                    </Grid>
                    <Grid size={6}>
                      <Typography variant="subtitle2">创建时间</Typography>
                      <Typography>
                        {new Date(selectedDeployment.createdAt).toLocaleString()}
                      </Typography>
                    </Grid>
                  </Grid>
                )}

                {tabValue === 1 && (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>名称</TableCell>
                          <TableCell>镜像</TableCell>
                          <TableCell>端口</TableCell>
                          <TableCell>资源请求</TableCell>
                          <TableCell>资源限制</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedDeployment.containers.map((container: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell>{container.name}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {container.image}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              {container.ports?.map((port: any) => (
                                <Typography key={port} variant="body2">{port}</Typography>
                              )) || '-'}
                            </TableCell>
                            <TableCell>
                              {container.resources?.requests ? (
                                <Typography variant="body2">
                                  CPU: {container.resources.requests.cpu},
                                  Mem: {container.resources.requests.memory}
                                </Typography>
                              ) : '-'}
                            </TableCell>
                            <TableCell>
                              {container.resources?.limits ? (
                                <Typography variant="body2">
                                  CPU: {container.resources.limits.cpu},
                                  Mem: {container.resources.limits.memory}
                                </Typography>
                              ) : '-'}
                            </TableCell>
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
                          <TableCell>状态</TableCell>
                          <TableCell>原因</TableCell>
                          <TableCell>消息</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedDeployment.conditions.map((condition: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell>{condition.type}</TableCell>
                            <TableCell>
                              <Chip
                                label={condition.status}
                                size="small"
                                color={condition.status === 'True' ? 'success' : 'warning'}
                              />
                            </TableCell>
                            <TableCell>{condition.reason || '-'}</TableCell>
                            <TableCell>{condition.message || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {tabValue === 3 && (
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
                        {selectedDeployment.events.map((event: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell>
                              <Chip
                                label={event.type}
                                size="small"
                                color={event.type === 'Normal' ? 'success' : 'warning'}
                              />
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
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>关闭</Button>
          <Button
            variant="outlined"
            startIcon={<ScaleIcon />}
            onClick={() => {
              setDetailOpen(false);
              handleScale(selectedDeployment!);
            }}
          >
            调整副本
          </Button>
          <Button
            variant="outlined"
            color="warning"
            startIcon={<RestartIcon />}
            onClick={() => {
              setDetailOpen(false);
              handleRestart(selectedDeployment!);
            }}
          >
            重启
          </Button>
        </DialogActions>
      </Dialog>

      {/* 副本数调整弹窗 */}
      <Dialog
        open={scaleOpen}
        onClose={() => setScaleOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          调整副本数: {selectedDeployment?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
              当前副本数: {selectedDeployment?.replicas}
            </Typography>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              新副本数: {scaleValue}
            </Typography>
            <Slider
              value={scaleValue}
              onChange={(e, v) => setScaleValue(v as number)}
              min={0}
              max={20}
              marks={[
                { value: 0, label: '0' },
                { value: 5, label: '5' },
                { value: 10, label: '10' },
                { value: 15, label: '15' },
                { value: 20, label: '20' },
              ]}
              step={1}
              valueLabelDisplay="auto"
            />
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              设置为 0 将暂停所有 Pods
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setScaleOpen(false)}>取消</Button>
          <Button
            variant="contained"
            onClick={handleScaleConfirm}
            disabled={scaleLoading}
          >
            {scaleLoading ? '调整中...' : '确认调整'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default K8sDeploymentsPage;