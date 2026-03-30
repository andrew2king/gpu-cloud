import React, { useState, useEffect } from 'react';
import {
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
  Avatar,
  Tooltip,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  SmartToy as ModelIcon,
  CloudUpload as DeployIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface AiModel {
  id: string;
  name: string;
  description: string;
  provider: string;
  modelType: string;
  version: string;
  size: string;
  status: 'active' | 'inactive' | 'deploying' | 'error';
  createdAt: string;
  lastUpdated: string;
}

interface ModelDeployment {
  id: string;
  modelName: string;
  version: string;
  endpoint: string;
  status: 'running' | 'stopped' | 'deploying' | 'failed';
  gpuType: string;
  gpuCount: number;
  costPerHour: number;
  createdAt: string;
  lastAccessed: string;
}

// Mock data
const mockModels: AiModel[] = [
  {
    id: '1',
    name: 'GPT-3 Fine-tuned',
    description: 'Custom fine-tuned GPT-3 model for text generation',
    provider: 'OpenAI',
    modelType: 'Large Language Model',
    version: 'v1.2.0',
    size: '350GB',
    status: 'active',
    createdAt: '2023-05-15T10:00:00Z',
    lastUpdated: '2023-06-10T14:30:00Z',
  },
  {
    id: '2',
    name: 'Stable Diffusion XL',
    description: 'High-quality image generation model',
    provider: 'Stability AI',
    modelType: 'Diffusion Model',
    version: 'v2.1.0',
    size: '7.5GB',
    status: 'inactive',
    createdAt: '2023-06-01T09:15:00Z',
    lastUpdated: '2023-06-05T11:20:00Z',
  },
];

const mockDeployments: ModelDeployment[] = [
  {
    id: '1',
    modelName: 'GPT-3 Fine-tuned',
    version: 'v1.2.0',
    endpoint: 'https://api.gpucloud.com/models/gpt3-finetuned/v1.2.0',
    status: 'running',
    gpuType: 'NVIDIA A100',
    gpuCount: 2,
    costPerHour: 7.0,
    createdAt: '2023-05-15T10:00:00Z',
    lastAccessed: '2023-06-15T14:30:00Z',
  },
  {
    id: '2',
    modelName: 'Stable Diffusion XL',
    version: 'v2.1.0',
    endpoint: 'https://api.gpucloud.com/models/stable-diffusion-xl/v2.1.0',
    status: 'stopped',
    gpuType: 'NVIDIA V100',
    gpuCount: 1,
    costPerHour: 2.5,
    createdAt: '2023-06-01T09:15:00Z',
    lastAccessed: '2023-06-10T11:20:00Z',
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

export const ModelServices: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [models, setModels] = useState<AiModel[]>([]);
  const [deployments, setDeployments] = useState<ModelDeployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<AiModel | null>(null);
  const [selectedDeployment, setSelectedDeployment] = useState<ModelDeployment | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      // Simulate API call
      setTimeout(() => {
        setModels(mockModels);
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

  const handleCreateModel = () => {
    navigate('/model-services/create');
  };

  const handleDeployModel = (modelName: string) => {
    navigate(`/model-services/deploy/${modelName}`);
  };

  const handleViewModel = (modelId: string) => {
    navigate(`/model-services/view/${modelId}`);
  };

  const handleEditModel = (modelId: string) => {
    navigate(`/model-services/edit/${modelId}`);
  };

  const handleStartDeployment = async (deploymentId: string) => {
    try {
      // Simulate API call
      setDeployments(prev =>
        prev.map(dep =>
          dep.id === deploymentId
            ? { ...dep, status: 'running' as const }
            : dep
        )
      );
    } catch (err) {
      setError('启动部署失败');
    }
  };

  const handleStopDeployment = async (deploymentId: string) => {
    try {
      // Simulate API call
      setDeployments(prev =>
        prev.map(dep =>
          dep.id === deploymentId
            ? { ...dep, status: 'stopped' as const }
            : dep
        )
      );
    } catch (err) {
      setError('停止部署失败');
    }
  };

  const handleDeleteModel = (model: AiModel) => {
    setSelectedModel(model);
    setDeleteDialogOpen(true);
  };

  const handleDeleteDeployment = (deployment: ModelDeployment) => {
    setSelectedDeployment(deployment);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      if (selectedModel) {
        // Simulate API call
        setModels(prev => prev.filter(model => model.id !== selectedModel.id));
      } else if (selectedDeployment) {
        // Simulate API call
        setDeployments(prev => prev.filter(dep => dep.id !== selectedDeployment.id));
      }
      setDeleteDialogOpen(false);
      setSelectedModel(null);
      setSelectedDeployment(null);
    } catch (err) {
      setError('删除失败');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'running':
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

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case 'OpenAI':
        return '#10a37f';
      case 'Stability AI':
        return '#8a5cff';
      case 'Meta':
        return '#1877f2';
      case 'Google':
        return '#4285f4';
      default:
        return '#757575';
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
          模型服务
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
            onClick={handleCreateModel}
          >
            创建模型
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="model services tabs">
          <Tab label="我的模型" id="simple-tab-0" aria-controls="simple-tabpanel-0" />
          <Tab label="部署" id="simple-tab-1" aria-controls="simple-tabpanel-1" />
          <Tab label="模型中心" id="simple-tab-2" aria-controls="simple-tabpanel-2" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>名称</TableCell>
                <TableCell>描述</TableCell>
                <TableCell>提供商</TableCell>
                <TableCell>类型</TableCell>
                <TableCell>版本</TableCell>
                <TableCell>大小</TableCell>
                <TableCell>状态</TableCell>
                <TableCell align="center">操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {models.map((model) => (
                <TableRow key={model.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                        sx={{ 
                          mr: 1, 
                          bgcolor: getProviderColor(model.provider),
                          width: 32,
                          height: 32
                        }}
                      >
                        {model.provider.charAt(0)}
                      </Avatar>
                      <Typography variant="body2">{model.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{model.description}</TableCell>
                  <TableCell>{model.provider}</TableCell>
                  <TableCell>{model.modelType}</TableCell>
                  <TableCell>{model.version}</TableCell>
                  <TableCell>{model.size}</TableCell>
                  <TableCell>
                    <Chip
                      label={model.status}
                      color={getStatusColor(model.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="查看模型">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleViewModel(model.id)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="编辑模型">
                        <IconButton
                          size="small"
                          color="secondary"
                          onClick={() => handleEditModel(model.id)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="部署模型">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleDeployModel(model.name)}
                        >
                          <DeployIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="删除模型">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteModel(model)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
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
                <TableCell>模型</TableCell>
                <TableCell>版本</TableCell>
                <TableCell>状态</TableCell>
                <TableCell>端点</TableCell>
                <TableCell>GPU类型</TableCell>
                <TableCell align="center">GPU数量</TableCell>
                <TableCell align="right">每小时成本</TableCell>
                <TableCell align="center">操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deployments.map((deployment) => (
                <TableRow key={deployment.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <ModelIcon sx={{ mr: 1 }} />
                      <Typography variant="body2">{deployment.modelName}</Typography>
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
                  <TableCell>{deployment.gpuType}</TableCell>
                  <TableCell align="center">{deployment.gpuCount}</TableCell>
                  <TableCell align="right">${deployment.costPerHour.toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {deployment.status === 'stopped' && (
                        <Tooltip title="启动部署">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => handleStartDeployment(deployment.id)}
                          >
                            <PlayIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                      {deployment.status === 'running' && (
                        <Tooltip title="停止部署">
                          <IconButton
                            size="small"
                            color="warning"
                            onClick={() => handleStopDeployment(deployment.id)}
                          >
                            <StopIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="删除部署">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteDeployment(deployment)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar
                    sx={{ 
                      mr: 1, 
                      bgcolor: getProviderColor('OpenAI'),
                      width: 32,
                      height: 32
                    }}
                  >
                    O
                  </Avatar>
                  <Typography variant="h6">GPT-4</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  OpenAI最强大的模型
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                  <Chip label="8K上下文" size="small" />
                  <Chip label="多模态" size="small" />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => navigate('/model-services/hub/gpt-4')}
                  >
                    部署
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar
                    sx={{ 
                      mr: 1, 
                      bgcolor: getProviderColor('Meta'),
                      width: 32,
                      height: 32
                    }}
                  >
                    M
                  </Avatar>
                  <Typography variant="h6">Llama 2</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Meta开源的大型语言模型
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                  <Chip label="7B/13B/70B" size="small" />
                  <Chip label="商业用途" size="small" />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => navigate('/model-services/hub/llama-2')}
                  >
                    部署
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar
                    sx={{ 
                      mr: 1, 
                      bgcolor: getProviderColor('Stability AI'),
                      width: 32,
                      height: 32
                    }}
                  >
                    S
                  </Avatar>
                  <Typography variant="h6">Stable Diffusion XL</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  高分辨率图像生成
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                  <Chip label="1024x1024" size="small" />
                  <Chip label="文本到图像" size="small" />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => navigate('/model-services/hub/stable-diffusion-xl')}
                  >
                    部署
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>
          {selectedModel ? '删除模型' : '删除部署'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要删除{selectedModel ? '模型' : '部署'}"{selectedModel?.name || selectedDeployment?.modelName}"吗？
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