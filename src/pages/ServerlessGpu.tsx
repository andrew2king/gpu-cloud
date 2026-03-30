import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Button,
  Chip,
  IconButton,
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
  Alert,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Cloud as CloudIcon,
  Code as CodeIcon,
  Settings as SettingsIcon,
  Timeline as TimelineIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../utils/locales';

interface ServerlessFunction {
  id: string;
  name: string;
  description: string;
  runtime: string;
  gpuType: string;
  memory: string;
  status: 'active' | 'inactive' | 'deploying' | 'error';
  invocations: number;
  avgExecutionTime: number;
  lastInvoked: string;
  createdAt: string;
}

interface Deployment {
  id: string;
  functionName: string;
  version: string;
  status: 'deployed' | 'deploying' | 'failed' | 'stopped';
  endpoint: string;
  createdAt: string;
  lastUpdated: string;
}

// Mock data
const mockFunctions: ServerlessFunction[] = [
  {
    id: '1',
    name: 'image-processing',
    description: 'Image processing and enhancement',
    runtime: 'Python 3.9',
    gpuType: 'NVIDIA T4',
    memory: '8GB',
    status: 'active',
    invocations: 1245,
    avgExecutionTime: 1.2,
    lastInvoked: '2023-06-15T14:30:00Z',
    createdAt: '2023-06-01T10:00:00Z',
  },
  {
    id: '2',
    name: 'data-analysis',
    description: 'Large dataset analysis',
    runtime: 'Python 3.8',
    gpuType: 'NVIDIA A100',
    memory: '16GB',
    status: 'inactive',
    invocations: 856,
    avgExecutionTime: 3.4,
    lastInvoked: '2023-06-10T09:15:00Z',
    createdAt: '2023-05-20T14:30:00Z',
  },
];

