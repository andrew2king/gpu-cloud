import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem as SelectItem,
  Snackbar,
  Alert,
  Tooltip,
  LinearProgress,
  Divider,
  Badge,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  ListItemSecondaryAction
} from '@mui/material';
import {
  MoreVert,
  PlayArrow,
  Stop,
  Delete,
  Edit,
  Add,
  Refresh,
  History,
  CloudUpload,
  CheckCircle,
  Error,
  Info,
  Warning,
  Cancel,
  ExpandMore,
  ExpandLess,
  Visibility,
  Settings,
  Pending
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface Deployment {
  id: string;
  functionId: string;
  functionName: string;
  version: string;
  status: 'deploying' | 'active' | 'inactive' | 'failed';
  createdAt: string;
  updatedAt: string;
  memory: number;
  timeout: number;
  region: string;
  runtime: string;
  gpuType: string;
  gpuCount: number;
  invocations: number;
  errors: number;
  cost: number;
  logs: LogEntry[];
  deploymentProgress?: number; // 部署进度百分比 (0-100)
  deploymentSteps?: DeploymentStep[]; // 部署步骤详情
}

interface DeploymentStep {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  startTime?: string;
  endTime?: string;
  message?: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  message: string;
}

const mockDeployments: Deployment[] = [
  {
    id: 'dep-1',
    functionId: 'func-1',
    functionName: 'Image Processing',
    version: 'v1.2.3',
    status: 'active',
    createdAt: '2023-06-10 09:15:22',
    updatedAt: '2023-06-15 14:30:22',
    memory: 512,
    timeout: 30,
    region: 'us-west-1',
    runtime: 'Python 3.9',
    gpuType: 't4',
    gpuCount: 1,
    invocations: 1245,
    errors: 3,
    cost: 0.024,
    logs: [
      { id: 'log-1', timestamp: '2023-06-15 14:30:22', level: 'info', message: 'Function execution started' },
      { id: 'log-2', timestamp: '2023-06-15 14:30:23', level: 'info', message: 'Processing image: image123.jpg' },
      { id: 'log-3', timestamp: '2023-06-15 14:30:25', level: 'info', message: 'Image resized to 800x600' },
      { id: 'log-4', timestamp: '2023-06-15 14:30:26', level: 'info', message: 'Function execution completed successfully' }
    ]
  },
  {
    id: 'dep-2',
    functionId: 'func-2',
    functionName: 'ML Inference',
    version: 'v2.1.0',
    status: 'active',
    createdAt: '2023-06-05 11:30:45',
    updatedAt: '2023-06-15 13:45:11',
    memory: 1024,
    timeout: 60,
    region: 'us-west-1',
    runtime: 'Python 3.8',
    gpuType: 'v100',
    gpuCount: 1,
    invocations: 832,
    errors: 12,
    cost: 0.087,
    logs: [
      { id: 'log-5', timestamp: '2023-06-15 13:45:11', level: 'info', message: 'Loading model: resnet50' },
      { id: 'log-6', timestamp: '2023-06-15 13:45:13', level: 'info', message: 'Model loaded successfully' },
      { id: 'log-7', timestamp: '2023-06-15 13:45:15', level: 'warning', message: 'High memory usage detected: 85%' },
      { id: 'log-8', timestamp: '2023-06-15 13:45:18', level: 'info', message: 'Inference completed for input: data456' }
    ]
  },
  {
    id: 'dep-3',
    functionId: 'func-3',
    functionName: 'Data Transformer',
    version: 'v1.0.5',
    status: 'inactive',
    createdAt: '2023-05-28 14:22:33',
    updatedAt: '2023-06-14 09:15:33',
    memory: 2048,
    timeout: 300,
    region: 'us-east-1',
    runtime: 'Node.js 16',
    gpuType: 't4',
    gpuCount: 2,
    invocations: 421,
    errors: 5,
    cost: 0.156,
    logs: [
      { id: 'log-9', timestamp: '2023-06-14 09:15:33', level: 'info', message: 'Deployment stopped by user' }
    ]
  },
  {
    id: 'dep-4',
    functionId: 'func-4',
    functionName: 'Video Processor',
    version: 'v1.1.0',
    status: 'deploying',
    createdAt: '2023-06-13 16:22:45',
    updatedAt: '2023-06-13 16:22:45',
    memory: 4096,
    timeout: 600,
    region: 'eu-west-1',
    runtime: 'Python 3.10',
    gpuType: 'a100',
    gpuCount: 1,
    invocations: 0,
    errors: 0,
    cost: 0.342,
    deploymentProgress: 65,
    deploymentSteps: [
      { id: 'step-1', name: '验证函数配置', status: 'completed', startTime: '2023-06-13 16:22:45', endTime: '2023-06-13 16:22:50', message: '函数配置验证通过' },
      { id: 'step-2', name: '构建容器镜像', status: 'completed', startTime: '2023-06-13 16:22:50', endTime: '2023-06-13 16:25:33', message: '容器镜像构建成功' },
      { id: 'step-3', name: '上传镜像到仓库', status: 'completed', startTime: '2023-06-13 16:25:33', endTime: '2023-06-13 16:26:15', message: '镜像上传完成' },
      { id: 'step-4', name: '分配GPU资源', status: 'in_progress', startTime: '2023-06-13 16:26:15', message: '正在分配GPU资源...' },
      { id: 'step-5', name: '部署到GPU集群', status: 'pending', message: '等待GPU资源分配完成' },
      { id: 'step-6', name: '健康检查', status: 'pending', message: '等待部署完成' }
    ],
    logs: [
      { id: 'log-10', timestamp: '2023-06-13 16:22:45', level: 'info', message: 'Deployment initiated' },
      { id: 'log-11', timestamp: '2023-06-13 16:23:10', level: 'info', message: 'Building container image...' },
      { id: 'log-12', timestamp: '2023-06-13 16:25:33', level: 'info', message: 'Container image built successfully' },
      { id: 'log-13', timestamp: '2023-06-13 16:26:15', level: 'info', message: 'Deploying to GPU cluster...' }
    ]
  },
  {
    id: 'dep-5',
    functionId: 'func-5',
    functionName: 'Text Analyzer',
    version: 'v2.0.1',
    status: 'failed',
    createdAt: '2023-06-10 11:05:18',
    updatedAt: '2023-06-12 11:05:18',
    memory: 1024,
    timeout: 120,
    region: 'us-west-1',
    runtime: 'Python 3.9',
    gpuType: 't4',
    gpuCount: 1,
    invocations: 215,
    errors: 42,
    cost: 0.067,
    logs: [
      { id: 'log-14', timestamp: '2023-06-12 11:05:18', level: 'error', message: 'Deployment failed: Out of memory' },
      { id: 'log-15', timestamp: '2023-06-12 11:05:20', level: 'error', message: 'GPU allocation failed' }
    ]
  }
];

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`deployment-tabpanel-${index}`}
      aria-labelledby={`deployment-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Deployments: React.FC = () => {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [logsDialogOpen, setLogsDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });
  const [filter, setFilter] = useState('all');
  const [expandedLogs, setExpandedLogs] = useState<Record<string, boolean>>({});
  const [expandedProgress, setExpandedProgress] = useState<Record<string, boolean>>({});
  const [liveLogUpdates, setLiveLogUpdates] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      setLoading(true);
      // In a real app, this would be an API call
      setTimeout(() => {
        setDeployments(mockDeployments);
        setLoading(false);
      }, 1000);
    };

    fetchData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, deployment: Deployment) => {
    setAnchorEl(event.currentTarget);
    setSelectedDeployment(deployment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDeployment(null);
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteConfirm = () => {
    if (selectedDeployment) {
      // In a real app, this would be an API call
      setDeployments(deployments.filter(dep => dep.id !== selectedDeployment.id));
      setSnackbar({
        open: true,
        message: `Deployment "${selectedDeployment.functionName} v${selectedDeployment.version}" deleted successfully`,
        severity: 'success'
      });
    }
    setDeleteDialogOpen(false);
    setSelectedDeployment(null);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setSelectedDeployment(null);
  };

  const handleLogsClick = () => {
    setLogsDialogOpen(true);
    handleMenuClose();
  };

  const handleLogsClose = () => {
    setLogsDialogOpen(false);
    setSelectedDeployment(null);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const toggleLogExpansion = (deploymentId: string) => {
    setExpandedLogs(prev => ({
      ...prev,
      [deploymentId]: !prev[deploymentId]
    }));
  };

  const toggleProgressExpansion = (deploymentId: string) => {
    setExpandedProgress(prev => ({
      ...prev,
      [deploymentId]: !prev[deploymentId]
    }));
  };

  const toggleLiveLogUpdates = (deploymentId: string) => {
    setLiveLogUpdates(prev => ({
      ...prev,
      [deploymentId]: !prev[deploymentId]
    }));
  };

  // 模拟实时日志更新
  useEffect(() => {
    const deployingDeployments = deployments.filter(dep => dep.status === 'deploying');
    
    if (deployingDeployments.length === 0) return;
    
    const interval = setInterval(() => {
      setDeployments(prev => 
        prev.map(dep => {
          if (dep.status === 'deploying' && liveLogUpdates[dep.id] && dep.deploymentProgress !== undefined) {
            // 模拟进度增加
            const newProgress = Math.min(100, dep.deploymentProgress + Math.floor(Math.random() * 5));
            
            // 模拟新日志
            const newLog: LogEntry = {
              id: `log-${Date.now()}`,
              timestamp: new Date().toLocaleString(),
              level: 'info',
              message: `部署进度更新: ${newProgress}%`
            };
            
            // 更新部署步骤状态
            const updatedSteps = dep.deploymentSteps?.map(step => {
              if (step.status === 'in_progress' && Math.random() > 0.7) {
                return { ...step, status: 'completed' as const, endTime: new Date().toLocaleString() };
              }
              return step;
            }) || [];
            
            // 激活下一步骤
            const nextPendingStep = updatedSteps.find(step => step.status === 'pending');
            if (nextPendingStep) {
              const stepIndex = updatedSteps.findIndex(s => s.id === nextPendingStep.id);
              if (stepIndex !== -1) {
                updatedSteps[stepIndex] = { 
                  ...nextPendingStep, 
                  status: 'in_progress' as const, 
                  startTime: new Date().toLocaleString() 
                };
              }
            }
            
            // 检查是否所有步骤都已完成
            const allCompleted = updatedSteps.every(step => step.status === 'completed');
            const newStatus: 'deploying' | 'active' | 'inactive' | 'failed' = allCompleted ? 'active' : 'deploying';
            
            const updatedDeployment: Deployment = {
              ...dep,
              deploymentProgress: newProgress,
              status: newStatus,
              logs: [...dep.logs, newLog],
              deploymentSteps: updatedSteps
            };
            
            return updatedDeployment;
          }
          return dep;
        })
      );
    }, 3000);
    
    return () => clearInterval(interval);
  }, [deployments, liveLogUpdates]);

  const filteredDeployments = deployments.filter(dep => {
    if (filter === 'all') return true;
    return dep.status === filter;
  });

  const getStatusColor = (status: string): 'success' | 'default' | 'info' | 'error' | 'warning' | 'secondary' | 'primary' => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'deploying': return 'info';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle color="success" />;
      case 'inactive': return <Cancel color="disabled" />;
      case 'deploying': return <Refresh color="info" />;
      case 'failed': return <Error color="error" />;
      default: return <Info color="disabled" />;
    }
  };

  const getLogIcon = (level: string) => {
    switch (level) {
      case 'info': return <Info color="info" />;
      case 'warning': return <Warning color="warning" />;
      case 'error': return <Error color="error" />;
      default: return <Info color="disabled" />;
    }
  };

  const getStepStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle color="success" />;
      case 'in_progress': return <Refresh color="info" />;
      case 'failed': return <Error color="error" />;
      case 'pending': return <Pending color="disabled" />;
      default: return <Pending color="disabled" />;
    }
  };

  const getStepStatusColor = (status: string): 'success' | 'default' | 'info' | 'error' | 'warning' | 'secondary' | 'primary' => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'info';
      case 'failed': return 'error';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  const formatMemory = (memory: number) => {
    if (memory < 1024) return `${memory} MB`;
    return `${memory / 1024} GB`;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          函数部署
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            sx={{ mr: 2 }}
            onClick={() => {
              setLoading(true);
              setTimeout(() => {
                setDeployments(mockDeployments);
                setLoading(false);
              }, 1000);
            }}
          >
            刷新
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            component={Link}
            to="/serverless-gpu/create"
          >
            新建部署
          </Button>
        </Box>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="deployment tabs">
          <Tab label="所有部署" />
          <Tab label="活跃" />
          <Tab label="未激活" />
          <Tab label="部署中" />
          <Tab label="失败" />
        </Tabs>
      </Box>

      <Box sx={{ mb: 2 }}>
        <FormControl variant="outlined" size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="filter-label">按状态筛选</InputLabel>
          <Select
            labelId="filter-label"
            id="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            label="按状态筛选"
          >
            <SelectItem value="all">所有状态</SelectItem>
            <SelectItem value="active">活跃</SelectItem>
            <SelectItem value="inactive">未激活</SelectItem>
            <SelectItem value="deploying">部署中</SelectItem>
            <SelectItem value="failed">失败</SelectItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ width: '100%', mt: 4 }}>
          <LinearProgress />
          <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
            正在加载部署...
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredDeployments.map((deployment) => (
            <Grid size={12} key={deployment.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" component="div">
                        {deployment.functionName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">版本:</Typography>
                      <Typography variant="body1">{deployment.version}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {getStatusIcon(deployment.status)}
                      <Chip 
                        label={deployment.status === 'active' ? '活跃' : 
                               deployment.status === 'inactive' ? '未激活' :
                               deployment.status === 'deploying' ? '部署中' : '失败'} 
                        color={getStatusColor(deployment.status)}
                        size="small"
                        sx={{ ml: 1 }}
                      />
                    </Box>
                  </Box>
                  
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">运行时:</Typography>
                      <Typography variant="body1">{deployment.runtime}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">内存:</Typography>
                      <Typography variant="body1">{formatMemory(deployment.memory)}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">GPU:</Typography>
                      <Typography variant="body1">{deployment.gpuType} x {deployment.gpuCount}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">区域:</Typography>
                      <Typography variant="body1">{deployment.region}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">调用次数:</Typography>
                      <Typography variant="body1">{deployment.invocations.toLocaleString()}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">错误数:</Typography>
                      <Typography variant="body1" color={deployment.errors > 0 ? 'error' : 'inherit'}>
                        {deployment.errors}
                      </Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">成本:</Typography>
                      <Typography variant="body1">${deployment.cost.toFixed(3)}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">更新时间:</Typography>
                      <Typography variant="body1">{deployment.updatedAt}</Typography>
                    </Grid>
                  </Grid>
                  
                  {expandedLogs[deployment.id] && (
                    <Box sx={{ mt: 2 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Typography variant="subtitle2" gutterBottom>
                        最近日志
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, maxHeight: 200, overflow: 'auto' }}>
                        <List dense>
                          {deployment.logs.slice(-5).map((log) => (
                            <ListItem key={log.id}>
                              <ListItemAvatar>
                                <Avatar sx={{ width: 24, height: 24 }}>
                                  {getLogIcon(log.level)}
                                </Avatar>
                              </ListItemAvatar>
                              <ListItemText
                                primary={log.message}
                                secondary={log.timestamp}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    </Box>
                  )}
                  
                  {deployment.status === 'deploying' && deployment.deploymentProgress !== undefined && (
                    <Box sx={{ mt: 2 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="subtitle2">
                          部署进度
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {deployment.deploymentProgress}%
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={deployment.deploymentProgress} 
                        sx={{ mb: 2 }}
                      />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button 
                          size="small" 
                          startIcon={expandedProgress[deployment.id] ? <ExpandLess /> : <ExpandMore />}
                          onClick={() => toggleProgressExpansion(deployment.id)}
                        >
                          {expandedProgress[deployment.id] ? '隐藏详情' : '查看详情'}
                        </Button>
                        <Button 
                          size="small" 
                          variant={liveLogUpdates[deployment.id] ? "contained" : "outlined"}
                          onClick={() => toggleLiveLogUpdates(deployment.id)}
                        >
                          {liveLogUpdates[deployment.id] ? '停止实时更新' : '实时更新'}
                        </Button>
                      </Box>
                      
                      {expandedProgress[deployment.id] && deployment.deploymentSteps && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" gutterBottom>
                            部署步骤
                          </Typography>
                          <Paper variant="outlined" sx={{ p: 2, maxHeight: 300, overflow: 'auto' }}>
                            <List>
                              {deployment.deploymentSteps.map((step) => (
                                <ListItem key={step.id}>
                                  <ListItemAvatar>
                                    <Avatar sx={{ width: 24, height: 24 }}>
                                      {getStepStatusIcon(step.status)}
                                    </Avatar>
                                  </ListItemAvatar>
                                  <ListItemText
                                    primary={
                                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Typography variant="body2">{step.name}</Typography>
                                        <Chip 
                                          label={step.status === 'completed' ? '已完成' : 
                                                 step.status === 'in_progress' ? '进行中' :
                                                 step.status === 'failed' ? '失败' : '等待中'}
                                          color={getStepStatusColor(step.status)}
                                          size="small"
                                          sx={{ ml: 1 }}
                                        />
                                      </Box>
                                    }
                                    secondary={
                                      <Box>
                                        <Typography variant="caption" display="block">
                                          {step.message}
                                        </Typography>
                                        {step.startTime && (
                                          <Typography variant="caption" color="text.secondary">
                                            开始: {step.startTime}
                                            {step.endTime && ` | 结束: ${step.endTime}`}
                                          </Typography>
                                        )}
                                      </Box>
                                    }
                                  />
                                </ListItem>
                              ))}
                            </List>
                          </Paper>
                        </Box>
                      )}
                    </Box>
                  )}
                </CardContent>
                
                <CardActions>
                  <Button 
                    size="small" 
                    startIcon={<PlayArrow />}
                    disabled={deployment.status === 'active'}
                  >
                    {deployment.status === 'active' ? '运行中' : '启动'}
                  </Button>
                  <Button 
                    size="small" 
                    startIcon={<Stop />}
                    disabled={deployment.status !== 'active'}
                  >
                    停止
                  </Button>
                  <Button 
                    size="small" 
                    startIcon={expandedLogs[deployment.id] ? <ExpandLess /> : <ExpandMore />}
                    onClick={() => toggleLogExpansion(deployment.id)}
                  >
                    {expandedLogs[deployment.id] ? '隐藏日志' : '显示日志'}
                  </Button>
                  <IconButton 
                    aria-label="more"
                    aria-controls="deployment-menu"
                    aria-haspopup="true"
                    onClick={(e) => handleMenuClick(e, deployment)}
                  >
                    <MoreVert />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Menu
        id="deployment-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/deployments/${selectedDeployment?.id}`}>
          <Visibility sx={{ mr: 1 }} /> 查看详情
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/deployments/${selectedDeployment?.id}/edit`}>
          <Edit sx={{ mr: 1 }} /> 编辑
        </MenuItem>
        <MenuItem onClick={handleLogsClick}>
          <History sx={{ mr: 1 }} /> 查看所有日志
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/deployments/${selectedDeployment?.id}/metrics`}>
          <Settings sx={{ mr: 1 }} /> 查看指标
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <Delete sx={{ mr: 1 }} /> 删除
        </MenuItem>
      </Menu>

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          删除部署
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要删除部署 "{selectedDeployment?.functionName} v{selectedDeployment?.version}" 吗？此操作无法撤销。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>取消</Button>
          <Button onClick={handleDeleteConfirm} color="error" autoFocus>
            删除
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={logsDialogOpen}
        onClose={handleLogsClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          部署日志: {selectedDeployment?.functionName} v{selectedDeployment?.version}
        </DialogTitle>
        <DialogContent>
          <Paper variant="outlined" sx={{ p: 2, maxHeight: 400, overflow: 'auto' }}>
            <List dense>
              {selectedDeployment?.logs.map((log) => (
                <ListItem key={log.id}>
                  <ListItemAvatar>
                    <Avatar sx={{ width: 24, height: 24 }}>
                      {getLogIcon(log.level)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={log.message}
                    secondary={log.timestamp}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleLogsClose}>关闭</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Deployments;