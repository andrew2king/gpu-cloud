import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem as SelectItem,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Divider,
  FormControlLabel,
  Checkbox,
  RadioGroup,
  Radio,
  FormHelperText,
  TextareaAutosize,
  Paper,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  Tooltip,
  ButtonGroup
} from '@mui/material';
import {
  CloudUpload,
  Code,
  Storage,
  Settings,
  Add,
  Delete,
  Info,
  CheckCircle,
  LibraryBooks as TemplateLibraryIcon
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface EnvVariable {
  key: string;
  value: string;
}

interface Dependency {
  name: string;
  version: string;
}

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  runtime: string;
  code: string;
  entryPoint: string;
  dependencies: Dependency[];
  envVariables: EnvVariable[];
  gpuType: string;
  gpuCount: number;
  memory: number;
  tags: string[];
}

const CreateFunction: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [functionName, setFunctionName] = useState('');
  const [description, setDescription] = useState('');
  const [runtime, setRuntime] = useState('python39');
  const [memory, setMemory] = useState(512);
  const [timeout, setFunctionTimeout] = useState(30);
  const [region, setRegion] = useState('us-west-1');
  const [codeSource, setCodeSource] = useState('inline');
  const [code, setCode] = useState('');
  const [entryPoint, setEntryPoint] = useState('handler');
  const [envVariables, setEnvVariables] = useState<EnvVariable[]>([{ key: '', value: '' }]);
  const [dependencies, setDependencies] = useState<Dependency[]>([{ name: '', version: '' }]);
  const [enableGPU, setEnableGPU] = useState(true);
  const [gpuType, setGpuType] = useState('t4');
  const [gpuCount, setGpuCount] = useState(1);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  
  // 从URL参数获取模板ID
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const templateId = queryParams.get('template');
    if (templateId) {
      handleTemplateSelect(templateId);
    }
  }, []);

  const steps = ['配置', '代码与依赖', '审核与创建'];

  const runtimes = [
    { value: 'python38', label: 'Python 3.8' },
    { value: 'python39', label: 'Python 3.9' },
    { value: 'python310', label: 'Python 3.10' },
    { value: 'nodejs16', label: 'Node.js 16' },
    { value: 'nodejs18', label: 'Node.js 18' },
  ];

  const regions = [
    { value: 'us-west-1', label: '美国西部 (北加利福尼亚)' },
    { value: 'us-west-2', label: '美国西部 (俄勒冈)' },
    { value: 'us-east-1', label: '美国东部 (弗吉尼亚北部)' },
    { value: 'eu-west-1', label: '欧洲 (爱尔兰)' },
    { value: 'ap-southeast-1', label: '亚太地区 (新加坡)' },
  ];

  const gpuTypes = [
    { value: 't4', label: 'NVIDIA T4', memory: 16, price: 0.15 },
    { value: 'v100', label: 'NVIDIA V100', memory: 32, price: 0.35 },
    { value: 'a100', label: 'NVIDIA A100', memory: 80, price: 0.75 },
  ];

  const templates: Template[] = [
    {
      id: 'image-classification',
      name: '图像分类',
      description: '使用深度学习模型对图像进行分类的模板',
      category: '计算机视觉',
      runtime: 'python39',
      code: `import torch
import torchvision
import torchvision.transforms as transforms
from PIL import Image
import io
import base64
import json

# 加载预训练模型
model = torchvision.models.resnet18(pretrained=True)
model.eval()

def handler(event, context):
    try:
        # 从事件中获取图像数据
        image_data = event.get('image', '')
        if not image_data:
            return {'error': 'No image data provided'}
            
        # 解码base64图像
        if isinstance(image_data, str):
            image_bytes = base64.b64decode(image_data)
        else:
            image_bytes = image_data
            
        # 预处理图像
        image = Image.open(io.BytesIO(image_bytes))
        preprocess = transforms.Compose([
            transforms.Resize(256),
            transforms.CenterCrop(224),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ])
        input_tensor = preprocess(image)
        input_batch = input_tensor.unsqueeze(0)
        
        # 使用GPU（如果可用）
        if torch.cuda.is_available():
            input_batch = input_batch.to('cuda')
            model.to('cuda')
            
        # 进行预测
        with torch.no_grad():
            output = model(input_batch)
            
        # 获取预测结果
        _, index = torch.max(output, 1)
        percentage = torch.nn.functional.softmax(output, dim=1)[0] * 100
        
        # 返回结果
        return {
            'class_index': index.item(),
            'confidence': percentage[index.item()].item(),
            'message': f'Predicted class: {index.item()} with confidence: {percentage[index.item()].item():.2f}%'
        }
    except Exception as e:
        return {'error': str(e)}`,
      entryPoint: 'handler',
      dependencies: [
        { name: 'torch', version: '1.12.1' },
        { name: 'torchvision', version: '0.13.1' },
        { name: 'Pillow', version: '9.2.0' }
      ],
      envVariables: [],
      gpuType: 't4',
      gpuCount: 1,
      memory: 2048,
      tags: ['计算机视觉', '深度学习', '图像分类']
    },
    {
      id: 'text-sentiment',
      name: '文本情感分析',
      description: '使用自然语言处理技术分析文本情感的模板',
      category: '自然语言处理',
      runtime: 'python39',
      code: `import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import json

# 加载模型和分词器
model_name = "bert-base-chinese"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSequenceClassification.from_pretrained(model_name)

def handler(event, context):
    try:
        # 从事件中获取文本
        text = event.get('text', '')
        if not text:
            return {'error': 'No text provided'}
            
        # 分词
        inputs = tokenizer(text, return_tensors="pt", padding=True, truncation=True, max_length=512)
        
        # 使用GPU（如果可用）
        if torch.cuda.is_available():
            model.to('cuda')
            inputs = {k: v.to('cuda') for k, v in inputs.items()}
            
        # 进行预测
        with torch.no_grad():
            outputs = model(**inputs)
            predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
            predicted_class = torch.argmax(predictions, dim=1).item()
            confidence = predictions[0][predicted_class].item()
            
        # 映射到情感标签
        sentiment_labels = ["负面", "中性", "正面"]
        sentiment = sentiment_labels[predicted_class]
        
        # 返回结果
        return {
            'text': text,
            'sentiment': sentiment,
            'sentiment_id': predicted_class,
            'confidence': confidence,
            'message': f'Text sentiment: {sentiment} with confidence: {confidence:.2f}'
        }
    except Exception as e:
        return {'error': str(e)}`,
      entryPoint: 'handler',
      dependencies: [
        { name: 'torch', version: '1.12.1' },
        { name: 'transformers', version: '4.21.3' }
      ],
      envVariables: [],
      gpuType: 't4',
      gpuCount: 1,
      memory: 2048,
      tags: ['自然语言处理', '情感分析', 'BERT']
    },
    {
      id: 'object-detection',
      name: '目标检测',
      description: '使用深度学习模型检测图像中的对象的模板',
      category: '计算机视觉',
      runtime: 'python39',
      code: `import torch
import torchvision
from torchvision.models.detection import fasterrcnn_resnet50_fpn
from torchvision.transforms import functional as F
from PIL import Image, ImageDraw
import io
import base64
import json

# 加载预训练模型
model = fasterrcnn_resnet50_fpn(pretrained=True)
model.eval()

# COCO类别名称
COCO_INSTANCE_CATEGORY_NAMES = [
    '__background__', 'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus',
    'train', 'truck', 'boat', 'traffic light', 'fire hydrant', 'N/A', 'stop sign',
    'parking meter', 'bench', 'bird', 'cat', 'dog', 'horse', 'sheep', 'cow',
    'elephant', 'bear', 'zebra', 'giraffe', 'N/A', 'backpack', 'umbrella', 'N/A', 'N/A',
    'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball',
    'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket',
    'bottle', 'N/A', 'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl',
    'banana', 'apple', 'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza',
    'donut', 'cake', 'chair', 'couch', 'potted plant', 'bed', 'N/A', 'dining table',
    'N/A', 'N/A', 'toilet', 'N/A', 'tv', 'laptop', 'mouse', 'remote', 'keyboard', 'cell phone',
    'microwave', 'oven', 'toaster', 'sink', 'refrigerator', 'N/A', 'book',
    'clock', 'vase', 'scissors', 'teddy bear', 'hair drier', 'toothbrush'
]

def handler(event, context):
    try:
        # 从事件中获取图像数据
        image_data = event.get('image', '')
        if not image_data:
            return {'error': 'No image data provided'}
            
        # 解码base64图像
        if isinstance(image_data, str):
            image_bytes = base64.b64decode(image_data)
        else:
            image_bytes = image_bytes
            
        # 加载图像
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        image_tensor = F.to_tensor(image)
        
        # 使用GPU（如果可用）
        if torch.cuda.is_available():
            model.to('cuda')
            image_tensor = image_tensor.to('cuda')
            
        # 进行预测
        with torch.no_grad():
            predictions = model([image_tensor])
            
        # 处理预测结果
        pred_boxes = predictions[0]['boxes'].cpu().numpy()
        pred_scores = predictions[0]['scores'].cpu().numpy()
        pred_labels = predictions[0]['labels'].cpu().numpy()
        
        # 过滤低置信度的预测
        confidence_threshold = 0.5
        keep = pred_scores > confidence_threshold
        pred_boxes = pred_boxes[keep]
        pred_scores = pred_scores[keep]
        pred_labels = pred_labels[keep]
        
        # 格式化结果
        detections = []
        for i in range(len(pred_boxes)):
            box = pred_boxes[i].tolist()
            score = pred_scores[i].item()
            label = COCO_INSTANCE_CATEGORY_NAMES[pred_labels[i]]
            
            detections.append({
                'box': box,
                'score': score,
                'label': label
            })
            
        # 返回结果
        return {
            'detections': detections,
            'count': len(detections),
            'message': f'Detected {len(detections)} objects'
        }
    except Exception as e:
        return {'error': str(e)}`,
      entryPoint: 'handler',
      dependencies: [
        { name: 'torch', version: '1.12.1' },
        { name: 'torchvision', version: '0.13.1' },
        { name: 'Pillow', version: '9.2.0' }
      ],
      envVariables: [],
      gpuType: 't4',
      gpuCount: 1,
      memory: 2048,
      tags: ['计算机视觉', '目标检测', '深度学习']
    }
  ];

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {};
    
    if (step === 0) {
      if (!functionName.trim()) newErrors.functionName = '函数名称是必填项';
      if (!description.trim()) newErrors.description = '描述是必填项';
      if (!runtime) newErrors.runtime = '运行时是必填项';
      if (!region) newErrors.region = '地区是必填项';
    } else if (step === 1) {
      if (codeSource === 'inline' && !code.trim()) {
        newErrors.code = '代码是必填项';
      }
      if (!entryPoint.trim()) newErrors.entryPoint = '入口点是必填项';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateFunction = () => {
    // In a real app, this would be an API call
    setSnackbar({
      open: true,
      message: '函数创建成功！',
      severity: 'success'
    });
    setConfirmDialogOpen(false);
    // Reset form or redirect to functions list
    setTimeout(() => {
      window.location.href = '/serverless-gpu/functions';
    }, 2000);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      // 应用模板配置
      setFunctionName(`${template.name} - 副本`);
      setDescription(template.description);
      setRuntime(template.runtime);
      setRegion('us-west-1');
      setFunctionTimeout(300);
      setMemory(template.memory);
      setCodeSource('inline');
      setCode(template.code);
      setEntryPoint(template.entryPoint);
      setDependencies([...template.dependencies]);
      setEnvVariables([...template.envVariables]);
      setEnableGPU(true);
      setGpuType(template.gpuType);
      setGpuCount(template.gpuCount);
      
      setSelectedTemplate(templateId);
      setTemplateDialogOpen(false);
      
      // 显示成功消息
      setSnackbar({
        open: true,
        message: `已应用模板: ${template.name}`,
        severity: 'success'
      });
    }
  };

  const handleTemplateDialogClose = () => {
    setTemplateDialogOpen(false);
  };

  const addEnvVariable = () => {
    setEnvVariables([...envVariables, { key: '', value: '' }]);
  };

  const removeEnvVariable = (index: number) => {
    const newEnvVariables = [...envVariables];
    newEnvVariables.splice(index, 1);
    setEnvVariables(newEnvVariables);
  };

  const updateEnvVariable = (index: number, field: keyof EnvVariable, value: string) => {
    const newEnvVariables = [...envVariables];
    newEnvVariables[index] = { ...newEnvVariables[index], [field]: value };
    setEnvVariables(newEnvVariables);
  };

  const addDependency = () => {
    setDependencies([...dependencies, { name: '', version: '' }]);
  };

  const removeDependency = (index: number) => {
    const newDependencies = [...dependencies];
    newDependencies.splice(index, 1);
    setDependencies(newDependencies);
  };

  const updateDependency = (index: number, field: keyof Dependency, value: string) => {
    const newDependencies = [...dependencies];
    newDependencies[index] = { ...newDependencies[index], [field]: value };
    setDependencies(newDependencies);
  };

  const calculateCost = () => {
    const selectedGpu = gpuTypes.find(gpu => gpu.value === gpuType);
    const gpuCost = selectedGpu ? selectedGpu.price * gpuCount : 0;
    const memoryCost = (memory / 1024) * 0.01; // ¥0.01 per GB per hour
    const baseCost = 0.005; // Base cost per invocation
    return {
      hourly: gpuCost + memoryCost,
      perInvocation: baseCost + (gpuCost * 0.001) // Add a small GPU cost per invocation
    };
  };

  const costs = calculateCost();

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
              <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                基本配置
              </Typography>
            </Grid>
            
            <Grid size={12}>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<TemplateLibraryIcon />}
                  onClick={() => setTemplateDialogOpen(true)}
                >
                  从模板创建
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<TemplateLibraryIcon />}
                  onClick={() => window.location.href = '/serverless-gpu/templates'}
                >
                  浏览更多模板
                </Button>
              </Box>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="函数名称"
                value={functionName}
                onChange={(e) => setFunctionName(e.target.value)}
                error={!!errors.functionName}
                helperText={errors.functionName}
                required
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.runtime} required>
                <InputLabel>运行时</InputLabel>
                <Select
                  value={runtime}
                  onChange={(e) => setRuntime(e.target.value)}
                  label="运行时"
                >
                  {runtimes.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
                {errors.runtime && <FormHelperText>{errors.runtime}</FormHelperText>}
              </FormControl>
            </Grid>
            
            <Grid size={12}>
              <TextField
                fullWidth
                label="描述"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                multiline
                rows={3}
                error={!!errors.description}
                helperText={errors.description}
                required
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.region} required>
                <InputLabel>地区</InputLabel>
                <Select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  label="地区"
                >
                  {regions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
                {errors.region && <FormHelperText>{errors.region}</FormHelperText>}
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="超时时间 (秒)"
                type="number"
                value={timeout}
                onChange={(e) => setFunctionTimeout(Number(e.target.value))}
                inputProps={{ min: 1, max: 900 }}
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>内存</InputLabel>
                <Select
                  value={memory}
                  onChange={(e) => setMemory(Number(e.target.value))}
                  label="内存"
                >
                  <SelectItem value={128}>128 MB</SelectItem>
                  <SelectItem value={256}>256 MB</SelectItem>
                  <SelectItem value={512}>512 MB</SelectItem>
                  <SelectItem value={1024}>1 GB</SelectItem>
                  <SelectItem value={2048}>2 GB</SelectItem>
                  <SelectItem value={4096}>4 GB</SelectItem>
                  <SelectItem value={8192}>8 GB</SelectItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                GPU 配置
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={enableGPU}
                    onChange={(e) => setEnableGPU(e.target.checked)}
                    color="primary"
                  />
                }
                label="启用 GPU 加速"
              />
            </Grid>
            
            {enableGPU && (
              <>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel>GPU 类型</InputLabel>
                    <Select
                      value={gpuType}
                      onChange={(e) => setGpuType(e.target.value)}
                      label="GPU 类型"
                    >
                      {gpuTypes.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label} ({option.memory} GB)
                        </SelectItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="GPU 数量"
                    type="number"
                    value={gpuCount}
                    onChange={(e) => setGpuCount(Number(e.target.value))}
                    inputProps={{ min: 1, max: 8 }}
                  />
                </Grid>
              </>
            )}
          </Grid>
        );
      
      case 1:
        return (
          <Grid container spacing={3} component="div">
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                代码配置
              </Typography>
            </Grid>
            
            <Grid size={12}>
              <FormControl component="fieldset">
                <RadioGroup
                  aria-label="code-source"
                  name="code-source"
                  value={codeSource}
                  onChange={(e) => setCodeSource(e.target.value)}
                >
                  <FormControlLabel value="inline" control={<Radio />} label="内联编写代码" />
                  <FormControlLabel value="upload" control={<Radio />} label="上传 .zip 文件" />
                  <FormControlLabel value="repository" control={<Radio />} label="连接到 Git 仓库" />
                </RadioGroup>
              </FormControl>
            </Grid>
            
            {codeSource === 'inline' && (
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="函数代码"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  multiline
                  rows={15}
                  error={!!errors.code}
                  helperText={errors.code || '在此处编写您的函数代码'}
                  required
                />
              </Grid>
            )}
            
            {codeSource === 'upload' && (
              <Grid size={12}>
                <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
                  <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" gutterBottom>
                    拖放您的 .zip 文件到此处，或点击浏览
                  </Typography>
                  <Button variant="outlined" component="label">
                    浏览文件
                    <input type="file" hidden />
                  </Button>
                </Paper>
              </Grid>
            )}
            
            {codeSource === 'repository' && (
              <>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="仓库 URL"
                    placeholder="https://github.com/username/repo.git"
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="分支"
                    value="main"
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="代码路径"
                    placeholder="/path/to/function"
                  />
                </Grid>
              </>
            )}
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="入口点"
                value={entryPoint}
                onChange={(e) => setEntryPoint(e.target.value)}
                error={!!errors.entryPoint}
                helperText={errors.entryPoint || '要执行的函数处理程序'}
                required
              />
            </Grid>
            
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                环境变量
              </Typography>
              <List>
                {envVariables.map((envVar, index) => (
                  <ListItem key={index} divider>
                    <Grid container spacing={2} component="div">
                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="键"
                          value={envVar.key}
                          onChange={(e) => updateEnvVariable(index, 'key', e.target.value)}
                          size="small"
                        />
                      </Grid>
                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="值"
                          value={envVar.value}
                          onChange={(e) => updateEnvVariable(index, 'value', e.target.value)}
                          size="small"
                        />
                      </Grid>
                      <Grid size={2}>
                        <IconButton onClick={() => removeEnvVariable(index)} disabled={envVariables.length === 1}>
                          <Delete />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </ListItem>
                ))}
                <ListItem>
                  <Button
                    startIcon={<Add />}
                    onClick={addEnvVariable}
                  >
                    添加环境变量
                  </Button>
                </ListItem>
              </List>
            </Grid>
            
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                依赖项
              </Typography>
              <List>
                {dependencies.map((dep, index) => (
                  <ListItem key={index} divider>
                    <Grid container spacing={2} component="div">
                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="包名"
                          value={dep.name}
                          onChange={(e) => updateDependency(index, 'name', e.target.value)}
                          size="small"
                        />
                      </Grid>
                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="版本"
                          value={dep.version}
                          onChange={(e) => updateDependency(index, 'version', e.target.value)}
                          size="small"
                        />
                      </Grid>
                      <Grid size={2}>
                        <IconButton onClick={() => removeDependency(index)} disabled={dependencies.length === 1}>
                          <Delete />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </ListItem>
                ))}
                <ListItem>
                  <Button
                    startIcon={<Add />}
                    onClick={addDependency}
                  >
                    添加依赖项
                  </Button>
                </ListItem>
              </List>
            </Grid>
          </Grid>
        );
      
      case 2:
        return (
          <Grid container spacing={3} component="div">
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                审核配置
              </Typography>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    函数详情
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">名称:</Typography>
                    <Typography variant="body1">{functionName}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">描述:</Typography>
                    <Typography variant="body1">{description}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">运行时:</Typography>
                    <Typography variant="body1">{runtimes.find(r => r.value === runtime)?.label}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">地区:</Typography>
                    <Typography variant="body1">{regions.find(r => r.value === region)?.label}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">内存:</Typography>
                    <Typography variant="body1">{memory} MB</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">超时时间:</Typography>
                    <Typography variant="body1">{timeout} 秒</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">入口点:</Typography>
                    <Typography variant="body1">{entryPoint}</Typography>
                  </Box>
                  
                  {enableGPU && (
                    <>
                      <Box sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">GPU 类型:</Typography>
                        <Typography variant="body1">{gpuTypes.find(g => g.value === gpuType)?.label}</Typography>
                      </Box>
                      
                      <Box sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">GPU 数量:</Typography>
                        <Typography variant="body1">{gpuCount}</Typography>
                      </Box>
                    </>
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    成本估算
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">每小时成本:</Typography>
                    <Typography variant="h6">¥{costs.hourly.toFixed(3)}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">每次调用成本:</Typography>
                    <Typography variant="h6">¥{costs.perInvocation.toFixed(4)}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">预估月度成本 (10,000次调用, 100小时):</Typography>
                    <Typography variant="h6">¥{(costs.hourly * 100 + costs.perInvocation * 10000).toFixed(2)}</Typography>
                  </Box>
                  
                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      这只是一个估算。实际成本可能会根据使用情况而有所不同。
                    </Typography>
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={12}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    环境变量
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  {envVariables.filter(env => env.key && env.value).length > 0 ? (
                    <Grid container spacing={1} component="div">
                      {envVariables.filter(env => env.key && env.value).map((env, index) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                          <Chip label={`${env.key}=${env.value}`} variant="outlined" />
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      未配置环境变量
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={12}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    依赖项
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  {dependencies.filter(dep => dep.name && dep.version).length > 0 ? (
                    <Grid container spacing={1} component="div">
                      {dependencies.filter(dep => dep.name && dep.version).map((dep, index) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                          <Chip label={`${dep.name}==${dep.version}`} variant="outlined" />
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      未配置依赖项
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );
      
      default:
        return '未知步骤';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        创建Serverless GPU
      </Typography>
      
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label, index) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      
      <Box sx={{ mb: 4 }}>
        {getStepContent(activeStep)}
      </Box>
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          disabled={activeStep === 0}
          onClick={handleBack}
        >
          上一步
        </Button>
        
        <Box>
          {activeStep === steps.length - 1 ? (
            <>
              <Button
                variant="outlined"
                sx={{ mr: 2 }}
                component={Link}
                to="/serverless-gpu/functions"
              >
                取消
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setConfirmDialogOpen(true)}
                startIcon={<CheckCircle />}
              >
                创建函数
              </Button>
            </>
          ) : (
            <Button
              variant="contained"
              color="primary"
              onClick={handleNext}
            >
              下一步
            </Button>
          )}
        </Box>
      </Box>
      
      <Dialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
      >
        <DialogTitle id="confirm-dialog-title">
          确认函数创建
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要创建函数 "{functionName}" 吗？这将开始对函数资源计费。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>取消</Button>
          <Button onClick={handleCreateFunction} color="primary" autoFocus>
            创建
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
      
      {/* 模板选择对话框 */}
      <Dialog
        open={templateDialogOpen}
        onClose={handleTemplateDialogClose}
        maxWidth="md"
        fullWidth
        aria-labelledby="template-dialog-title"
      >
        <DialogTitle id="template-dialog-title">
          选择函数模板
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            选择一个模板来快速创建函数，模板将预填充配置和代码
          </Typography>
          
          <Grid container spacing={3}>
            {templates.map((template) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={template.id}>
                <Card 
                  sx={{ 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    cursor: 'pointer',
                    border: selectedTemplate === template.id ? 2 : 1,
                    borderColor: selectedTemplate === template.id ? 'primary.main' : 'grey.300'
                  }}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <CardHeader
                    title={template.name}
                    subheader={template.category}
                    titleTypographyProps={{ variant: 'h6' }}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {template.description}
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        运行时: {runtimes.find(r => r.value === template.runtime)?.label}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        GPU: {gpuTypes.find(g => g.value === template.gpuType)?.label} x {template.gpuCount}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        内存: {template.memory} MB
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {template.tags.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleTemplateDialogClose}>取消</Button>
          <Button 
            variant="outlined" 
            onClick={() => {
              setTemplateDialogOpen(false);
              window.location.href = '/serverless-gpu/templates';
            }}
          >
            浏览所有模板
          </Button>
          <Button 
            onClick={() => {
              if (selectedTemplate) {
                handleTemplateSelect(selectedTemplate);
              }
            }}
            disabled={!selectedTemplate}
            variant="contained"
          >
            应用模板
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CreateFunction;