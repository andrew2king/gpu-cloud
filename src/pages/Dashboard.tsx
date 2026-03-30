import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Button,
  Chip,
  Divider,
  Grid,
  Paper,
  LinearProgress,
} from '@mui/material';
import {
  Memory as GpuIcon,
  Cloud as ServerlessIcon,
  SmartToy as ModelIcon,
  AccountBalance as BillingIcon,
  Add as AddIcon,
  Dns as ClusterIcon,
  Public as RegionIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useLanguage } from '../utils/locales';
import { mockDataService } from '../mock';
import type { MockGpuResourcePool, MockK8sCluster } from '../mock/types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [gpuPools, setGpuPools] = useState<MockGpuResourcePool[]>([]);
  const [clusters, setClusters] = useState<MockK8sCluster[]>([]);
  const [usageData, setUsageData] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 初始化 Mock 数据
        await mockDataService.initialize();

        // 获取 GPU 资源池
        const pools = mockDataService.getGpuResourcePools();
        setGpuPools(pools);

        // 获取 K8S 集群
        const k8sClusters = mockDataService.getK8sClusters();
        setClusters(k8sClusters);

        // 生成使用趋势数据
        const trendData = generateTrendData();
        setUsageData(trendData);

        // 生成最近活动
        const activities = generateRecentActivity(pools, k8sClusters);
        setRecentActivity(activities);

        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const generateTrendData = () => {
    const data = [];
    for (let i = 7; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
        gpu: 10 + Math.floor(Math.random() * 20),
        serverless: 5 + Math.floor(Math.random() * 15),
        models: 2 + Math.floor(Math.random() * 8),
      });
    }
    return data;
  };

  const generateRecentActivity = (pools: MockGpuResourcePool[], clusters: MockK8sCluster[]) => {
    const activities: any[] = [];

    // 从 GPU 资源池添加活动
    pools.forEach(pool => {
      pool.gpuTypes.forEach(gt => {
        if (gt.instances && gt.instances.length > 0) {
          gt.instances.slice(0, 2).forEach((inst: any) => {
            activities.push({
              id: `gpu-${inst.id}`,
              type: 'gpu',
              name: inst.name,
              status: inst.status === 'running' ? '运行中' : inst.status === 'stopped' ? '已停止' : inst.status,
              region: pool.region.displayName,
              date: new Date().toLocaleString('zh-CN'),
            });
          });
        }
      });
    });

    // 从 K8S 集群添加活动
    clusters.forEach(cluster => {
      activities.push({
        id: `cluster-${cluster.id}`,
        type: 'cluster',
        name: cluster.name,
        status: cluster.status === 'running' ? '正常运行' : cluster.status,
        region: cluster.region.displayName,
        date: new Date().toLocaleString('zh-CN'),
      });
    });

    return activities.slice(0, 8);
  };

  // 计算统计数据
  const getStats = () => {
    const totalGpuCapacity = gpuPools.reduce((sum, p) => sum + p.totalGpuCapacity, 0);
    const totalGpuAvailable = gpuPools.reduce((sum, p) => sum + p.totalGpuAvailable, 0);
    const avgUtilization = gpuPools.length > 0
      ? gpuPools.reduce((sum, p) => sum + p.avgUtilizationRate, 0) / gpuPools.length
      : 0;

    const runningInstances = mockDataService.getGpuInstances({ status: 'running' }).length;
    const totalNodes = clusters.reduce((sum, c) => sum + c.nodeCount, 0);
    const totalGpuInClusters = clusters.reduce((sum, c) => sum + c.totalGpuCapacity, 0);

    return {
      totalGpuCapacity,
      totalGpuAvailable,
      avgUtilization: avgUtilization.toFixed(1),
      runningInstances,
      totalNodes,
      totalGpuInClusters,
      regionCount: gpuPools.length,
      clusterCount: clusters.length,
    };
  };

  const navigateToCreateGpu = () => {
    navigate('/gpu-rental/create');
  };

  const navigateToCreateServerless = () => {
    navigate('/serverless-gpu/create');
  };

  const navigateToDeployModel = () => {
    navigate('/model-services/deploy');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case '运行中':
      case '正常运行':
        return 'success';
      case '已停止':
        return 'default';
      case '创建中':
      case '启动中':
      case '停止中':
        return 'warning';
      case '错误':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const stats = getStats();

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          仪表盘
        </Typography>
        <Chip label="DEMO 模式" color="primary" size="small" />
      </Box>

      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <GpuIcon color="primary" sx={{ mr: 1, fontSize: 40 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    GPU 实例
                  </Typography>
                  <Typography variant="h4">
                    {stats.runningInstances}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    运行中
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={navigateToCreateGpu}
                  fullWidth
                >
                  创建实例
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <ClusterIcon color="secondary" sx={{ mr: 1, fontSize: 40 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    K8S 集群
                  </Typography>
                  <Typography variant="h4">
                    {stats.clusterCount}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {stats.totalNodes} 节点 / {stats.totalGpuInClusters} GPU
                  </Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Number(stats.avgUtilization)}
                sx={{ mt: 2, mb: 1 }}
              />
              <Typography variant="caption" color="textSecondary">
                平均利用率: {stats.avgUtilization}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <ServerlessIcon sx={{ mr: 1, fontSize: 40, color: '#9c27b0' }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Serverless GPU
                  </Typography>
                  <Typography variant="h4">
                    5
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    函数部署
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={navigateToCreateServerless}
                  fullWidth
                >
                  创建函数
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <RegionIcon sx={{ mr: 1, fontSize: 40, color: '#ff9800' }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    全球区域
                  </Typography>
                  <Typography variant="h4">
                    {stats.regionCount}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {stats.totalGpuAvailable}/{stats.totalGpuCapacity} GPU 可用
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* GPU 资源池概览 */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                GPU 资源池
              </Typography>
              <Grid container spacing={2}>
                {gpuPools.map(pool => (
                  <Grid size={{ xs: 12, sm: 6 }} key={pool.region.id}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="subtitle1">
                          {pool.region.displayName}
                        </Typography>
                        <Chip
                          label={`${pool.avgUtilizationRate}%`}
                          size="small"
                          color={pool.avgUtilizationRate > 80 ? 'error' : pool.avgUtilizationRate > 60 ? 'warning' : 'success'}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="textSecondary">
                          总容量: {pool.totalGpuCapacity}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          可用: {pool.totalGpuAvailable}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={pool.avgUtilizationRate}
                        color={pool.avgUtilizationRate > 80 ? 'error' : pool.avgUtilizationRate > 60 ? 'warning' : 'primary'}
                      />
                      <Box sx={{ mt: 1 }}>
                        {pool.gpuTypes.slice(0, 3).map(gt => (
                          <Typography key={gt.gpuType.id} variant="caption" display="block" color="textSecondary">
                            {gt.gpuType.name}: {gt.availableUnits}/{gt.totalUnits} 可用
                          </Typography>
                        ))}
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* GPU 类型分布 */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                GPU 类型分布
              </Typography>
              <Box sx={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'H100', value: 15 },
                        { name: 'A100', value: 35 },
                        { name: 'V100', value: 25 },
                        { name: 'T4', value: 25 },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                {['H100', 'A100', 'V100', 'T4'].map((name, index) => (
                  <Box key={name} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: COLORS[index], borderRadius: '50%', mr: 0.5 }} />
                    <Typography variant="caption">{name}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 使用趋势 */}
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                使用趋势
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="gpu" stroke="#1976d2" name="GPU" strokeWidth={2} />
                    <Line type="monotone" dataKey="serverless" stroke="#9c27b0" name="Serverless" strokeWidth={2} />
                    <Line type="monotone" dataKey="models" stroke="#ff9800" name="模型" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 最近活动 */}
        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                最近活动
              </Typography>
              <Box>
                {recentActivity.map((activity) => (
                  <Box key={activity.id} sx={{ py: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {activity.type === 'gpu' && <GpuIcon color="primary" sx={{ mr: 1 }} />}
                        {activity.type === 'cluster' && <ClusterIcon color="secondary" sx={{ mr: 1 }} />}
                        {activity.type === 'serverless' && <ServerlessIcon sx={{ mr: 1, color: '#9c27b0' }} />}
                        {activity.type === 'model' && <ModelIcon sx={{ mr: 1, color: '#ff9800' }} />}
                        <Box>
                          <Typography variant="body2">{activity.name}</Typography>
                          <Typography variant="caption" color="textSecondary">{activity.region}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Chip
                          label={activity.status}
                          color={getStatusColor(activity.status) as any}
                          size="small"
                          sx={{ mr: 1 }}
                        />
                        <Typography variant="caption" color="textSecondary">
                          {activity.date}
                        </Typography>
                      </Box>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};