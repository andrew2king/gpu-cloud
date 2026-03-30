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
  LinearProgress,
  Button,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Dns as ClusterIcon,
  Memory as NodeIcon,
  Storage as StorageIcon,
  Cloud as PodIcon,
  Settings as ServiceIcon,
  Add as AddIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { k8sService, K8sCluster, K8sNodePool } from '../../services/k8sService';

const K8sOverview: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [clusters, setClusters] = useState<K8sCluster[]>([]);
  const [nodePools, setNodePools] = useState<K8sNodePool[]>([]);
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);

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
      if (clusterData.length > 0) {
        setSelectedCluster(clusterData[0].id);
      }
    } catch (error) {
      console.error('Error fetching K8S data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <CheckIcon sx={{ color: 'success.main' }} />;
      case 'error':
        return <ErrorIcon sx={{ color: 'error.main' }} />;
      default:
        return <WarningIcon sx={{ color: 'warning.main' }} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'success';
      case 'error': return 'error';
      default: return 'warning';
    }
  };

  // 计算统计数据
  const getStats = () => {
    const totalNodes = clusters.reduce((sum, c) => sum + c.nodeCount, 0);
    const totalGpuNodes = clusters.reduce((sum, c) => sum + c.gpuNodeCount, 0);
    const totalGpus = clusters.reduce((sum, c) => sum + c.totalGpuCapacity, 0);
    const runningClusters = clusters.filter(c => c.status === 'running').length;

    return { totalNodes, totalGpuNodes, totalGpus, runningClusters };
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  const stats = getStats();

  return (
    <Box>
      {/* 页面标题 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Kubernetes 集群
          </Typography>
          <Typography variant="body2" color="textSecondary">
            管理 GPU 集群和容器工作负载
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip label="DEMO 模式" color="primary" size="small" />
        </Box>
      </Box>

      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}>
                  <ClusterIcon />
                </Avatar>
                <Typography color="textSecondary" variant="body2">
                  集群数量
                </Typography>
              </Box>
              <Typography variant="h3">{clusters.length}</Typography>
              <Typography variant="caption" color="success.main">
                {stats.runningClusters} 个运行中
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 1 }}>
                  <NodeIcon />
                </Avatar>
                <Typography color="textSecondary" variant="body2">
                  计算节点
                </Typography>
              </Box>
              <Typography variant="h3">{stats.totalNodes}</Typography>
              <Typography variant="caption" color="textSecondary">
                {stats.totalGpuNodes} 个 GPU 节点
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 1 }}>
                  <StorageIcon />
                </Avatar>
                <Typography color="textSecondary" variant="body2">
                  GPU 容量
                </Typography>
              </Box>
              <Typography variant="h3">{stats.totalGpus}</Typography>
              <Typography variant="caption" color="textSecondary">
                总 GPU 数量
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 1 }}>
                  <PodIcon />
                </Avatar>
                <Typography color="textSecondary" variant="body2">
                  节点池
                </Typography>
              </Box>
              <Typography variant="h3">{nodePools.length}</Typography>
              <Typography variant="caption" color="textSecondary">
                GPU 节点池
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 集群列表 */}
      <Grid container spacing={3}>
        {clusters.map((cluster) => {
          const clusterPools = nodePools.filter(p => p.clusterId === cluster.id);
          const totalGpuInCluster = clusterPools.reduce((sum, p) => sum + p.totalGpuCount, 0);

          return (
            <Grid size={12} key={cluster.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <ClusterIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                      <Box>
                        <Typography variant="h5">{cluster.name}</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Chip
                            icon={getStatusIcon(cluster.status)}
                            label={cluster.status}
                            color={getStatusColor(cluster.status) as any}
                            size="small"
                          />
                          <Typography variant="caption" color="textSecondary">
                            {cluster.version}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            • {cluster.region.displayName}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => navigate(`/k8s/pods?cluster=${cluster.id}`)}
                      >
                        Pods
                      </Button>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => navigate(`/k8s/deployments?cluster=${cluster.id}`)}
                      >
                        Deployments
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<AddIcon />}
                      >
                        部署应用
                      </Button>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* 集群资源概览 */}
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper variant="outlined" sx={{ p: 1.5 }}>
                        <Typography variant="caption" color="textSecondary">节点</Typography>
                        <Typography variant="h6">{cluster.nodeCount}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {cluster.gpuNodeCount} GPU 节点
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper variant="outlined" sx={{ p: 1.5 }}>
                        <Typography variant="caption" color="textSecondary">GPU 容量</Typography>
                        <Typography variant="h6">{cluster.totalGpuCapacity}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {clusterPools.length} 节点池
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper variant="outlined" sx={{ p: 1.5 }}>
                        <Typography variant="caption" color="textSecondary">CPU</Typography>
                        <Typography variant="h6">{cluster.cpuCapacity} 核</Typography>
                      </Paper>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper variant="outlined" sx={{ p: 1.5 }}>
                        <Typography variant="caption" color="textSecondary">内存</Typography>
                        <Typography variant="h6">{cluster.memoryCapacity} GB</Typography>
                      </Paper>
                    </Grid>
                  </Grid>

                  {/* 节点池信息 */}
                  {clusterPools.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>GPU 节点池</Typography>
                      <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>名称</TableCell>
                              <TableCell>GPU 类型</TableCell>
                              <TableCell>节点数</TableCell>
                              <TableCell>GPU 总数</TableCell>
                              <TableCell>自动伸缩</TableCell>
                              <TableCell>状态</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {clusterPools.map((pool) => (
                              <TableRow key={pool.id}>
                                <TableCell>{pool.name}</TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <NodeIcon sx={{ fontSize: 16, mr: 0.5, color: 'primary.main' }} />
                                    {pool.gpuType.name}
                                  </Box>
                                </TableCell>
                                <TableCell>{pool.nodeCount}</TableCell>
                                <TableCell>{pool.totalGpuCount}</TableCell>
                                <TableCell>
                                  <Chip
                                    label={pool.autoscaling.enabled ? `${pool.autoscaling.minNodes}-${pool.autoscaling.maxNodes}` : '禁用'}
                                    size="small"
                                    color={pool.autoscaling.enabled ? 'primary' : 'default'}
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={pool.status}
                                    size="small"
                                    color={getStatusColor(pool.status) as any}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  )}

                  {/* 命名空间 */}
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>命名空间</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {cluster.namespaces.map((ns) => (
                        <Chip key={ns} label={ns} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default K8sOverview;