const mockDeployments: Deployment[] = [
  {
    id: '1',
    functionName: 'image-processing',
    version: 'v1.2.0',
    status: 'deployed',
    endpoint: 'https://api.gpucloud.com/functions/image-processing/v1.2.0',
    createdAt: '2023-06-01T10:00:00Z',
    lastUpdated: '2023-06-10T14:30:00Z',
  },
  {
    id: '2',
    functionName: 'data-analysis',
    version: 'v2.0.1',
    status: 'stopped',
    endpoint: 'https://api.gpucloud.com/functions/data-analysis/v2.0.1',
    createdAt: '2023-05-20T14:30:00Z',
    lastUpdated: '2023-06-05T09:15:00Z',
  },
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

export const ServerlessGpu: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [functions, setFunctions] = useState<ServerlessFunction[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFunction, setSelectedFunction] = useState<ServerlessFunction | null>(null);
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      // Simulate API call
      setTimeout(() => {
        setFunctions(mockFunctions);
        setDeployments(mockDeployments);
        setLoading(false);
      }, 1000);
    } catch (err) {
      setError('获取数据失败');
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleCreateFunction = () => {
    navigate('/serverless-gpu/create');
  };

  const handleDeployFunction = (functionName: string) => {
    navigate(`/serverless-gpu/deploy/${functionName}`);
  };

  const handleStartFunction = async (functionId: string) => {
    try {
      // Simulate API call
      setFunctions(prev =>
        prev.map(func =>
          func.id === functionId
            ? { ...func, status: 'active' as const }
            : func
        )
      );
    } catch (err) {
      setError('启动函数失败');
    }
  };

  const handleStopFunction = async (functionId: string) => {
    try {
      // Simulate API call
      setFunctions(prev =>
        prev.map(func =>
          func.id === functionId
            ? { ...func, status: 'inactive' as const }
            : func
        )
      );
    } catch (err) {
      setError('停止函数失败');
    }
  };

  const handleDeleteFunction = (func: ServerlessFunction) => {
    setSelectedFunction(func);
    setDeleteDialogOpen(true);
  };

  const handleDeleteDeployment = (deployment: Deployment) => {
    setSelectedDeployment(deployment);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      if (selectedFunction) {
        // Simulate API call
        setFunctions(prev => prev.filter(func => func.id !== selectedFunction.id));
      } else if (selectedDeployment) {
        // Simulate API call
        setDeployments(prev => prev.filter(dep => dep.id !== selectedDeployment.id));
      }
      setDeleteDialogOpen(false);
      setSelectedFunction(null);
      setSelectedDeployment(null);
    } catch (err) {
      setError('删除失败');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'deployed':
        return 'success';
      case 'inactive':
      case 'stopped':
        return 'default';
      case 'deploying':
        return 'warning';
      case 'error':
      case 'failed':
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

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Serverless GPU
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchData}
            sx={{ mr: 2 }}
          >
            刷新
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateFunction}
          >
            创建函数
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="serverless gpu tabs">
          <Tab label="函数" id="simple-tab-0" aria-controls="simple-tabpanel-0" />
          <Tab label="部署" id="simple-tab-1" aria-controls="simple-tabpanel-1" />
          <Tab 
            label="监控" 
            id="simple-tab-2" 
            aria-controls="simple-tabpanel-2"
            icon={<TimelineIcon />}
            onClick={() => navigate('/serverless-gpu/monitoring')}
          />
          <Tab 
            label="模板库" 
            id="simple-tab-3" 
            aria-controls="simple-tabpanel-3"
            icon={<CategoryIcon />}
            onClick={() => navigate('/serverless-gpu/templates')}
          />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>名称</TableCell>
                <TableCell>描述</TableCell>
                <TableCell>运行时</TableCell>
                <TableCell>GPU类型</TableCell>
                <TableCell>内存</TableCell>
                <TableCell>状态</TableCell>
                <TableCell align="right">调用次数</TableCell>
                <TableCell align="right">平均时间 (秒)</TableCell>
                <TableCell align="center">操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {functions.map((func) => (
                <TableRow key={func.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CodeIcon sx={{ mr: 1 }} />
                      <Typography variant="body2">{func.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{func.description}</TableCell>
                  <TableCell>{func.runtime}</TableCell>
                  <TableCell>{func.gpuType}</TableCell>
                  <TableCell>{func.memory}</TableCell>
                  <TableCell>
                    <Chip
                      label={func.status}
                      color={getStatusColor(func.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">{func.invocations}</TableCell>
                  <TableCell align="right">{func.avgExecutionTime.toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {func.status === 'inactive' && (
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleStartFunction(func.id)}
                        >
                          <PlayIcon />
                        </IconButton>
                      )}
                      {func.status === 'active' && (
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => handleStopFunction(func.id)}
                        >
                          <StopIcon />
                        </IconButton>
                      )}
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleDeployFunction(func.name)}
                      >
                        <CloudIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteFunction(func)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>函数</TableCell>
                <TableCell>版本</TableCell>
                <TableCell>状态</TableCell>
                <TableCell>端点</TableCell>
                <TableCell>创建时间</TableCell>
                <TableCell>最后更新</TableCell>
                <TableCell align="center">操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deployments.map((deployment) => (
                <TableRow key={deployment.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CloudIcon sx={{ mr: 1 }} />
                      <Typography variant="body2">{deployment.functionName}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{deployment.version}</TableCell>
                  <TableCell>
                    <Chip
                      label={deployment.status}
                      color={getStatusColor(deployment.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                      {deployment.endpoint}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {new Date(deployment.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(deployment.lastUpdated).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => window.open(deployment.endpoint, '_blank')}
                      >
                        <SettingsIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteDeployment(deployment)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" gutterBottom>
            函数监控
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            查看函数的详细监控信息和性能指标
          </Typography>
          <Button 
            variant="contained" 
            onClick={() => navigate('/serverless-gpu/monitoring')}
          >
            查看监控
          </Button>
        </Box>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" gutterBottom>
            函数模板库
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            浏览和使用预配置的函数模板，快速创建GPU加速函数
          </Typography>
          <Button 
            variant="contained" 
            onClick={() => navigate('/serverless-gpu/templates')}
          >
            浏览模板库
          </Button>
        </Box>
      </TabPanel>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>
          {selectedFunction ? '删除函数' : '删除部署'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要删除{selectedFunction ? '函数' : '部署'} "{selectedFunction?.name || selectedDeployment?.functionName}"吗？
            此操作无法撤销。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>取消</Button>
          <Button onClick={confirmDelete} color="error">
            删除
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};