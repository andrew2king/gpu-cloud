import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Tabs,
  Tab,
  Chip,
  Divider,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Grid,
  TextField,
  InputAdornment,
  Badge,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemAvatar,
  Avatar,
  useTheme,
  alpha
} from '@mui/material';
import {
  Search,
  FilterList,
  MoreVert,
  Add,
  Code,
  CloudUpload,
  Star,
  StarBorder,
  Visibility,
  Download,
  ExpandMore,
  Science,
  Image,
  Movie,
  MusicNote,
  TextFields,
  Analytics,
  Memory,
  Speed,
  Settings,
  CheckCircle,
  Category,
  Label,
  Description,
  Person,
  Schedule,
  TrendingUp,
  Favorite
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  author: string;
  rating: number;
  downloads: number;
  createdAt: string;
  updatedAt: string;
  isFeatured: boolean;
  isOfficial: boolean;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  gpuType: string;
  gpuCount: number;
  memory: number;
  runtime: string;
  thumbnail?: string;
  preview?: string;
  codeSize: number;
  dependencies: string[];
  entryPoint: string;
  parameters: Array<{
    name: string;
    type: string;
    description: string;
    required: boolean;
    defaultValue?: any;
  }>;
  outputs: Array<{
    name: string;
    type: string;
    description: string;
  }>;
  examples: Array<{
    title: string;
    description: string;
    input: any;
    output: any;
  }>;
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
      id={`template-tabpanel-${index}`}
      aria-labelledby={`template-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const FunctionTemplateLibrary: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [useTemplateDialogOpen, setUseTemplateDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // 模拟模板数据
  const [templates, setTemplates] = useState<Template[]>([
    {
      id: 'tpl-12345',
      name: '图像分类模型',
      description: '使用预训练的ResNet50模型进行图像分类，支持1000种常见物体识别',
      category: 'computer-vision',
      tags: ['图像分类', 'ResNet', '预训练模型', 'CNN'],
      author: 'GPU云团队',
      rating: 4.8,
      downloads: 12543,
      createdAt: '2023-08-15T08:30:00Z',
      updatedAt: '2023-10-20T14:45:00Z',
      isFeatured: true,
      isOfficial: true,
      difficulty: 'intermediate',
      estimatedTime: '15分钟',
      gpuType: 'NVIDIA T4',
      gpuCount: 1,
      memory: 4096,
      runtime: 'Python 3.9',
      thumbnail: '/templates/image-classification.jpg',
      codeSize: 2048000,
      dependencies: ['torch', 'torchvision', 'Pillow', 'numpy'],
      entryPoint: 'main.py',
      parameters: [
        {
          name: 'image_url',
          type: 'string',
          description: '要分类的图像URL',
          required: true
        },
        {
          name: 'top_k',
          type: 'integer',
          description: '返回前K个最可能的分类结果',
          required: false,
          defaultValue: 5
        }
      ],
      outputs: [
        {
          name: 'predictions',
          type: 'array',
          description: '分类结果数组，包含类别名称和置信度'
        }
      ],
      examples: [
        {
          title: '猫狗分类',
          description: '识别图片中的猫或狗',
          input: { image_url: 'https://example.com/cat.jpg', top_k: 3 },
          output: {
            predictions: [
              { class: 'Egyptian cat', confidence: 0.92 },
              { class: 'tabby cat', confidence: 0.06 },
              { class: 'tiger cat', confidence: 0.02 }
            ]
          }
        }
      ]
    },
    {
      id: 'tpl-12346',
      name: '文本情感分析',
      description: '基于BERT模型的中文文本情感分析，支持正面、负面、中性情感分类',
      category: 'natural-language-processing',
      tags: ['情感分析', 'BERT', '中文NLP', '文本分类'],
      author: 'NLP研究团队',
      rating: 4.6,
      downloads: 9821,
      createdAt: '2023-07-20T10:15:00Z',
      updatedAt: '2023-10-15T09:30:00Z',
      isFeatured: true,
      isOfficial: true,
      difficulty: 'advanced',
      estimatedTime: '20分钟',
      gpuType: 'NVIDIA V100',
      gpuCount: 1,
      memory: 8192,
      runtime: 'Python 3.8',
      thumbnail: '/templates/sentiment-analysis.jpg',
      codeSize: 3072000,
      dependencies: ['torch', 'transformers', 'numpy'],
      entryPoint: 'main.py',
      parameters: [
        {
          name: 'text',
          type: 'string',
          description: '要分析的文本内容',
          required: true
        },
        {
          name: 'model_name',
          type: 'string',
          description: '使用的BERT模型名称',
          required: false,
          defaultValue: 'bert-base-chinese'
        }
      ],
      outputs: [
        {
          name: 'sentiment',
          type: 'string',
          description: '情感分类结果：positive, negative, neutral'
        },
        {
          name: 'confidence',
          type: 'float',
          description: '置信度分数'
        },
        {
          name: 'scores',
          type: 'object',
          description: '各类别的详细分数'
        }
      ],
      examples: [
        {
          title: '商品评论分析',
          description: '分析商品评论的情感倾向',
          input: { text: '这个产品质量很好，性价比高，强烈推荐！', model_name: 'bert-base-chinese' },
          output: {
            sentiment: 'positive',
            confidence: 0.98,
            scores: {
              positive: 0.98,
              negative: 0.01,
              neutral: 0.01
            }
          }
        }
      ]
    },
    {
      id: 'tpl-12347',
      name: '目标检测',
      description: '使用YOLOv5模型进行实时目标检测，支持80种常见物体识别和定位',
      category: 'computer-vision',
      tags: ['目标检测', 'YOLO', '实时检测', '物体定位'],
      author: '计算机视觉团队',
      rating: 4.7,
      downloads: 15230,
      createdAt: '2023-09-05T14:20:00Z',
      updatedAt: '2023-10-18T11:25:00Z',
      isFeatured: true,
      isOfficial: true,
      difficulty: 'advanced',
      estimatedTime: '25分钟',
      gpuType: 'NVIDIA A100',
      gpuCount: 1,
      memory: 8192,
      runtime: 'Python 3.9',
      thumbnail: '/templates/object-detection.jpg',
      codeSize: 5120000,
      dependencies: ['torch', 'torchvision', 'numpy', 'opencv-python'],
      entryPoint: 'main.py',
      parameters: [
        {
          name: 'image_url',
          type: 'string',
          description: '要检测的图像URL',
          required: true
        },
        {
          name: 'confidence_threshold',
          type: 'float',
          description: '检测置信度阈值',
          required: false,
          defaultValue: 0.5
        },
        {
          name: 'iou_threshold',
          type: 'float',
          description: '非极大值抑制的IOU阈值',
          required: false,
          defaultValue: 0.45
        }
      ],
      outputs: [
        {
          name: 'detections',
          type: 'array',
          description: '检测结果数组，包含边界框、类别和置信度'
        },
        {
          name: 'image_with_boxes',
          type: 'string',
          description: '带有检测框的图像URL'
        }
      ],
      examples: [
        {
          title: '街道场景检测',
          description: '检测街道场景中的行人、车辆等物体',
          input: { 
            image_url: 'https://example.com/street.jpg', 
            confidence_threshold: 0.6,
            iou_threshold: 0.45
          },
          output: {
            detections: [
              { bbox: [100, 200, 150, 300], class: 'person', confidence: 0.92 },
              { bbox: [300, 180, 450, 350], class: 'car', confidence: 0.87 },
              { bbox: [500, 190, 650, 340], class: 'car', confidence: 0.85 }
            ],
            image_with_boxes: 'https://example.com/street_result.jpg'
          }
        }
      ]
    },
    {
      id: 'tpl-12348',
      name: '音频转文本',
      description: '基于Whisper模型的音频转文本功能，支持多种语言和方言识别',
      category: 'audio-processing',
      tags: ['语音识别', 'Whisper', '音频转文本', '多语言'],
      author: '音频处理团队',
      rating: 4.5,
      downloads: 7654,
      createdAt: '2023-08-25T09:45:00Z',
      updatedAt: '2023-10-10T16:20:00Z',
      isFeatured: false,
      isOfficial: true,
      difficulty: 'intermediate',
      estimatedTime: '18分钟',
      gpuType: 'NVIDIA T4',
      gpuCount: 1,
      memory: 4096,
      runtime: 'Python 3.9',
      thumbnail: '/templates/speech-to-text.jpg',
      codeSize: 2560000,
      dependencies: ['torch', 'transformers', 'librosa', 'numpy'],
      entryPoint: 'main.py',
      parameters: [
        {
          name: 'audio_url',
          type: 'string',
          description: '要转换的音频URL',
          required: true
        },
        {
          name: 'model_size',
          type: 'string',
          description: 'Whisper模型大小',
          required: false,
          defaultValue: 'base'
        },
        {
          name: 'language',
          type: 'string',
          description: '音频语言代码',
          required: false
        }
      ],
      outputs: [
        {
          name: 'text',
          type: 'string',
          description: '转换后的文本内容'
        },
        {
          name: 'segments',
          type: 'array',
          description: '音频分段转录结果'
        },
        {
          name: 'language_detected',
          type: 'string',
          description: '检测到的语言'
        }
      ],
      examples: [
        {
          title: '英文演讲转录',
          description: '将英文演讲音频转换为文本',
          input: { 
            audio_url: 'https://example.com/speech.mp3', 
            model_size: 'base',
            language: 'en'
          },
          output: {
            text: 'Hello everyone, today I\'m going to talk about the future of artificial intelligence...',
            segments: [
              { start: 0.0, end: 5.2, text: 'Hello everyone, today I\'m going to talk about' },
              { start: 5.2, end: 10.8, text: 'the future of artificial intelligence...' }
            ],
            language_detected: 'en'
          }
        }
      ]
    },
    {
      id: 'tpl-12349',
      name: '数据增强',
      description: '用于图像数据增强的函数，支持旋转、翻转、缩放、裁剪等多种增强方法',
      category: 'data-processing',
      tags: ['数据增强', '图像处理', '数据预处理', '深度学习'],
      author: '数据科学团队',
      rating: 4.3,
      downloads: 5432,
      createdAt: '2023-07-15T11:30:00Z',
      updatedAt: '2023-09-28T13:15:00Z',
      isFeatured: false,
      isOfficial: true,
      difficulty: 'beginner',
      estimatedTime: '10分钟',
      gpuType: 'NVIDIA T4',
      gpuCount: 1,
      memory: 2048,
      runtime: 'Python 3.8',
      thumbnail: '/templates/data-augmentation.jpg',
      codeSize: 1024000,
      dependencies: ['torch', 'torchvision', 'numpy', 'Pillow'],
      entryPoint: 'main.py',
      parameters: [
        {
          name: 'image_url',
          type: 'string',
          description: '要增强的图像URL',
          required: true
        },
        {
          name: 'augmentations',
          type: 'array',
          description: '要应用的增强方法列表',
          required: false,
          defaultValue: ['horizontal_flip', 'rotation', 'color_jitter']
        },
        {
          name: 'num_samples',
          type: 'integer',
          description: '生成的增强样本数量',
          required: false,
          defaultValue: 5
        }
      ],
      outputs: [
        {
          name: 'augmented_images',
          type: 'array',
          description: '增强后的图像URL数组'
        },
        {
          name: 'applied_transforms',
          type: 'array',
          description: '应用的变换列表'
        }
      ],
      examples: [
        {
          title: '基本图像增强',
          description: '对图像进行基本的数据增强',
          input: { 
            image_url: 'https://example.com/image.jpg', 
            augmentations: ['horizontal_flip', 'rotation'],
            num_samples: 3
          },
          output: {
            augmented_images: [
              'https://example.com/image_aug_1.jpg',
              'https://example.com/image_aug_2.jpg',
              'https://example.com/image_aug_3.jpg'
            ],
            applied_transforms: ['horizontal_flip', 'rotation']
          }
        }
      ]
    },
    {
      id: 'tpl-12350',
      name: '风格迁移',
      description: '使用神经风格迁移技术将一张图像的内容与另一张图像的艺术风格相结合',
      category: 'computer-vision',
      tags: ['风格迁移', '艺术风格', '图像生成', '深度学习'],
      author: '生成式AI团队',
      rating: 4.9,
      downloads: 8765,
      createdAt: '2023-09-12T15:40:00Z',
      updatedAt: '2023-10-22T10:55:00Z',
      isFeatured: true,
      isOfficial: true,
      difficulty: 'advanced',
      estimatedTime: '30分钟',
      gpuType: 'NVIDIA A100',
      gpuCount: 1,
      memory: 8192,
      runtime: 'Python 3.9',
      thumbnail: '/templates/style-transfer.jpg',
      codeSize: 4096000,
      dependencies: ['torch', 'torchvision', 'numpy', 'Pillow'],
      entryPoint: 'main.py',
      parameters: [
        {
          name: 'content_image_url',
          type: 'string',
          description: '内容图像URL',
          required: true
        },
        {
          name: 'style_image_url',
          type: 'string',
          description: '风格图像URL',
          required: true
        },
        {
          name: 'num_steps',
          type: 'integer',
          description: '优化迭代次数',
          required: false,
          defaultValue: 300
        },
        {
          name: 'style_weight',
          type: 'float',
          description: '风格损失权重',
          required: false,
          defaultValue: 1000000
        },
        {
          name: 'content_weight',
          type: 'float',
          description: '内容损失权重',
          required: false,
          defaultValue: 1
        }
      ],
      outputs: [
        {
          name: 'styled_image_url',
          type: 'string',
          description: '风格迁移后的图像URL'
        },
        {
          name: 'loss_history',
          type: 'array',
          description: '训练过程中的损失历史'
        }
      ],
      examples: [
        {
          title: '梵高风格迁移',
          description: '将普通照片转换为梵高风格',
          input: { 
            content_image_url: 'https://example.com/photo.jpg', 
            style_image_url: 'https://example.com/vangogh.jpg',
            num_steps: 300,
            style_weight: 1000000,
            content_weight: 1
          },
          output: {
            styled_image_url: 'https://example.com/styled_photo.jpg',
            loss_history: [0.5, 0.3, 0.2, 0.15, 0.1]
          }
        }
      ]
    }
  ]);

  // 模板分类
  const categories = [
    { id: 'all', name: '全部', icon: <Category /> },
    { id: 'computer-vision', name: '计算机视觉', icon: <Image /> },
    { id: 'natural-language-processing', name: '自然语言处理', icon: <TextFields /> },
    { id: 'audio-processing', name: '音频处理', icon: <MusicNote /> },
    { id: 'data-processing', name: '数据处理', icon: <Analytics /> },
    { id: 'generative-ai', name: '生成式AI', icon: <Science /> }
  ];

  // 难度级别
  const difficultyLevels = [
    { id: 'all', name: '全部' },
    { id: 'beginner', name: '初级' },
    { id: 'intermediate', name: '中级' },
    { id: 'advanced', name: '高级' }
  ];

  // 排序选项
  const sortOptions = [
    { id: 'popularity', name: '最受欢迎' },
    { id: 'newest', name: '最新发布' },
    { id: 'rating', name: '评分最高' },
    { id: 'downloads', name: '下载最多' }
  ];

  useEffect(() => {
    // 模拟API调用
    const fetchData = async () => {
      setLoading(true);
      // 模拟网络延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  const handleDifficultyChange = (difficulty: string) => {
    setSelectedDifficulty(difficulty);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, template: Template) => {
    setAnchorEl(event.currentTarget);
    setSelectedTemplate(template);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handlePreviewClick = () => {
    setPreviewDialogOpen(true);
    handleMenuClose();
  };

  const handlePreviewDialogClose = () => {
    setPreviewDialogOpen(false);
    setSelectedTemplate(null);
  };

  const handleUseTemplateClick = () => {
    setUseTemplateDialogOpen(true);
    handleMenuClose();
  };

  const handleUseTemplateDialogClose = () => {
    setUseTemplateDialogOpen(false);
    setSelectedTemplate(null);
  };

  const handleUseTemplateConfirm = () => {
    if (selectedTemplate) {
      // 模拟使用模板创建函数
      setSnackbar({
        open: true,
        message: `正在使用模板 "${selectedTemplate.name}" 创建函数...`,
        severity: 'info'
      });
      
      // 模拟延迟后跳转到创建函数页面
      setTimeout(() => {
        // 这里应该跳转到创建函数页面，并传递模板ID
        // window.location.href = `/serverless-gpu/create-function?template=${selectedTemplate.id}`;
        setSnackbar({
          open: true,
          message: `已使用模板 "${selectedTemplate.name}" 创建函数`,
          severity: 'success'
        });
      }, 1500);
    }
    setUseTemplateDialogOpen(false);
    setSelectedTemplate(null);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatMemory = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(1)} GB`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'success';
      case 'intermediate':
        return 'warning';
      case 'advanced':
        return 'error';
      default:
        return 'default';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '初级';
      case 'intermediate':
        return '中级';
      case 'advanced':
        return '高级';
      default:
        return difficulty;
    }
  };

  const getCategoryIcon = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat ? cat.icon : <Category />;
  };

  const getCategoryName = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat ? cat.name : category;
  };

  // 过滤和排序模板
  const filteredTemplates = templates
    .filter(template => {
      // 搜索过滤
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          template.name.toLowerCase().includes(searchLower) ||
          template.description.toLowerCase().includes(searchLower) ||
          template.tags.some(tag => tag.toLowerCase().includes(searchLower))
        );
      }
      return true;
    })
    .filter(template => {
      // 分类过滤
      if (selectedCategory !== 'all') {
        return template.category === selectedCategory;
      }
      return true;
    })
    .filter(template => {
      // 难度过滤
      if (selectedDifficulty !== 'all') {
        return template.difficulty === selectedDifficulty;
      }
      return true;
    })
    .sort((a, b) => {
      // 排序
      switch (sortBy) {
        case 'newest':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'rating':
          return b.rating - a.rating;
        case 'downloads':
          return b.downloads - a.downloads;
        case 'popularity':
        default:
          // 综合评分：评分 * 0.6 + 下载量 * 0.4
          const scoreA = a.rating * 0.6 + Math.log(a.downloads) * 0.4;
          const scoreB = b.rating * 0.6 + Math.log(b.downloads) * 0.4;
          return scoreB - scoreA;
      }
    });

  const renderTemplateCard = (template: Template) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardMedia
        component="div"
        sx={{
          pt: '56.25%', // 16:9
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {template.thumbnail ? (
          <img 
            src={template.thumbnail} 
            alt={template.name}
            style={{ 
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        ) : (
          <Box sx={{ textAlign: 'center', p: 2 }}>
            {getCategoryIcon(template.category)}
          </Box>
        )}
        {template.isFeatured && (
          <Chip 
            label="精选" 
            color="primary" 
            size="small" 
            sx={{ 
              position: 'absolute', 
              top: 8, 
              left: 8 
            }} 
          />
        )}
        {template.isOfficial && (
          <Chip 
            label="官方" 
            color="secondary" 
            size="small" 
            sx={{ 
              position: 'absolute', 
              top: 8, 
              right: 8 
            }} 
          />
        )}
      </CardMedia>
      
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="h6" component="div" gutterBottom>
            {template.name}
          </Typography>
          <IconButton
            aria-label="更多"
            aria-controls="template-menu"
            aria-haspopup="true"
            onClick={(e) => handleMenuClick(e, template)}
          >
            <MoreVert />
          </IconButton>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, height: 60, overflow: 'hidden' }}>
          {template.description}
        </Typography>
        
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
          <Chip 
            label={getCategoryName(template.category)} 
            size="small" 
            variant="outlined" 
            icon={getCategoryIcon(template.category)}
          />
          <Chip 
            label={getDifficultyText(template.difficulty)} 
            size="small" 
            color={getDifficultyColor(template.difficulty)} 
          />
          <Chip 
            label={`${template.gpuType} × ${template.gpuCount}`} 
            size="small" 
            variant="outlined" 
            icon={<Memory />}
          />
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Star sx={{ color: 'warning.main', mr: 0.5 }} fontSize="small" />
            <Typography variant="body2">{template.rating.toFixed(1)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Download sx={{ color: 'text.secondary', mr: 0.5 }} fontSize="small" />
            <Typography variant="body2">{template.downloads.toLocaleString()}</Typography>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
          {template.tags.slice(0, 3).map((tag, index) => (
            <Chip 
              key={index} 
              label={tag} 
              size="small" 
              variant="outlined" 
              sx={{ fontSize: '0.7rem' }} 
            />
          ))}
          {template.tags.length > 3 && (
            <Chip 
              label={`+${template.tags.length - 3}`} 
              size="small" 
              variant="outlined" 
              sx={{ fontSize: '0.7rem' }} 
            />
          )}
        </Box>
      </CardContent>
      
      <CardActions>
        <Button 
          size="small" 
          startIcon={<Visibility />}
          onClick={() => {
            setSelectedTemplate(template);
            setPreviewDialogOpen(true);
          }}
        >
          预览
        </Button>
        <Button 
          size="small" 
          startIcon={<Code />}
          onClick={() => {
            setSelectedTemplate(template);
            setUseTemplateDialogOpen(true);
          }}
        >
          使用模板
        </Button>
      </CardActions>
    </Card>
  );

  const renderTemplatePreview = () => {
    if (!selectedTemplate) return null;

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          {selectedTemplate.name}
        </Typography>
        
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          <Chip 
            label={getCategoryName(selectedTemplate.category)} 
            size="small" 
            variant="outlined" 
            icon={getCategoryIcon(selectedTemplate.category)}
          />
          <Chip 
            label={getDifficultyText(selectedTemplate.difficulty)} 
            size="small" 
            color={getDifficultyColor(selectedTemplate.difficulty)} 
          />
          <Chip 
            label={`${selectedTemplate.gpuType} × ${selectedTemplate.gpuCount}`} 
            size="small" 
            variant="outlined" 
            icon={<Memory />}
          />
          <Chip 
            label={selectedTemplate.runtime} 
            size="small" 
            variant="outlined" 
            icon={<Settings />}
          />
          {selectedTemplate.isFeatured && (
            <Chip label="精选" color="primary" size="small" />
          )}
          {selectedTemplate.isOfficial && (
            <Chip label="官方" color="secondary" size="small" />
          )}
        </Box>
        
        <Typography variant="body1" paragraph>
          {selectedTemplate.description}
        </Typography>
        
        <Divider sx={{ my: 2 }} />
        
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              基本信息
            </Typography>
            <List dense>
              <ListItem>
                <ListItemText primary="作者" secondary={selectedTemplate.author} />
              </ListItem>
              <ListItem>
                <ListItemText primary="评分" secondary={`${selectedTemplate.rating.toFixed(1)} / 5.0`} />
              </ListItem>
              <ListItem>
                <ListItemText primary="下载次数" secondary={selectedTemplate.downloads.toLocaleString()} />
              </ListItem>
              <ListItem>
                <ListItemText primary="预计时间" secondary={selectedTemplate.estimatedTime} />
              </ListItem>
              <ListItem>
                <ListItemText primary="代码大小" secondary={formatMemory(selectedTemplate.codeSize)} />
              </ListItem>
              <ListItem>
                <ListItemText primary="创建时间" secondary={formatDate(selectedTemplate.createdAt)} />
              </ListItem>
              <ListItem>
                <ListItemText primary="更新时间" secondary={formatDate(selectedTemplate.updatedAt)} />
              </ListItem>
            </List>
          </Grid>
          
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              技术规格
            </Typography>
            <List dense>
              <ListItem>
                <ListItemText primary="运行时" secondary={selectedTemplate.runtime} />
              </ListItem>
              <ListItem>
                <ListItemText primary="GPU配置" secondary={`${selectedTemplate.gpuType} × ${selectedTemplate.gpuCount}`} />
              </ListItem>
              <ListItem>
                <ListItemText primary="内存" secondary={formatMemory(selectedTemplate.memory)} />
              </ListItem>
              <ListItem>
                <ListItemText primary="入口文件" secondary={selectedTemplate.entryPoint} />
              </ListItem>
            </List>
            
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ mt: 2 }}>
              依赖库
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {selectedTemplate.dependencies.map((dep, index) => (
                <Chip key={index} label={dep} size="small" variant="outlined" />
              ))}
            </Box>
          </Grid>
        </Grid>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
          标签
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
          {selectedTemplate.tags.map((tag, index) => (
            <Chip key={index} label={tag} size="small" />
          ))}
        </Box>
        
        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
          输入参数
        </Typography>
        <TableContainer component={Paper} sx={{ mb: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>参数名</TableCell>
                <TableCell>类型</TableCell>
                <TableCell>描述</TableCell>
                <TableCell>必需</TableCell>
                <TableCell>默认值</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {selectedTemplate.parameters.map((param, index) => (
                <TableRow key={index}>
                  <TableCell>{param.name}</TableCell>
                  <TableCell>{param.type}</TableCell>
                  <TableCell>{param.description}</TableCell>
                  <TableCell>{param.required ? '是' : '否'}</TableCell>
                  <TableCell>{param.defaultValue !== undefined ? String(param.defaultValue) : '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
          输出参数
        </Typography>
        <TableContainer component={Paper} sx={{ mb: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>参数名</TableCell>
                <TableCell>类型</TableCell>
                <TableCell>描述</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {selectedTemplate.outputs.map((output, index) => (
                <TableRow key={index}>
                  <TableCell>{output.name}</TableCell>
                  <TableCell>{output.type}</TableCell>
                  <TableCell>{output.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        {selectedTemplate.examples.length > 0 && (
          <>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              使用示例
            </Typography>
            {selectedTemplate.examples.map((example, index) => (
              <Accordion key={index} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography>{example.title}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" paragraph>
                    {example.description}
                  </Typography>
                  
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    输入
                  </Typography>
                  <Box component="pre" sx={{ p: 1, bgcolor: 'background.paper', borderRadius: 1, overflow: 'auto' }}>
                    {JSON.stringify(example.input, null, 2)}
                  </Box>
                  
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ mt: 2 }}>
                    输出
                  </Typography>
                  <Box component="pre" sx={{ p: 1, bgcolor: 'background.paper', borderRadius: 1, overflow: 'auto' }}>
                    {JSON.stringify(example.output, null, 2)}
                  </Box>
                </AccordionDetails>
              </Accordion>
            ))}
          </>
        )}
      </Box>
    );
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          函数模板库
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<Add />}
          component={Link}
          to="/serverless-gpu/create-function"
        >
          创建自定义函数
        </Button>
      </Box>

      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="浏览模板" id="template-tab-0" aria-controls="template-tabpanel-0" />
          <Tab label="我的模板" id="template-tab-1" aria-controls="template-tabpanel-1" />
          <Tab label="精选模板" id="template-tab-2" aria-controls="template-tabpanel-2" />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                placeholder="搜索模板..."
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <TextField
                fullWidth
                select
                label="分类"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                SelectProps={{ native: true }}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <TextField
                fullWidth
                select
                label="难度"
                value={selectedDifficulty}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                SelectProps={{ native: true }}
              >
                {difficultyLevels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <TextField
                fullWidth
                select
                label="排序"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                SelectProps={{ native: true }}
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <LinearProgress sx={{ width: '50%' }} />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filteredTemplates.map((template) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={template.id}>
                {renderTemplateCard(template)}
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            您还没有保存任何模板
          </Typography>
          <Button 
            variant="contained" 
            sx={{ mt: 2 }}
            component={Link}
            to="/serverless-gpu/create-function"
          >
            创建函数并保存为模板
          </Button>
        </Paper>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <LinearProgress sx={{ width: '50%' }} />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {templates
              .filter(template => template.isFeatured)
              .map((template) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={template.id}>
                  {renderTemplateCard(template)}
                </Grid>
              ))}
          </Grid>
        )}
      </TabPanel>

      <Menu
        id="template-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handlePreviewClick}>
          <Visibility sx={{ mr: 1 }} /> 预览模板
        </MenuItem>
        <MenuItem onClick={handleUseTemplateClick}>
          <Code sx={{ mr: 1 }} /> 使用模板
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions?template=${selectedTemplate?.id}`}>
          <CloudUpload sx={{ mr: 1 }} /> 查看使用此模板的函数
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Favorite sx={{ mr: 1 }} /> 收藏模板
        </MenuItem>
      </Menu>

      <Dialog
        open={previewDialogOpen}
        onClose={handlePreviewDialogClose}
        aria-labelledby="preview-dialog-title"
        aria-describedby="preview-dialog-description"
        maxWidth="md"
        fullWidth
      >
        <DialogTitle id="preview-dialog-title">
          模板预览
        </DialogTitle>
        <DialogContent dividers>
          {renderTemplatePreview()}
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePreviewDialogClose}>关闭</Button>
          <Button 
            variant="contained" 
            onClick={() => {
              handlePreviewDialogClose();
              setSelectedTemplate(selectedTemplate);
              setUseTemplateDialogOpen(true);
            }}
            startIcon={<Code />}
          >
            使用此模板
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={useTemplateDialogOpen}
        onClose={handleUseTemplateDialogClose}
        aria-labelledby="use-template-dialog-title"
        aria-describedby="use-template-dialog-description"
      >
        <DialogTitle id="use-template-dialog-title">
          使用模板
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要使用模板 "{selectedTemplate?.name}" 创建新函数吗？
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleUseTemplateDialogClose}>取消</Button>
          <Button onClick={handleUseTemplateConfirm} color="primary" autoFocus>
            确认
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

export default FunctionTemplateLibrary;