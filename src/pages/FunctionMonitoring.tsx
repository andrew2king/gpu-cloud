import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Chip,
  LinearProgress,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Autocomplete,
  Divider,
  Tooltip,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  Stack,
  Pagination,
  Menu,
  MenuItem as MuiMenuItem
} from '@mui/material';
import {
  Refresh,
  Search,
  FilterList,
  Download,
  Visibility,
  Error as ErrorIcon,
  Warning,
  Info,
  CheckCircle,
  Timeline,
  Speed,
  Memory,
  Storage,
  Settings,
  MoreVert,
  ArrowUpward,
  ArrowDownward,
  TrendingUp,
  TrendingDown,
  BarChart,
  PieChart,
  ShowChart,
  CalendarToday,
  AccessTime,
  ExpandMore,
  ExpandLess
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface Execution {
  id: string;
  functionId: string;
  functionName: string;
  status: 'success' | 'error' | 'timeout' | 'running';
  startTime: string;
  endTime?: string;
  duration: number;
  memoryUsed: number;
  gpuUtilization: number;
  cost: number;
  errorMessage?: string;
  inputSize?: number;
  outputSize?: number;
}

interface FunctionMetrics {
  functionId: string;
  functionName: string;
  totalExecutions: number;
  successRate: number;
  avgDuration: number;
  maxDuration: number;
  minDuration: number;
  avgMemoryUsage: number;
  maxMemoryUsage: number;
  avgGpuUtilization: number;
  totalCost: number;
  errorCount: number;
  lastExecution: string;
}

interface ErrorLog {
  id: string;
  functionId: string;
  functionName: string;
  timestamp: string;
  errorType: string;
  errorMessage: string;
  stackTrace?: string;
  executionId: string;
  resolved: boolean;
}

const mockExecutions: Execution[] = [
  {
    id: 'exec-1',
    functionId: 'func-1',
    functionName: '图像处理',
    status: 'success',
    startTime: '2023-06-15 14:30:22',
    endTime: '2023-06-15 14:30:24',
    duration: 2450,
    memoryUsed: 384,
    gpuUtilization: 78,
    cost: 0.012,
    inputSize: 2048,
    outputSize: 1024
  },
  {
    id: 'exec-2',
    functionId: 'func-2',
    functionName: '机器学习推理',
    status: 'success',
    startTime: '2023-06-15 14:25:11',
    endTime: '2023-06-15 14:25:17',
    duration: 5800,
    memoryUsed: 896,
    gpuUtilization: 92,
    cost: 0.035,
    inputSize: 4096,
    outputSize: 512
  },
  {
    id: 'exec-3',
    functionId: 'func-1',
    functionName: '图像处理',
    status: 'error',
    startTime: '2023-06-15 14:20:45',
    endTime: '2023-06-15 14:20:48',
    duration: 3200,
    memoryUsed: 512,
    gpuUtilization: 65,
    cost: 0.015,
    errorMessage: '图像处理失败：无法解码输入图像',
    inputSize: 1024,
    outputSize: 0
  },
  {
    id: 'exec-4',
    functionId: 'func-4',
    functionName: '视频处理器',
    status: 'timeout',
    startTime: '2023-06-15 14:15:33',
    duration: 60000,
    memoryUsed: 2048,
    gpuUtilization: 45,
    cost: 0.120,
    errorMessage: '执行超时：处理时间超过60000ms限制',
    inputSize: 10240,
    outputSize: 0
  },
  {
    id: 'exec-5',
    functionId: 'func-2',
    functionName: '机器学习推理',
    status: 'success',
    startTime: '2023-06-15 14:10:22',
    endTime: '2023-06-15 14:10:27',
    duration: 5200,
    memoryUsed: 768,
    gpuUtilization: 88,
    cost: 0.030,
    inputSize: 2048,
    outputSize: 256
  }
];

const mockFunctionMetrics: FunctionMetrics[] = [
  {
    functionId: 'func-1',
    functionName: '图像处理',
    totalExecutions: 1245,
    successRate: 98.5,
    avgDuration: 2450,
    maxDuration: 5200,
    minDuration: 1200,
    avgMemoryUsage: 384,
    maxMemoryUsage: 512,
    avgGpuUtilization: 78,
    totalCost: 15.23,
    errorCount: 18,
    lastExecution: '2023-06-15 14:30:22'
  },
  {
    functionId: 'func-2',
    functionName: '机器学习推理',
    totalExecutions: 832,
    successRate: 99.2,
    avgDuration: 5800,
    maxDuration: 8500,
    minDuration: 4200,
    avgMemoryUsage: 896,
    maxMemoryUsage: 1024,
    avgGpuUtilization: 92,
    totalCost: 28.75,
    errorCount: 7,
    lastExecution: '2023-06-15 14:25:11'
  },
  {
    functionId: 'func-3',
    functionName: '数据转换器',
    totalExecutions: 421,
    successRate: 96.8,
    avgDuration: 3200,
    maxDuration: 5600,
    minDuration: 1800,
    avgMemoryUsage: 1024,
    maxMemoryUsage: 1536,
    avgGpuUtilization: 65,
    totalCost: 12.45,
    errorCount: 13,
    lastExecution: '2023-06-14 09:15:33'
  },
  {
    functionId: 'func-4',
    functionName: '视频处理器',
    totalExecutions: 78,
    successRate: 94.9,
    avgDuration: 12000,
    maxDuration: 18000,
    minDuration: 8500,
    avgMemoryUsage: 2048,
    maxMemoryUsage: 3072,
    avgGpuUtilization: 45,
    totalCost: 9.36,
    errorCount: 4,
    lastExecution: '2023-06-13 16:22:45'
  },
  {
    functionId: 'func-5',
    functionName: '文本分析器',
    totalExecutions: 215,
    successRate: 92.1,
    avgDuration: 1800,
    maxDuration: 3200,
    minDuration: 1200,
    avgMemoryUsage: 512,
    maxMemoryUsage: 768,
    avgGpuUtilization: 35,
    totalCost: 4.82,
    errorCount: 17,
    lastExecution: '2023-06-12 11:05:18'
  }
];

const mockErrorLogs: ErrorLog[] = [
  {
    id: 'error-1',
    functionId: 'func-1',
    functionName: '图像处理',
    timestamp: '2023-06-15 14:20:48',
    errorType: 'ImageDecodingError',
    errorMessage: '图像处理失败：无法解码输入图像',
    stackTrace: 'at ImageProcessor.process (/app/src/imageProcessor.js:45:13)\nat processTicksAndRejections (internal/process/task_queues.js:97:5)',
    executionId: 'exec-3',
    resolved: false
  },
  {
    id: 'error-2',
    functionId: 'func-4',
    functionName: '视频处理器',
    timestamp: '2023-06-15 14:15:33',
    errorType: 'TimeoutError',
    errorMessage: '执行超时：处理时间超过60000ms限制',
    stackTrace: 'at Timeout._onTimeout (/app/src/videoProcessor.js:78:22)\nat listOnTimeout (internal/timers.js:557:17)\nat processTimers (internal/timers.js:500:7)',
    executionId: 'exec-4',
    resolved: false
  },
  {
    id: 'error-3',
    functionId: 'func-5',
    functionName: '文本分析器',
    timestamp: '2023-06-12 10:45:22',
    errorType: 'ModelLoadingError',
    errorMessage: '无法加载NLP模型：模型文件不存在',
    stackTrace: 'at NLPModel.load (/app/src/nlpModel.js:32:11)\nat TextAnalyzer.initialize (/app/src/textAnalyzer.js:18:9)',
    executionId: 'exec-12',
    resolved: true
  },
  {
    id: 'error-4',
    functionId: 'func-2',
    functionName: '机器学习推理',
    timestamp: '2023-06-10 09:33:45',
    errorType: 'GPUMemoryError',
    errorMessage: 'GPU内存不足：需要8GB，可用仅4GB',
    stackTrace: 'at MLModel.allocateMemory (/app/src/mlModel.js:56:19)\nat MLModel.predict (/app/src/mlModel.js:124:8)',
    executionId: 'exec-28',
    resolved: true
  },
  {
    id: 'error-5',
    functionId: 'func-3',
    functionName: '数据转换器',
    timestamp: '2023-06-08 15:22:10',
    errorType: 'DataFormatError',
    errorMessage: '数据格式不匹配：期望JSON，收到CSV',
    stackTrace: 'at DataTransformer.validateInput (/app/src/dataTransformer.js:41:15)\nat DataTransformer.transform (/app/src/dataTransformer.js:67:10)',
    executionId: 'exec-35',
    resolved: true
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
      id={`monitoring-tabpanel-${index}`}
      aria-labelledby={`monitoring-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const FunctionMonitoring: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [functionMetrics, setFunctionMetrics] = useState<FunctionMetrics[]>([]);
  const [errorLogs, setErrorLogs] = useState<ErrorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });
  const [selectedFunction, setSelectedFunction] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('7d');
  const [expandedError, setExpandedError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [errorDetailsOpen, setErrorDetailsOpen] = useState(false);
  const [selectedError, setSelectedError] = useState<ErrorLog | null>(null);

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      setLoading(true);
      // In a real app, this would be API calls
      setTimeout(() => {
        setExecutions(mockExecutions);
        setFunctionMetrics(mockFunctionMetrics);
        setErrorLogs(mockErrorLogs);
        setLoading(false);
      }, 1000);
    };

    fetchData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setExecutions(mockExecutions);
      setFunctionMetrics(mockFunctionMetrics);
      setErrorLogs(mockErrorLogs);
      setLoading(false);
      setSnackbar({
        open: true,
        message: '数据已刷新',
        severity: 'success'
      });
    }, 1000);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleExpandError = (errorId: string) => {
    setExpandedError(expandedError === errorId ? null : errorId);
  };

  const handleErrorDetailsOpen = (error: ErrorLog) => {
    setSelectedError(error);
    setErrorDetailsOpen(true);
  };

  const handleErrorDetailsClose = () => {
    setErrorDetailsOpen(false);
    setSelectedError(null);
  };

  const filteredExecutions = executions.filter(exec => {
    const functionMatch = selectedFunction === 'all' || exec.functionId === selectedFunction;
    const statusMatch = selectedStatus === 'all' || exec.status === selectedStatus;
    return functionMatch && statusMatch;
  });

  const filteredErrorLogs = errorLogs.filter(log => {
    const functionMatch = selectedFunction === 'all' || log.functionId === selectedFunction;
    return functionMatch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'success';
      case 'error': return 'error';
      case 'timeout': return 'warning';
      case 'running': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle color="success" />;
      case 'error': return <ErrorIcon color="error" />;
      case 'timeout': return <Warning color="warning" />;
      case 'running': return <Timeline color="info" />;
      default: return <Info />;
    }
  };

  const formatDuration = (duration: number) => {
    if (duration < 1000) {
      return `${duration}ms`;
    }
    return `${(duration / 1000).toFixed(2)}s`;
  };

  const formatMemory = (memory: number) => {
    if (memory < 1024) {
      return `${memory} MB`;
    }
    return `${(memory / 1024).toFixed(1)} GB`;
  };

  const formatUtilization = (utilization: number) => {
    return `${utilization}%`;
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp color="error" />;
      case 'down': return <TrendingDown color="success" />;
      default: return null;
    }
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleExportData = (format: 'csv' | 'json') => {
    // In a real app, this would export the data
    setSnackbar({
      open: true,
      message: `数据已导出为 ${format.toUpperCase()} 格式`,
      severity: 'success'
    });
    handleMenuClose();
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          函数执行监控与分析
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            sx={{ mr: 2 }}
            onClick={handleRefresh}
          >
            刷新
          </Button>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleMenuClick}
          >
            导出数据
          </Button>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MuiMenuItem onClick={() => handleExportData('csv')}>
              导出为 CSV
            </MuiMenuItem>
            <MuiMenuItem onClick={() => handleExportData('json')}>
              导出为 JSON
            </MuiMenuItem>
          </Menu>
        </Box>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="monitoring tabs">
          <Tab label="执行历史" />
          <Tab label="性能指标" />
          <Tab label="错误追踪" />
        </Tabs>
      </Box>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <FormControl variant="outlined" size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="function-filter-label">函数筛选</InputLabel>
          <Select
            labelId="function-filter-label"
            id="function-filter"
            value={selectedFunction}
            onChange={(e) => setSelectedFunction(e.target.value)}
            label="函数筛选"
          >
            <MenuItem value="all">所有函数</MenuItem>
            {functionMetrics.map(func => (
              <MenuItem key={func.functionId} value={func.functionId}>
                {func.functionName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl variant="outlined" size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="status-filter-label">状态筛选</InputLabel>
          <Select
            labelId="status-filter-label"
            id="status-filter"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            label="状态筛选"
          >
            <MenuItem value="all">所有状态</MenuItem>
            <MenuItem value="success">成功</MenuItem>
            <MenuItem value="error">错误</MenuItem>
            <MenuItem value="timeout">超时</MenuItem>
            <MenuItem value="running">运行中</MenuItem>
          </Select>
        </FormControl>

        <FormControl variant="outlined" size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="date-range-label">时间范围</InputLabel>
          <Select
            labelId="date-range-label"
            id="date-range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            label="时间范围"
          >
            <MenuItem value="1d">过去1天</MenuItem>
            <MenuItem value="7d">过去7天</MenuItem>
            <MenuItem value="30d">过去30天</MenuItem>
            <MenuItem value="90d">过去90天</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Executions History Tab */}
      <TabPanel value={tabValue} index={0}>
        {loading ? (
          <Box sx={{ width: '100%', mt: 4 }}>
            <LinearProgress />
            <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
              正在加载执行历史...
            </Typography>
          </Box>
        ) : (
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="executions table">
              <TableHead>
                <TableRow>
                  <TableCell>执行ID</TableCell>
                  <TableCell>函数名称</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell>开始时间</TableCell>
                  <TableCell>持续时间</TableCell>
                  <TableCell>内存使用</TableCell>
                  <TableCell>GPU利用率</TableCell>
                  <TableCell>成本</TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredExecutions.map((execution) => (
                  <TableRow key={execution.id}>
                    <TableCell>{execution.id}</TableCell>
                    <TableCell>{execution.functionName}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {getStatusIcon(execution.status)}
                        <Chip 
                          label={execution.status} 
                          color={getStatusColor(execution.status) as any}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>{execution.startTime}</TableCell>
                    <TableCell>{formatDuration(execution.duration)}</TableCell>
                    <TableCell>{formatMemory(execution.memoryUsed)}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ mr: 1 }}>
                          {formatUtilization(execution.gpuUtilization)}
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={execution.gpuUtilization} 
                          color={execution.gpuUtilization > 80 ? 'error' : execution.gpuUtilization > 60 ? 'warning' : 'success'}
                          sx={{ height: 6, width: 60 }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>¥{execution.cost.toFixed(4)}</TableCell>
                    <TableCell>
                      <IconButton 
                        size="small" 
                        onClick={() => {
                          // In a real app, this would navigate to execution details
                          setSnackbar({
                            open: true,
                            message: `查看执行 ${execution.id} 的详细信息`,
                            severity: 'info'
                          });
                        }}
                      >
                        <Visibility />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </TabPanel>

      {/* Performance Metrics Tab */}
      <TabPanel value={tabValue} index={1}>
        {loading ? (
          <Box sx={{ width: '100%', mt: 4 }}>
            <LinearProgress />
            <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
              正在加载性能指标...
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {functionMetrics
              .filter(func => selectedFunction === 'all' || func.functionId === selectedFunction)
              .map((metrics) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={metrics.functionId}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" component="div" sx={{ mb: 2 }}>
                      {metrics.functionName}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">总执行次数:</Typography>
                      <Typography variant="body2">{metrics.totalExecutions.toLocaleString()}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">成功率:</Typography>
                      <Typography variant="body2" color={metrics.successRate > 95 ? 'success.main' : metrics.successRate > 90 ? 'warning.main' : 'error.main'}>
                        {metrics.successRate.toFixed(1)}%
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">平均执行时间:</Typography>
                      <Typography variant="body2">{formatDuration(metrics.avgDuration)}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">平均内存使用:</Typography>
                      <Typography variant="body2">{formatMemory(metrics.avgMemoryUsage)}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">平均GPU利用率:</Typography>
                      <Typography variant="body2">{formatUtilization(metrics.avgGpuUtilization)}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">总成本:</Typography>
                      <Typography variant="body2">¥{metrics.totalCost.toFixed(2)}</Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">错误次数:</Typography>
                      <Typography variant="body2" color={metrics.errorCount > 10 ? 'error.main' : metrics.errorCount > 5 ? 'warning.main' : 'text.primary'}>
                        {metrics.errorCount}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">最后执行:</Typography>
                      <Typography variant="body2">{metrics.lastExecution}</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Error Tracking Tab */}
      <TabPanel value={tabValue} index={2}>
        {loading ? (
          <Box sx={{ width: '100%', mt: 4 }}>
            <LinearProgress />
            <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
              正在加载错误日志...
            </Typography>
          </Box>
        ) : (
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="error logs table">
              <TableHead>
                <TableRow>
                  <TableCell>时间戳</TableCell>
                  <TableCell>函数名称</TableCell>
                  <TableCell>错误类型</TableCell>
                  <TableCell>错误消息</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredErrorLogs.map((errorLog) => (
                  <React.Fragment key={errorLog.id}>
                    <TableRow>
                      <TableCell>{errorLog.timestamp}</TableCell>
                      <TableCell>{errorLog.functionName}</TableCell>
                      <TableCell>{errorLog.errorType}</TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                          {errorLog.errorMessage}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={errorLog.resolved ? '已解决' : '未解决'} 
                          color={errorLog.resolved ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton 
                          size="small" 
                          onClick={() => handleExpandError(errorLog.id)}
                        >
                          {expandedError === errorLog.id ? <ExpandLess /> : <ExpandMore />}
                        </IconButton>
                        <IconButton 
                          size="small" 
                          onClick={() => handleErrorDetailsOpen(errorLog)}
                        >
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                    {expandedError === errorLog.id && (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ pt: 0, pb: 2 }}>
                          <Box sx={{ bgcolor: 'background.paper', p: 2, borderRadius: 1 }}>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>堆栈跟踪:</Typography>
                            <Typography variant="body2" component="pre" sx={{ whiteSpace: 'pre-wrap', bgcolor: 'grey.100', p: 1, borderRadius: 1 }}>
                              {errorLog.stackTrace}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </TabPanel>

      {/* Error Details Dialog */}
      <Dialog
        open={errorDetailsOpen}
        onClose={handleErrorDetailsClose}
        aria-labelledby="error-details-dialog-title"
        maxWidth="md"
        fullWidth
      >
        <DialogTitle id="error-details-dialog-title">
          错误详情
        </DialogTitle>
        <DialogContent>
          {selectedError && (
            <Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">错误ID:</Typography>
                  <Typography variant="body1" gutterBottom>{selectedError.id}</Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">函数名称:</Typography>
                  <Typography variant="body1" gutterBottom>{selectedError.functionName}</Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">时间戳:</Typography>
                  <Typography variant="body1" gutterBottom>{selectedError.timestamp}</Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">错误类型:</Typography>
                  <Typography variant="body1" gutterBottom>{selectedError.errorType}</Typography>
                </Grid>
                <Grid size={12}>
                  <Typography variant="subtitle2" color="text.secondary">错误消息:</Typography>
                  <Typography variant="body1" gutterBottom>{selectedError.errorMessage}</Typography>
                </Grid>
                <Grid size={12}>
                  <Typography variant="subtitle2" color="text.secondary">堆栈跟踪:</Typography>
                  <Typography variant="body2" component="pre" sx={{ whiteSpace: 'pre-wrap', bgcolor: 'grey.100', p: 1, borderRadius: 1 }}>
                    {selectedError.stackTrace}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleErrorDetailsClose}>关闭</Button>
          {selectedError && !selectedError.resolved && (
            <Button 
              variant="contained" 
              onClick={() => {
                // In a real app, this would mark the error as resolved
                setErrorLogs(errorLogs.map(log => 
                  log.id === selectedError.id ? { ...log, resolved: true } : log
                ));
                setSnackbar({
                  open: true,
                  message: `错误 ${selectedError.id} 已标记为已解决`,
                  severity: 'success'
                });
                handleErrorDetailsClose();
              }}
            >
              标记为已解决
            </Button>
          )}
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

export default FunctionMonitoring;