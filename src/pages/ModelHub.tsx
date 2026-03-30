import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Grid,
  Chip,
  IconButton,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Badge,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Snackbar,
  Breadcrumbs,
  Link as MuiLink
} from '@mui/material';
import {
  Search,
  FilterList,
  CloudDownload,
  Star,
  StarBorder,
  Visibility,
  Share,
  Info,
  Science,
  Memory,
  Speed,
  Public,
  AccountTree,
  Code,
  Assessment,
  Category,
  TrendingUp,
  Favorite,
  FavoriteBorder,
  ArrowForward,
  Home,
  Category as CategoryIcon
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface Model {
  id: string;
  name: string;
  description: string;
  category: string;
  framework: string;
  version: string;
  author: string;
  authorAvatar: string;
  rating: number;
  downloads: number;
  likes: number;
  isLiked: boolean;
  isStarred: boolean;
  tags: string[];
  imageUrl: string;
  size: string;
  lastUpdated: string;
  license: string;
  requirements: string[];
  performance: {
    accuracy: number;
    latency: number;
    throughput: number;
  };
}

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
      id={`model-hub-tabpanel-${index}`}
      aria-labelledby={`model-hub-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );
}

const categories = [
  { value: 'all', label: 'All Categories' },
  { value: 'nlp', label: 'Natural Language Processing' },
  { value: 'cv', label: 'Computer Vision' },
  { value: 'audio', label: 'Audio Processing' },
  { value: 'recommendation', label: 'Recommendation Systems' },
  { value: 'generative', label: 'Generative Models' },
];

const frameworks = [
  { value: 'all', label: 'All Frameworks' },
  { value: 'pytorch', label: 'PyTorch' },
  { value: 'tensorflow', label: 'TensorFlow' },
  { value: 'sklearn', label: 'Scikit-learn' },
  { value: 'xgboost', label: 'XGBoost' },
  { value: 'huggingface', label: 'Hugging Face Transformers' },
];

const licenses = [
  { value: 'all', label: 'All Licenses' },
  { value: 'mit', label: 'MIT' },
  { value: 'apache', label: 'Apache 2.0' },
  { value: 'gpl', label: 'GPL' },
  { value: 'bsd', label: 'BSD' },
  { value: 'cc', label: 'Creative Commons' },
];

const sortOptions = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'recent', label: 'Recently Updated' },
  { value: 'downloads', label: 'Most Downloaded' },
  { value: 'rating', label: 'Highest Rated' },
];

const ModelHub: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [selectedLicense, setSelectedLicense] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [models, setModels] = useState<Model[]>([]);
  const [filteredModels, setFilteredModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);
  const [modelDetailOpen, setModelDetailOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });

  // Mock data for models
  useEffect(() => {
    const mockModels: Model[] = [
      {
        id: '1',
        name: 'BERT Large',
        description: 'BERT is a transformers model pretrained on a large corpus of English data in a self-supervised fashion.',
        category: 'nlp',
        framework: 'huggingface',
        version: '1.0.0',
        author: 'Google Research',
        authorAvatar: 'https://mui.com/static/images/avatar/1.jpg',
        rating: 4.8,
        downloads: 125000,
        likes: 4500,
        isLiked: false,
        isStarred: true,
        tags: ['nlp', 'text-classification', 'pretrained'],
        imageUrl: 'https://miro.medium.com/max/1200/1*Hh53mOF4Xy4eORjLil0wDw.png',
        size: '1.34 GB',
        lastUpdated: '2023-05-15',
        license: 'apache',
        requirements: ['torch>=1.0.0', 'transformers>=4.0.0'],
        performance: {
          accuracy: 92.5,
          latency: 120,
          throughput: 50
        }
      },
      {
        id: '2',
        name: 'ResNet50',
        description: 'ResNet-50 is a convolutional neural network that is 50 layers deep.',
        category: 'cv',
        framework: 'pytorch',
        version: '2.1.0',
        author: 'Facebook AI Research',
        authorAvatar: 'https://mui.com/static/images/avatar/2.jpg',
        rating: 4.7,
        downloads: 98000,
        likes: 3200,
        isLiked: true,
        isStarred: false,
        tags: ['cv', 'image-classification', 'pretrained'],
        imageUrl: 'https://miro.medium.com/max/1400/1*iAp_QiS8dhT2PeV_F0w-xA.png',
        size: '98 MB',
        lastUpdated: '2023-04-22',
        license: 'bsd',
        requirements: ['torch>=1.0.0', 'torchvision>=0.9.0'],
        performance: {
          accuracy: 94.2,
          latency: 85,
          throughput: 75
        }
      },
      {
        id: '3',
        name: 'YOLOv5',
        description: 'YOLOv5 is a family of object detection architectures and models pretrained on the COCO dataset.',
        category: 'cv',
        framework: 'pytorch',
        version: '6.0',
        author: 'Ultralytics',
        authorAvatar: 'https://mui.com/static/images/avatar/3.jpg',
        rating: 4.9,
        downloads: 210000,
        likes: 8900,
        isLiked: false,
        isStarred: true,
        tags: ['cv', 'object-detection', 'pretrained'],
        imageUrl: 'https://miro.medium.com/max/1400/1*_4X2v7n7T8j5Yf8X0Z8T0A.png',
        size: '14.8 MB',
        lastUpdated: '2023-06-01',
        license: 'gpl',
        requirements: ['torch>=1.7.0', 'torchvision>=0.8.1'],
        performance: {
          accuracy: 88.7,
          latency: 45,
          throughput: 120
        }
      },
      {
        id: '4',
        name: 'GPT-2',
        description: 'GPT-2 is a transformers model pretrained on a very large corpus of English data in a self-supervised fashion.',
        category: 'nlp',
        framework: 'huggingface',
        version: '1.1.0',
        author: 'OpenAI',
        authorAvatar: 'https://mui.com/static/images/avatar/4.jpg',
        rating: 4.6,
        downloads: 156000,
        likes: 6700,
        isLiked: true,
        isStarred: true,
        tags: ['nlp', 'text-generation', 'pretrained'],
        imageUrl: 'https://miro.medium.com/max/1200/1*Hh53mOF4Xy4eORjLil0wDw.png',
        size: '548 MB',
        lastUpdated: '2023-03-18',
        license: 'mit',
        requirements: ['torch>=1.0.0', 'transformers>=4.0.0'],
        performance: {
          accuracy: 85.3,
          latency: 210,
          throughput: 30
        }
      },
      {
        id: '5',
        name: 'Whisper',
        description: 'Whisper is a general-purpose speech recognition model.',
        category: 'audio',
        framework: 'pytorch',
        version: '1.0.0',
        author: 'OpenAI',
        authorAvatar: 'https://mui.com/static/images/avatar/4.jpg',
        rating: 4.9,
        downloads: 87000,
        likes: 5400,
        isLiked: false,
        isStarred: false,
        tags: ['audio', 'speech-recognition', 'pretrained'],
        imageUrl: 'https://miro.medium.com/max/1200/1*Hh53mOF4Xy4eORjLil0wDw.png',
        size: '1.51 GB',
        lastUpdated: '2023-05-28',
        license: 'mit',
        requirements: ['torch>=1.7.0', 'transformers>=4.20.0'],
        performance: {
          accuracy: 96.8,
          latency: 320,
          throughput: 15
        }
      },
      {
        id: '6',
        name: 'Stable Diffusion',
        description: 'Stable Diffusion is a latent text-to-image diffusion model.',
        category: 'generative',
        framework: 'pytorch',
        version: '2.1',
        author: 'Stability AI',
        authorAvatar: 'https://mui.com/static/images/avatar/5.jpg',
        rating: 4.7,
        downloads: 320000,
        likes: 21000,
        isLiked: true,
        isStarred: true,
        tags: ['generative', 'text-to-image', 'pretrained'],
        imageUrl: 'https://miro.medium.com/max/1200/1*Hh53mOF4Xy4eORjLil0wDw.png',
        size: '2.1 GB',
        lastUpdated: '2023-06-10',
        license: 'cc',
        requirements: ['torch>=1.7.0', 'diffusers>=0.16.0'],
        performance: {
          accuracy: 89.4,
          latency: 850,
          throughput: 5
        }
      },
    ];
    setModels(mockModels);
    setFilteredModels(mockModels);
  }, []);

  // Filter models based on search and filters
  useEffect(() => {
    let result = [...models];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(model => 
        model.name.toLowerCase().includes(query) ||
        model.description.toLowerCase().includes(query) ||
        model.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    // Apply category filter
    if (selectedCategory !== 'all') {
      result = result.filter(model => model.category === selectedCategory);
    }
    
    // Apply framework filter
    if (selectedFramework !== 'all') {
      result = result.filter(model => model.framework === selectedFramework);
    }
    
    // Apply license filter
    if (selectedLicense !== 'all') {
      result = result.filter(model => model.license === selectedLicense);
    }
    
    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.likes - a.likes;
        case 'recent':
          return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        case 'downloads':
          return b.downloads - a.downloads;
        case 'rating':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });
    
    setFilteredModels(result);
  }, [models, searchQuery, selectedCategory, selectedFramework, selectedLicense, sortBy]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleModelClick = (model: Model) => {
    setSelectedModel(model);
    setModelDetailOpen(true);
  };

  const handleCloseModelDetail = () => {
    setModelDetailOpen(false);
    setSelectedModel(null);
  };

  const handleLikeModel = (modelId: string) => {
    setModels(models.map(model => {
      if (model.id === modelId) {
        return {
          ...model,
          isLiked: !model.isLiked,
          likes: model.isLiked ? model.likes - 1 : model.likes + 1
        };
      }
      return model;
    }));
    
    setSnackbar({
      open: true,
      message: 'Model liked successfully!',
      severity: 'success'
    });
  };

  const handleStarModel = (modelId: string) => {
    setModels(models.map(model => {
      if (model.id === modelId) {
        return {
          ...model,
          isStarred: !model.isStarred
        };
      }
      return model;
    }));
    
    setSnackbar({
      open: true,
      message: 'Model starred successfully!',
      severity: 'success'
    });
  };

  const handleDeployModel = (modelId: string) => {
    setModelDetailOpen(false);
    // In a real app, this would navigate to the deploy page with the model ID
    setTimeout(() => {
      window.location.href = `/model-services/deploy-model?modelId=${modelId}`;
    }, 500);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getLicenseName = (license: string): string => {
    const licenseObj = licenses.find(l => l.value === license);
    return licenseObj ? licenseObj.label : license;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
        <MuiLink component={Link} to="/dashboard" color="inherit" underline="hover">
          <Home sx={{ mr: 0.5 }} fontSize="inherit" />
          Dashboard
        </MuiLink>
        <MuiLink component={Link} to="/model-services" color="inherit" underline="hover">
          <CategoryIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Model Services
        </MuiLink>
        <Typography color="text.primary">Model Hub</Typography>
      </Breadcrumbs>

      <Typography variant="h4" component="h1" gutterBottom>
        Model Hub
      </Typography>
      
      <Typography variant="body1" color="text.secondary" paragraph>
        Discover, explore, and deploy pre-trained models for your applications.
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="model hub tabs">
          <Tab label="All Models" />
          <Tab label="Featured" />
          <Tab label="Trending" />
          <Tab label="My Stars" />
        </Tabs>
      </Box>
      
      <TabPanel value={tabValue} index={0}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                placeholder="Search models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid size={{ xs: 6, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  label="Category"
                >
                  {categories.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 6, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Framework</InputLabel>
                <Select
                  value={selectedFramework}
                  onChange={(e) => setSelectedFramework(e.target.value)}
                  label="Framework"
                >
                  {frameworks.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 6, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel>License</InputLabel>
                <Select
                  value={selectedLicense}
                  onChange={(e) => setSelectedLicense(e.target.value)}
                  label="License"
                >
                  {licenses.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 6, md: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  label="Sort By"
                >
                  {sortOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>
        
        <Grid container spacing={3}>
          {filteredModels.map((model) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={model.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="140"
                  image={model.imageUrl}
                  alt={model.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="div">
                      {model.name}
                    </Typography>
                    <Tooltip title={model.isStarred ? "Unstar" : "Star"}>
                      <IconButton onClick={() => handleStarModel(model.id)}>
                        {model.isStarred ? <Star color="primary" /> : <StarBorder />}
                      </IconButton>
                    </Tooltip>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {model.description}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    {model.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                    ))}
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Rating value={model.rating} precision={0.1} readOnly size="small" />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {model.rating}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {model.downloads.toLocaleString()} downloads
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {model.size}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Avatar src={model.authorAvatar} sx={{ width: 20, height: 20, mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      {model.author}
                    </Typography>
                  </Box>
                </CardContent>
                
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => handleModelClick(model)}
                    startIcon={<Visibility />}
                  >
                    View Details
                  </Button>
                  <Button
                    size="small"
                    onClick={() => handleDeployModel(model.id)}
                    startIcon={<CloudDownload />}
                  >
                    Deploy
                  </Button>
                  <Tooltip title={model.isLiked ? "Unlike" : "Like"}>
                    <IconButton onClick={() => handleLikeModel(model.id)}>
                      {model.isLiked ? <Favorite color="error" /> : <FavoriteBorder />}
                    </IconButton>
                  </Tooltip>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
        
        {filteredModels.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              No models found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search or filter criteria
            </Typography>
          </Box>
        )}
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        <Typography variant="h6" gutterBottom>
          Featured Models
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Hand-picked models by our team for their quality and performance.
        </Typography>
        
        <Grid container spacing={3}>
          {models.filter(m => m.isStarred).map((model) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={model.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="140"
                  image={model.imageUrl}
                  alt={model.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="div">
                      {model.name}
                    </Typography>
                    <Star color="primary" />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {model.description}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    {model.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                    ))}
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Rating value={model.rating} precision={0.1} readOnly size="small" />
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {model.rating}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {formatNumber(model.downloads)} downloads
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {model.size}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Avatar src={model.authorAvatar} sx={{ width: 20, height: 20, mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      {model.author}
                    </Typography>
                  </Box>
                </CardContent>
                
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => handleModelClick(model)}
                    startIcon={<Visibility />}
                  >
                    View Details
                  </Button>
                  <Button
                    size="small"
                    onClick={() => handleDeployModel(model.id)}
                    startIcon={<CloudDownload />}
                  >
                    Deploy
                  </Button>
                  <Tooltip title={model.isLiked ? "Unlike" : "Like"}>
                    <IconButton onClick={() => handleLikeModel(model.id)}>
                      {model.isLiked ? <Favorite color="error" /> : <FavoriteBorder />}
                    </IconButton>
                  </Tooltip>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>
      
      <TabPanel value={tabValue} index={2}>
        <Typography variant="h6" gutterBottom>
          Trending Models
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Models that are gaining popularity in the community.
        </Typography>
        
        <Grid container spacing={3}>
          {[...models]
            .sort((a, b) => b.likes - a.likes)
            .slice(0, 6)
            .map((model) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={model.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardMedia
                    component="img"
                    height="140"
                    image={model.imageUrl}
                    alt={model.name}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="h6" component="div">
                        {model.name}
                      </Typography>
                      <TrendingUp color="secondary" />
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {model.description}
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      {model.tags.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))}
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Rating value={model.rating} precision={0.1} readOnly size="small" />
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {model.rating}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {formatNumber(model.downloads)} downloads
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {model.size}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar src={model.authorAvatar} sx={{ width: 20, height: 20, mr: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        {model.author}
                      </Typography>
                    </Box>
                  </CardContent>
                  
                  <CardActions>
                    <Button
                      size="small"
                      onClick={() => handleModelClick(model)}
                      startIcon={<Visibility />}
                    >
                      View Details
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handleDeployModel(model.id)}
                      startIcon={<CloudDownload />}
                    >
                      Deploy
                    </Button>
                    <Tooltip title={model.isLiked ? "Unlike" : "Like"}>
                      <IconButton onClick={() => handleLikeModel(model.id)}>
                        {model.isLiked ? <Favorite color="error" /> : <FavoriteBorder />}
                      </IconButton>
                    </Tooltip>
                  </CardActions>
                </Card>
              </Grid>
            ))}
        </Grid>
      </TabPanel>
      
      <TabPanel value={tabValue} index={3}>
        <Typography variant="h6" gutterBottom>
          My Starred Models
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Models you have starred for quick access.
        </Typography>
        
        {models.filter(m => m.isStarred).length > 0 ? (
          <Grid container spacing={3}>
            {models.filter(m => m.isStarred).map((model) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={model.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardMedia
                    component="img"
                    height="140"
                    image={model.imageUrl}
                    alt={model.name}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="h6" component="div">
                        {model.name}
                      </Typography>
                      <Star color="primary" />
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {model.description}
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      {model.tags.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))}
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Rating value={model.rating} precision={0.1} readOnly size="small" />
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {model.rating}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {formatNumber(model.downloads)} downloads
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {model.size}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar src={model.authorAvatar} sx={{ width: 20, height: 20, mr: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        {model.author}
                      </Typography>
                    </Box>
                  </CardContent>
                  
                  <CardActions>
                    <Button
                      size="small"
                      onClick={() => handleModelClick(model)}
                      startIcon={<Visibility />}
                    >
                      View Details
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handleDeployModel(model.id)}
                      startIcon={<CloudDownload />}
                    >
                      Deploy
                    </Button>
                    <Tooltip title={model.isLiked ? "Unlike" : "Like"}>
                      <IconButton onClick={() => handleLikeModel(model.id)}>
                        {model.isLiked ? <Favorite color="error" /> : <FavoriteBorder />}
                      </IconButton>
                    </Tooltip>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary">
              You haven't starred any models yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Browse models and star your favorites for quick access
            </Typography>
          </Box>
        )}
      </TabPanel>
      
      <Dialog
        open={modelDetailOpen}
        onClose={handleCloseModelDetail}
        maxWidth="md"
        fullWidth
      >
        {selectedModel && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h5">{selectedModel.name}</Typography>
                <IconButton onClick={handleCloseModelDetail}>
                  <Info />
                </IconButton>
              </Box>
            </DialogTitle>
            
            <DialogContent>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={selectedModel.imageUrl}
                    alt={selectedModel.name}
                    sx={{ borderRadius: 1 }}
                  />
                  
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Tags
                    </Typography>
                    <Box>
                      {selectedModel.tags.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))}
                    </Box>
                  </Box>
                  
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Author
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar src={selectedModel.authorAvatar} sx={{ width: 24, height: 24, mr: 1 }} />
                      <Typography variant="body2">{selectedModel.author}</Typography>
                    </Box>
                  </Box>
                </Grid>
                
                <Grid size={{ xs: 12, md: 8 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Description
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {selectedModel.description}
                  </Typography>
                  
                  <Typography variant="subtitle1" gutterBottom>
                    Performance Metrics
                  </Typography>
                  <TableContainer component={Paper} sx={{ mb: 2 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Metric</TableCell>
                          <TableCell>Value</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>Accuracy</TableCell>
                          <TableCell>{selectedModel.performance.accuracy}%</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Latency</TableCell>
                          <TableCell>{selectedModel.performance.latency}ms</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Throughput</TableCell>
                          <TableCell>{selectedModel.performance.throughput} req/s</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                  
                  <Typography variant="subtitle1" gutterBottom>
                    Requirements
                  </Typography>
                  <List dense>
                    {selectedModel.requirements.map((req, index) => (
                      <ListItem key={index}>
                        <ListItemText primary={req} />
                      </ListItem>
                    ))}
                  </List>
                  
                  <Typography variant="subtitle1" gutterBottom>
                    License
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {getLicenseName(selectedModel.license)}
                  </Typography>
                  
                  <Typography variant="subtitle1" gutterBottom>
                    Last Updated
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {new Date(selectedModel.lastUpdated).toLocaleDateString()}
                  </Typography>
                </Grid>
              </Grid>
            </DialogContent>
            
            <DialogActions>
              <Button onClick={handleCloseModelDetail}>Close</Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleDeployModel(selectedModel.id)}
                endIcon={<ArrowForward />}
              >
                Deploy Model
              </Button>
            </DialogActions>
          </>
        )}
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

export default ModelHub;