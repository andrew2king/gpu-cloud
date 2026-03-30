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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  LinearProgress,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Memory as NodeIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  TrendingUp as ScaleUpIcon,
  TrendingDown as ScaleDownIcon,
} from '@mui/icons-material';
import { k8sService, K8sNodePool, K8sCluster } from '../../services/k8sService';

const NodePoolsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [clusters, setClusters] = useState<K8sCluster[]>([]);
  const [nodePools, setNodePools] = useState<K8sNodePool[]>([]);
  const [selectedPool, setSelectedPool] = useState<K8sNodePool | null>(null);
  const [scaleOpen, setScaleOpen] = useState(false);
  const [scaleValue, setScaleValue] = useState(1);
  const [scaleLoading, setScaleLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [clusterFilter, setClusterFilter] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [clusterData, poolData] = await Promise.all([
        k8sService.getClusters(),
        k8sService.getNodePools(),
      ]);
      setClusters(clusterData);
      setNodePools(poolData);
    } catch (error) {
      console.error('Error fetching node pools data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScale = (pool: K8sNodePool) => {
    setSelectedPool(pool);
    setScaleValue(pool.nodeCount);
    setScaleOpen(true);
  };

  const handleScaleConfirm = async () => {
    if (!selectedPool) return;

    setScaleLoading(true);
    // Mock: 直接更新本地数据
    setTimeout(() => {
      setNodePools(prev =>
        prev.map(p =>
          p.id === selectedPool.id
            ? {
                ...p,
                nodeCount: scaleValue,
                totalGpuCount: scaleValue * p.gpuPerNode,
              }
            : p
        )
      );
      setSuccessMessage(`节点池 ${selectedPool.name} 已调整为 ${scaleValue} 个节点`);
      setScaleOpen(false);
      setScaleLoading(false);
    }, 500);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <CheckIcon sx={{ color: 'success.main', fontSize: 18 }} />;
      case 'error':
        return <ErrorIcon sx={{ color: 'error.main', fontSize: 18 }} />;
      default:
        return <WarningIcon sx={{ color: 'warning.main', fontSize: 18 }} />;
    }
  };

  const getStatusColor = (status: string): 'success' | 'warning' | 'error' | 'default' => {
    switch (status) {
      case 'running': return 'success';
      case 'error': return 'error';
      default: return 'warning';
    }
  };

  // 获取唯一集群列表
  const clusterOptions = ['all', ...clusters.map(c => c.id)];

  // 过滤节点池
  const filteredPools = nodePools.filter(pool => {
    return clusterFilter === 'all' || pool.clusterId === clusterFilter;
  });

  // 统计数据
  const stats = {
    totalPools: nodePools.length,
    totalNodes: nodePools.reduce((sum, p) => sum + p.nodeCount, 0),
    totalGpus: nodePools.reduce((sum, p) => sum + p.totalGpuCount, 0),
    autoscalingPools: nodePools.filter(p => p.autoscaling.enabled).length,
    healthyPools: nodePools.filter(p => p.status === 'running').length,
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
            GPU 节点池管理
          </Typography>
          <Typography variant="body2" color="textSecondary">
            管理 Kubernetes GPU 节点池和自动伸缩
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchData}
          >
            刷新
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
          >
            创建节点池
          </Button>
          <Chip label="DEMO 模式" color="primary" size="small" />
        </Box>
      </Box>

      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">节点池</Typography>
              <Typography variant="h4">{stats.totalPools}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">计算节点</Typography>
              <Typography variant="h4" color="primary">{stats.totalNodes}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">GPU 总数</Typography>
              <Typography variant="h4" color="info.main">{stats.totalGpus}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">自动伸缩</Typography>
              <Typography variant="h4" color="success.main">{stats.autoscalingPools}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 2.4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">健康状态</Typography>
              <Typography variant="h4" color="success.main">{stats.healthyPools}/{stats.totalPools}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 过滤器 */}
      <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>集群</InputLabel>
          <Select
            value={clusterFilter}
            label="集群"
            onChange={(e) => setClusterFilter(e.target.value)}
          >
            {clusterOptions.map(c => (
              <MenuItem key={c} value={c}>
                {c === 'all' ? '全部集群' : clusters.find(cl => cl.id === c)?.name || c.substring(0, 8)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* 节点池表格 */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>节点池名称</TableCell>
              <TableCell>集群</TableCell>
              <TableCell>GPU 类型</TableCell>
              <TableCell>节点数</TableCell>
              <TableCell>GPU 总数</TableCell>
              <TableCell>自动伸缩</TableCell>
              <TableCell>状态</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPools.map((pool) => (
              <TableRow key={pool.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, mr: 1 }}>
                      <NodeIcon sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {pool.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {pool.gpuPerNode} GPU/节点
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={pool.clusterName}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <NodeIcon sx={{ fontSize: 16, mr: 0.5, color: 'primary.main' }} />
                    <Typography variant="body2">
                      {pool.gpuType.name}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="textSecondary">
                    {pool.gpuType.memory}GB
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">{pool.nodeCount}</Typography>
                    {pool.autoscaling.enabled && (
                      <Tooltip title={`伸缩范围: ${pool.autoscaling.minNodes}-${pool.autoscaling.maxNodes}`}>
                        <Chip
                          label={`${pool.autoscaling.minNodes}-${pool.autoscaling.maxNodes}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </Tooltip>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="primary" fontWeight="medium">
                    {pool.totalGpuCount}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Chip
                      label={pool.autoscaling.enabled ? '启用' : '禁用'}
                      size="small"
                      color={pool.autoscaling.enabled ? 'success' : 'default'}
                    />
                    {pool.autoscaling.enabled && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" color="textSecondary">
                          目标利用率: {pool.autoscaling.targetUtilization}%
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={pool.autoscaling.targetUtilization}
                          sx={{ mt: 0.5, height: 4 }}
                        />
                      </Box>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(pool.status)}
                    label={pool.status}
                    color={getStatusColor(pool.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="扩缩容">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleScale(pool)}
                      >
                        <ScaleUpIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="配置">
                      <IconButton size="small">
                        <SettingsIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="编辑">
                      <IconButton size="small">
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="删除">
                      <IconButton size="small" color="error">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 节点详情 */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>节点池详情</Typography>
        {filteredPools.map((pool) => (
          <Card key={`detail-${pool.id}`} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" fontWeight="medium">
                  {pool.name} - 节点列表
                </Typography>
                <Chip
                  label={`${pool.nodes.length} 个节点`}
                  size="small"
                  color="primary"
                />
              </Box>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>节点名称</TableCell>
                      <TableCell>状态</TableCell>
                      <TableCell>GPU 分配</TableCell>
                      <TableCell>CPU</TableCell>
                      <TableCell>内存</TableCell>
                      <TableCell>IP</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pool.nodes.map((node: any) => (
                      <TableRow key={node.id}>
                        <TableCell>{node.name}</TableCell>
                        <TableCell>
                          <Chip
                            label={node.status}
                            size="small"
                            color={node.status === 'Ready' ? 'success' : 'warning'}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">
                              {node.gpuAllocated}/{pool.gpuPerNode}
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={(node.gpuAllocated / pool.gpuPerNode) * 100}
                              sx={{ width: 60, height: 4 }}
                              color="primary"
                            />
                          </Box>
                        </TableCell>
                        <TableCell>{node.cpuCapacity} 核</TableCell>
                        <TableCell>{node.memoryCapacity} GB</TableCell>
                        <TableCell>{node.ip}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* 副本数调整弹窗 */}
      <Dialog
        open={scaleOpen}
        onClose={() => setScaleOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          调整节点数: {selectedPool?.name}
        </DialogTitle>
        <DialogContent>
          {selectedPool && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid size={6}>
                  <Typography variant="body2" color="textSecondary">
                    GPU 类型
                  </Typography>
                  <Typography variant="body1">
                    {selectedPool.gpuType.name} ({selectedPool.gpuType.memory}GB)
                  </Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="body2" color="textSecondary">
                    GPU/节点
                  </Typography>
                  <Typography variant="body1">
                    {selectedPool.gpuPerNode} GPU
                  </Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="body2" color="textSecondary">
                    当前节点数
                  </Typography>
                  <Typography variant="body1">
                    {selectedPool.nodeCount}
                  </Typography>
                </Grid>
                <Grid size={6}>
                  <Typography variant="body2" color="textSecondary">
                    当前 GPU 总数
                  </Typography>
                  <Typography variant="body1">
                    {selectedPool.totalGpuCount}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                新节点数: {scaleValue}
              </Typography>
              <Slider
                value={scaleValue}
                onChange={(e, v) => setScaleValue(v as number)}
                min={selectedPool.autoscaling.enabled ? selectedPool.autoscaling.minNodes : 1}
                max={selectedPool.autoscaling.enabled ? selectedPool.autoscaling.maxNodes : 20}
                step={1}
                valueLabelDisplay="auto"
                marks={
                  selectedPool.autoscaling.enabled
                    ? [
                        { value: selectedPool.autoscaling.minNodes, label: selectedPool.autoscaling.minNodes },
                        { value: selectedPool.autoscaling.maxNodes, label: selectedPool.autoscaling.maxNodes },
                      ]
                    : [
                        { value: 1, label: '1' },
                        { value: 10, label: '10' },
                        { value: 20, label: '20' },
                      ]
                }
              />

              <Box sx={{ mt: 2, p: 2, bgcolor: 'info.main', borderRadius: 1, color: 'white' }}>
                <Typography variant="body2">
                  预计 GPU 总数: {scaleValue * selectedPool.gpuPerNode} GPU
                </Typography>
              </Box>

              {selectedPool.autoscaling.enabled && scaleValue < selectedPool.autoscaling.minNodes && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  节点数低于自动伸缩最小值，伸缩功能将被暂停
                </Alert>
              )}
            </Box>
          )}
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

export default NodePoolsPage;