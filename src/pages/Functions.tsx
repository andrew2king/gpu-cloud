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
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem as SelectItem,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Snackbar,
  Tooltip,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  MoreVert,
  PlayArrow,
  Stop,
  Delete,
  Edit,
  Add,
  Code,
  Settings,
  Visibility,
  CloudUpload,
  Refresh,
  ExpandMore,
  ExpandLess,
  Memory,
  Speed,
  Timer,
  History
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface FunctionData {
  id: string;
  name: string;
  description: string;
  runtime: string;
  status: '活跃' | '未激活' | '部署中' | '错误';
  memory: number;
  timeout: number;
  lastInvoked: string;
  invocations: number;
  cost: number;
  region: string;
  endpoint: string;
  gpuType?: string;
  gpuCount?: number;
  gpuUtilization?: number;
  memoryUsage?: number;
  executionTime?: number;
}

const mockFunctions: FunctionData[] = [
  {
    id: 'func-1',
    name: '图像处理',
    description: '调整大小并优化图像以用于网络传输',
    runtime: 'Python 3.9',
    status: '活跃',
    memory: 512,
    timeout: 30,
    lastInvoked: '2023-06-15 14:30:22',
    invocations: 1245,
    cost: 0.024,
    region: 'us-west-1',
    endpoint: 'https://api.gpucloud.com/functions/image-processing',
    gpuType: 'NVIDIA T4',
    gpuCount: 1,
    gpuUtilization: 78,
    memoryUsage: 384,
    executionTime: 245
  },
  {
    id: 'func-2',
    name: '机器学习推理',
    description: '在GPU上运行机器学习模型推理',
    runtime: 'Python 3.8',
    status: '活跃',
    memory: 1024,
    timeout: 60,
    lastInvoked: '2023-06-15 13:45:11',
    invocations: 832,
    cost: 0.087,
    region: 'us-west-1',
    endpoint: 'https://api.gpucloud.com/functions/ml-inference',
    gpuType: 'NVIDIA V100',
    gpuCount: 2,
    gpuUtilization: 92,
    memoryUsage: 896,
    executionTime: 580
  },
  {
    id: 'func-3',
    name: '数据转换器',
    description: '转换和处理大型数据集',
    runtime: 'Node.js 16',
    status: '未激活',
    memory: 2048,
    timeout: 300,
    lastInvoked: '2023-06-14 09:15:33',
    invocations: 421,
    cost: 0.156,
    region: 'us-east-1',
    endpoint: 'https://api.gpucloud.com/functions/data-transformer',
    gpuType: 'NVIDIA T4',
    gpuCount: 1,
    gpuUtilization: 0,
    memoryUsage: 0,
    executionTime: 0
  },
  {
    id: 'func-4',
    name: '视频处理器',
    description: '处理和转码视频文件',
    runtime: 'Python 3.10',
    status: '部署中',
    memory: 4096,
    timeout: 600,
    lastInvoked: '2023-06-13 16:22:45',
    invocations: 78,
    cost: 0.342,
    region: 'eu-west-1',
    endpoint: 'https://api.gpucloud.com/functions/video-processor',
    gpuType: 'NVIDIA A10',
    gpuCount: 2,
    gpuUtilization: 45,
    memoryUsage: 2048,
    executionTime: 1200
  },
  {
    id: 'func-5',
    name: '文本分析器',
    description: '分析文本情感并提取实体',
    runtime: 'Python 3.9',
    status: '错误',
    memory: 1024,
    timeout: 120,
    lastInvoked: '2023-06-12 11:05:18',
    invocations: 215,
    cost: 0.067,
    region: 'us-west-1',
    endpoint: 'https://api.gpucloud.com/functions/text-analyzer',
    gpuType: 'NVIDIA T4',
    gpuCount: 1,
    gpuUtilization: 0,
    memoryUsage: 0,
    executionTime: 0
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
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Functions: React.FC = () => {
  const [functions, setFunctions] = useState<FunctionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedFunction, setSelectedFunction] = useState<FunctionData | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });
  const [filter, setFilter] = useState('all');
  const [expandedMetrics, setExpandedMetrics] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      setLoading(true);
      // In a real app, this would be an API call
      setTimeout(() => {
        setFunctions(mockFunctions);
        setLoading(false);
      }, 1000);
    };

    fetchData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, func: FunctionData) => {
    setAnchorEl(event.currentTarget);
    setSelectedFunction(func);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedFunction(null);
  };

  const toggleMetricsExpansion = (functionId: string) => {
    setExpandedMetrics(prev => ({
      ...prev,
      [functionId]: !prev[functionId]
    }));
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteConfirm = () => {
    if (selectedFunction) {
      // In a real app, this would be an API call
      setFunctions(functions.filter(func => func.id !== selectedFunction.id));
      setSnackbar({
        open: true,
        message: `函数 "${selectedFunction.name}" 删除成功`,
        severity: 'success'
      });
    }
    setDeleteDialogOpen(false);
    setSelectedFunction(null);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setSelectedFunction(null);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const filteredFunctions = functions.filter(func => {
    if (filter === 'all') return true;
    return func.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case '活跃': return 'success';
      case '未激活': return 'default';
      case '部署中': return 'info';
      case '错误': return 'error';
      default: return 'default';
    }
  };

  const formatMemory = (memory: number) => {
    if (memory < 1024) {
      return `${memory} MB`;
    }
    return `${(memory / 1024).toFixed(1)} GB`;
  };

  const formatUtilization = (utilization?: number) => {
    if (utilization === undefined) return 'N/A';
    return `${utilization}%`;
  };

  const formatTime = (time?: number) => {
    if (time === undefined) return 'N/A';
    if (time < 1000) {
      return `${time}ms`;
    }
    return `${(time / 1000).toFixed(2)}s`;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Serverless GPU
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            sx={{ mr: 2 }}
            onClick={() => {
              setLoading(true);
              setTimeout(() => {
                setFunctions(mockFunctions);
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
            创建函数
          </Button>
        </Box>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="function tabs">
          <Tab label="所有函数" />
          <Tab label="活跃" />
          <Tab label="未激活" />
          <Tab label="部署中" />
          <Tab label="错误" />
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
            <SelectItem value="活跃">活跃</SelectItem>
            <SelectItem value="未激活">未激活</SelectItem>
            <SelectItem value="部署中">部署中</SelectItem>
            <SelectItem value="错误">错误</SelectItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ width: '100%', mt: 4 }}>
          <LinearProgress />
          <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
            正在加载函数...
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredFunctions.map((func) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={func.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" component="div">
                      {func.name}
                    </Typography>
                    <Chip 
                      label={func.status} 
                      color={getStatusColor(func.status) as any}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {func.description}
                  </Typography>
                  
                  <Divider sx={{ my: 1.5 }} />
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">运行时:</Typography>
                      <Typography variant="body2">{func.runtime}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">内存:</Typography>
                      <Typography variant="body2">{formatMemory(func.memory)}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">超时:</Typography>
                      <Typography variant="body2">{func.timeout}s</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">地区:</Typography>
                      <Typography variant="body2">{func.region}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">调用次数:</Typography>
                      <Typography variant="body2">{func.invocations.toLocaleString()}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">成本:</Typography>
                      <Typography variant="body2">¥{func.cost.toFixed(3)}</Typography>
                    </Box>
                    
                    {func.gpuType && (
                      <Box sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">GPU配置:</Typography>
                          <Typography variant="body2">{func.gpuType} × {func.gpuCount}</Typography>
                        </Box>
                        
                        <Button
                          size="small"
                          onClick={() => toggleMetricsExpansion(func.id)}
                          sx={{ mt: 1, justifyContent: 'flex-start', p: 0 }}
                          endIcon={expandedMetrics[func.id] ? <ExpandLess /> : <ExpandMore />}
                        >
                          {expandedMetrics[func.id] ? '隐藏性能指标' : '显示性能指标'}
                        </Button>
                        
                        {expandedMetrics[func.id] && (
                          <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                            <Typography variant="subtitle2" sx={{ mb: 2 }}>GPU性能指标</Typography>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                              <Speed sx={{ mr: 1, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>GPU利用率:</Typography>
                              <Typography variant="body2" fontWeight="bold">
                                {formatUtilization(func.gpuUtilization)}
                              </Typography>
                              <Box sx={{ ml: 1, flexGrow: 1 }}>
                                <LinearProgress 
                                  variant="determinate" 
                                  value={func.gpuUtilization || 0} 
                                  color={func.gpuUtilization && func.gpuUtilization > 80 ? 'error' : func.gpuUtilization && func.gpuUtilization > 60 ? 'warning' : 'success'}
                                  sx={{ height: 6 }}
                                />
                              </Box>
                            </Box>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                              <Memory sx={{ mr: 1, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>内存使用:</Typography>
                              <Typography variant="body2" fontWeight="bold">
                                {formatMemory(func.memoryUsage || 0)}
                              </Typography>
                              <Box sx={{ ml: 1, flexGrow: 1 }}>
                                <LinearProgress 
                                  variant="determinate" 
                                  value={(func.memoryUsage || 0) / func.memory * 100} 
                                  color={(func.memoryUsage || 0) / func.memory > 0.8 ? 'error' : (func.memoryUsage || 0) / func.memory > 0.6 ? 'warning' : 'success'}
                                  sx={{ height: 6 }}
                                />
                              </Box>
                            </Box>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Timer sx={{ mr: 1, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>平均执行时间:</Typography>
                              <Typography variant="body2" fontWeight="bold">
                                {formatTime(func.executionTime)}
                              </Typography>
                            </Box>
                          </Box>
                        )}
                      </Box>
                    )}
                  </Box>
                </CardContent>
                
                <CardActions>
                  <Button 
                    size="small" 
                    startIcon={<PlayArrow />}
                    disabled={func.status === '活跃'}
                  >
                    {func.status === '活跃' ? '运行中' : '启动'}
                  </Button>
                  <Button 
                    size="small" 
                    startIcon={<Stop />}
                    disabled={func.status !== '活跃'}
                  >
                    停止
                  </Button>
                  <Button 
                    size="small" 
                    startIcon={<Code />}
                    component={Link}
                    to={`/serverless-gpu/functions/${func.id}/code`}
                  >
                    代码
                  </Button>
                  <IconButton 
                    aria-label="更多"
                    aria-controls="long-menu"
                    aria-haspopup="true"
                    onClick={(e) => handleMenuClick(e, func)}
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
        id="function-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${selectedFunction?.id}`}>
          <Visibility sx={{ mr: 1 }} /> 查看详情
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${selectedFunction?.id}/edit`}>
          <Edit sx={{ mr: 1 }} /> 编辑
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${selectedFunction?.id}/logs`}>
          <Settings sx={{ mr: 1 }} /> 查看日志
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${selectedFunction?.id}/deployments`}>
          <CloudUpload sx={{ mr: 1 }} /> 部署
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${selectedFunction?.id}/versions`}>
          <History sx={{ mr: 1 }} /> 版本管理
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
          删除函数
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要删除函数 "{selectedFunction?.name}" 吗？此操作不可撤销。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>取消</Button>
          <Button onClick={handleDeleteConfirm} color="error" autoFocus>
            删除
          </Button>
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

export default Functions;