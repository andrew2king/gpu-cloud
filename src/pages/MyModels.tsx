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
  ListItemSecondaryAction,
  CardMedia
} from '@mui/material';
import {
  MoreVert,
  PlayArrow,
  Stop,
  Delete,
  Edit,
  Add,
  Refresh,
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
  Science,
  Memory,
  Storage,
  Speed
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface Model {
  id: string;
  name: string;
  description: string;
  framework: string;
  version: string;
  status: 'active' | 'inactive' | 'training' | 'error';
  createdAt: string;
  updatedAt: string;
  size: string;
  parameters: string;
  accuracy: number;
  trainingTime: string;
  gpuType: string;
  gpuHours: number;
  cost: number;
  tags: string[];
  endpoint?: string;
  deployments: Deployment[];
}

interface Deployment {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'deploying' | 'failed';
  createdAt: string;
  endpoint: string;
  gpuType: string;
  gpuCount: number;
  cost: number;
}

const mockModels: Model[] = [
  {
    id: 'model-1',
    name: 'Image Classifier',
    description: 'ResNet50-based image classification model for 1000 classes',
    framework: 'PyTorch',
    version: 'v1.2.0',
    status: 'active',
    createdAt: '2023-05-10 09:15:22',
    updatedAt: '2023-06-15 14:30:22',
    size: '98 MB',
    parameters: '25.6M',
    accuracy: 0.92,
    trainingTime: '4h 32m',
    gpuType: 'V100',
    gpuHours: 24,
    cost: 8.40,
    tags: ['computer-vision', 'classification', 'resnet'],
    endpoint: 'https://api.gpucloud.com/models/image-classifier/predict',
    deployments: [
      {
        id: 'dep-1',
        name: 'Production',
        status: 'active',
        createdAt: '2023-05-15 10:30:00',
        endpoint: 'https://api.gpucloud.com/models/image-classifier/predict',
        gpuType: 'T4',
        gpuCount: 1,
        cost: 0.15
      }
    ]
  },
  {
    id: 'model-2',
    name: 'Text Generator',
    description: 'GPT-3 style text generation model for creative writing',
    framework: 'TensorFlow',
    version: 'v2.1.0',
    status: 'active',
    createdAt: '2023-04-22 11:45:33',
    updatedAt: '2023-06-10 09:15:11',
    size: '1.2 GB',
    parameters: '175M',
    accuracy: 0.87,
    trainingTime: '72h 15m',
    gpuType: 'A100',
    gpuHours: 216,
    cost: 162.00,
    tags: ['nlp', 'text-generation', 'gpt'],
    endpoint: 'https://api.gpucloud.com/models/text-generator/predict',
    deployments: [
      {
        id: 'dep-2',
        name: 'Production',
        status: 'active',
        createdAt: '2023-05-01 14:20:00',
        endpoint: 'https://api.gpucloud.com/models/text-generator/predict',
        gpuType: 'A100',
        gpuCount: 1,
        cost: 0.75
      }
    ]
  },
  {
    id: 'model-3',
    name: 'Object Detection',
    description: 'YOLOv5 model for real-time object detection',
    framework: 'PyTorch',
    version: 'v1.0.5',
    status: 'inactive',
    createdAt: '2023-06-01 16:22:45',
    updatedAt: '2023-06-05 11:30:22',
    size: '245 MB',
    parameters: '7.2M',
    accuracy: 0.89,
    trainingTime: '18h 45m',
    gpuType: 'V100',
    gpuHours: 72,
    cost: 25.20,
    tags: ['computer-vision', 'object-detection', 'yolo'],
    deployments: [
      {
        id: 'dep-3',
        name: 'Staging',
        status: 'inactive',
        createdAt: '2023-06-05 11:30:22',
        endpoint: 'https://staging.api.gpucloud.com/models/object-detection/predict',
        gpuType: 'T4',
        gpuCount: 1,
        cost: 0.15
      }
    ]
  },
  {
    id: 'model-4',
    name: 'Sentiment Analysis',
    description: 'BERT-based sentiment analysis model for text classification',
    framework: 'TensorFlow',
    version: 'v3.0.0',
    status: 'training',
    createdAt: '2023-06-12 09:30:18',
    updatedAt: '2023-06-15 13:45:33',
    size: '440 MB',
    parameters: '110M',
    accuracy: 0,
    trainingTime: '24h 10m (in progress)',
    gpuType: 'A100',
    gpuHours: 48,
    cost: 36.00,
    tags: ['nlp', 'sentiment-analysis', 'bert'],
    deployments: []
  },
  {
    id: 'model-5',
    name: 'Recommendation Engine',
    description: 'Collaborative filtering model for product recommendations',
    framework: 'PyTorch',
    version: 'v1.5.2',
    status: 'error',
    createdAt: '2023-06-08 14:15:45',
    updatedAt: '2023-06-09 16:22:30',
    size: '320 MB',
    parameters: '45M',
    accuracy: 0,
    trainingTime: 'Failed at 12h 30m',
    gpuType: 'V100',
    gpuHours: 25,
    cost: 8.75,
    tags: ['recommendation', 'collaborative-filtering'],
    deployments: []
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
      id={`model-tabpanel-${index}`}
      aria-labelledby={`model-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const MyModels: React.FC = () => {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deployDialogOpen, setDeployDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });
  const [filter, setFilter] = useState('all');
  const [expandedDeployments, setExpandedDeployments] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      setLoading(true);
      // In a real app, this would be an API call
      setTimeout(() => {
        setModels(mockModels);
        setLoading(false);
      }, 1000);
    };

    fetchData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, model: Model) => {
    setAnchorEl(event.currentTarget);
    setSelectedModel(model);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedModel(null);
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteConfirm = () => {
    if (selectedModel) {
      // In a real app, this would be an API call
      setModels(models.filter(model => model.id !== selectedModel.id));
      setSnackbar({
        open: true,
        message: `Model "${selectedModel.name}" deleted successfully`,
        severity: 'success'
      });
    }
    setDeleteDialogOpen(false);
    setSelectedModel(null);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setSelectedModel(null);
  };

  const handleDeployClick = () => {
    setDeployDialogOpen(true);
    handleMenuClose();
  };

  const handleDeployConfirm = () => {
    if (selectedModel) {
      // In a real app, this would be an API call
      setSnackbar({
        open: true,
        message: `Model "${selectedModel.name}" deployment initiated`,
        severity: 'success'
      });
    }
    setDeployDialogOpen(false);
    setSelectedModel(null);
  };

  const handleDeployCancel = () => {
    setDeployDialogOpen(false);
    setSelectedModel(null);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const toggleDeploymentExpansion = (modelId: string) => {
    setExpandedDeployments(prev => ({
      ...prev,
      [modelId]: !prev[modelId]
    }));
  };

  const filteredModels = models.filter(model => {
    if (filter === 'all') return true;
    return model.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'training': return 'info';
      case 'error': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle color="success" />;
      case 'inactive': return <Cancel color="disabled" />;
      case 'training': return <Refresh color="info" />;
      case 'error': return <Error color="error" />;
      default: return <Info color="disabled" />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          My Models
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            sx={{ mr: 2 }}
            onClick={() => {
              setLoading(true);
              setTimeout(() => {
                setModels(mockModels);
                setLoading(false);
              }, 1000);
            }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            component={Link}
            to="/model-services/deploy-model"
          >
            Deploy Model
          </Button>
        </Box>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="model tabs">
          <Tab label="All Models" />
          <Tab label="Active" />
          <Tab label="Inactive" />
          <Tab label="Training" />
          <Tab label="Error" />
        </Tabs>
      </Box>

      <Box sx={{ mb: 2 }}>
        <FormControl variant="outlined" size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="filter-label">Filter by Status</InputLabel>
          <Select
            labelId="filter-label"
            id="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            label="Filter by Status"
          >
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="training">Training</SelectItem>
            <SelectItem value="error">Error</SelectItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ width: '100%', mt: 4 }}>
          <LinearProgress />
          <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
            Loading models...
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredModels.map((model) => (
            <Grid size={12} key={model.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" component="div">
                        {model.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {model.framework} v{model.version}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {getStatusIcon(model.status)}
                      <Chip 
                        label={model.status} 
                        color={getStatusColor(model.status) as any}
                        size="small"
                        sx={{ ml: 1 }}
                      />
                    </Box>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {model.description}
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">Size:</Typography>
                      <Typography variant="body1">{model.size}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">Parameters:</Typography>
                      <Typography variant="body1">{model.parameters}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">GPU Type:</Typography>
                      <Typography variant="body1">{model.gpuType}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">GPU Hours:</Typography>
                      <Typography variant="body1">{model.gpuHours}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">Accuracy:</Typography>
                      <Typography variant="body1">
                        {model.accuracy > 0 ? `${(model.accuracy * 100).toFixed(1)}%` : 'N/A'}
                      </Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">Training Time:</Typography>
                      <Typography variant="body1">{model.trainingTime}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">Cost:</Typography>
                      <Typography variant="body1">${model.cost.toFixed(2)}</Typography>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 3 }}>
                      <Typography variant="body2" color="text.secondary">Updated:</Typography>
                      <Typography variant="body1">{model.updatedAt}</Typography>
                    </Grid>
                  </Grid>
                  
                  {model.tags.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Tags:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {model.tags.map((tag, index) => (
                          <Chip key={index} label={tag} size="small" variant="outlined" />
                        ))}
                      </Box>
                    </Box>
                  )}
                  
                  {expandedDeployments[model.id] && model.deployments.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Typography variant="subtitle2" gutterBottom>
                        Deployments
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2 }}>
                        <List dense>
                          {model.deployments.map((deployment) => (
                            <ListItem key={deployment.id}>
                              <ListItemText
                                primary={deployment.name}
                                secondary={`${deployment.endpoint} - ${deployment.gpuType} x ${deployment.gpuCount}`}
                              />
                              <ListItemSecondaryAction>
                                <Chip 
                                  label={deployment.status} 
                                  color={getStatusColor(deployment.status) as any}
                                  size="small"
                                />
                              </ListItemSecondaryAction>
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    </Box>
                  )}
                </CardContent>
                
                <CardActions>
                  {model.status === 'active' && model.endpoint && (
                    <Button 
                      size="small" 
                      startIcon={<Visibility />}
                      component={Link}
                      to={`/model-services/my-models/${model.id}/endpoint`}
                    >
                      View Endpoint
                    </Button>
                  )}
                  {model.status === 'inactive' && (
                    <Button 
                      size="small" 
                      startIcon={<PlayArrow />}
                    >
                      Activate
                    </Button>
                  )}
                  {model.status === 'active' && (
                    <Button 
                      size="small" 
                      startIcon={<Stop />}
                    >
                      Deactivate
                    </Button>
                  )}
                  {model.deployments.length > 0 && (
                    <Button 
                      size="small" 
                      startIcon={expandedDeployments[model.id] ? <ExpandLess /> : <ExpandMore />}
                      onClick={() => toggleDeploymentExpansion(model.id)}
                    >
                      {expandedDeployments[model.id] ? 'Hide Deployments' : 'Show Deployments'}
                    </Button>
                  )}
                  <IconButton 
                    aria-label="more"
                    aria-controls="model-menu"
                    aria-haspopup="true"
                    onClick={(e) => handleMenuClick(e, model)}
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
        id="model-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose} component={Link} to={`/model-services/my-models/${selectedModel?.id}`}>
          <Visibility sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/model-services/my-models/${selectedModel?.id}/edit`}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        {selectedModel?.status === 'inactive' && (
          <MenuItem onClick={handleDeployClick}>
            <CloudUpload sx={{ mr: 1 }} /> Deploy
          </MenuItem>
        )}
        <MenuItem onClick={handleMenuClose} component={Link} to={`/model-services/my-models/${selectedModel?.id}/metrics`}>
          <Settings sx={{ mr: 1 }} /> View Metrics
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          Delete Model
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the model "{selectedModel?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deployDialogOpen}
        onClose={handleDeployCancel}
        aria-labelledby="deploy-dialog-title"
        aria-describedby="deploy-dialog-description"
      >
        <DialogTitle id="deploy-dialog-title">
          Deploy Model
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to deploy the model "{selectedModel?.name}"? This will start billing for the deployed resources.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeployCancel}>Cancel</Button>
          <Button onClick={handleDeployConfirm} color="primary" autoFocus>
            Deploy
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

export default MyModels;