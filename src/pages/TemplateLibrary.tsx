import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  CardHeader,
  CardActions,
  Button,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  IconButton,
  Tooltip,
  Divider,
  Paper,
  Tabs,
  Tab,
  InputAdornment,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Code as CodeIcon,
  Image as ImageIcon,
  TextFields as TextIcon,
  Visibility as VisibilityIcon,
  Category as CategoryIcon,
  Computer as ComputerIcon,
  Science as ScienceIcon,
  DataObject as DataObjectIcon
} from '@mui/icons-material';

// 模板接口定义
interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  runtime: string;
  code: string;
  entryPoint: string;
  dependencies: Array<{ name: string; version: string }>;
  envVariables: Array<{ key: string; value: string }>;
  gpuType: string;
  gpuCount: number;
  memory: number;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  author: string;
  downloads: number;
  rating: number;
}

// 模板数据
const templates: Template[] = [
  {
    id: 'image-classification',
    name: '图像分类',
    description: '使用预训练模型进行图像分类，支持多种常见物体识别',
    category: '计算机视觉',
    runtime: 'python3.9',
    code: `import json
import numpy as np
from PIL import Image
import torch
import torchvision.models as models
import torchvision.transforms as transforms

# 加载预训练模型
model = models.resnet50(pretrained=True)
model.eval()

# 图像预处理
preprocess = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# ImageNet类别标签
with open('imagenet_classes.txt') as f:
    classes = [line.strip() for line in f.readlines()]

def handler(event, context):
    try:
        # 解析输入图像
        image_data = event['image']
        image = Image.open(image_data)
        
        # 预处理图像
        input_tensor = preprocess(image)
        input_batch = input_tensor.unsqueeze(0)
        
        # 如果有GPU可用，使用GPU
        if torch.cuda.is_available():
            input_batch = input_batch.to('cuda')
            model.to('cuda')
        
        # 模型推理
        with torch.no_grad():
            output = model(input_batch)
        
        # 获取预测结果
        _, index = torch.max(output, 1)
        percentage = torch.nn.functional.softmax(output, dim=1)[0] * 100
        
        # 返回结果
        result = {
            'class': classes[index[0]],
            'confidence': percentage[index[0]].item(),
            'top_predictions': [
                {
                    'class': classes[i],
                    'confidence': percentage[i].item()
                } for i in torch.topk(output, 5).indices[0]
            ]
        }
        
        return {
            'statusCode': 200,
            'body': json.dumps(result)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }`,
    entryPoint: 'handler',
    dependencies: [
      { name: 'torch', version: '1.12.1' },
      { name: 'torchvision', version: '0.13.1' },
      { name: 'Pillow', version: '9.2.0' },
      { name: 'numpy', version: '1.23.4' }
    ],
    envVariables: [],
    gpuType: 'nvidia-tesla-t4',
    gpuCount: 1,
    memory: 2048,
    tags: ['图像识别', '深度学习', '计算机视觉'],
    difficulty: 'intermediate',
    author: 'GPU Cloud Team',
    downloads: 1250,
    rating: 4.7
  },
  {
    id: 'text-sentiment',
    name: '文本情感分析',
    description: '使用BERT模型分析文本情感，支持中文和英文',
    category: '自然语言处理',
    runtime: 'python3.9',
    code: `import json
import torch
from transformers import BertTokenizer, BertForSequenceClassification
from transformers import pipeline

# 加载预训练模型和分词器
model_name = "bert-base-multilingual-uncased"
tokenizer = BertTokenizer.from_pretrained(model_name)
model = BertForSequenceClassification.from_pretrained(model_name)

# 创建情感分析管道
sentiment_pipeline = pipeline("sentiment-analysis", model=model, tokenizer=tokenizer)

def handler(event, context):
    try:
        # 获取输入文本
        text = event.get('text', '')
        
        if not text:
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'No text provided'})
            }
        
        # 进行情感分析
        result = sentiment_pipeline(text)[0]
        
        # 格式化结果
        response = {
            'text': text,
            'sentiment': result['label'],
            'confidence': result['score'],
            'is_positive': result['label'] == 'POSITIVE'
        }
        
        return {
            'statusCode': 200,
            'body': json.dumps(response)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }`,
    entryPoint: 'handler',
    dependencies: [
      { name: 'torch', version: '1.12.1' },
      { name: 'transformers', version: '4.23.1' }
    ],
    envVariables: [],
    gpuType: 'nvidia-tesla-t4',
    gpuCount: 1,
    memory: 4096,
    tags: ['情感分析', 'NLP', 'BERT'],
    difficulty: 'intermediate',
    author: 'GPU Cloud Team',
    downloads: 980,
    rating: 4.5
  },
  {
    id: 'object-detection',
    name: '目标检测',
    description: '使用YOLOv5进行实时目标检测，支持80种常见物体',
    category: '计算机视觉',
    runtime: 'python3.9',
    code: `import json
import numpy as np
import torch
import cv2
from PIL import Image
import io
import base64

# 加载YOLOv5模型
model = torch.hub.load('ultralytics/yolov5', 'yolov5s', pretrained=True)

# COCO数据集类别名称
COCO_CLASSES = [
    'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus',
    'train', 'truck', 'boat', 'traffic light', 'fire hydrant', 'stop sign',
    'parking meter', 'bench', 'bird', 'cat', 'dog', 'horse', 'sheep',
    'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack', 'umbrella',
    'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball',
    'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard',
    'tennis racket', 'bottle', 'wine glass', 'cup', 'fork', 'knife', 'spoon',
    'bowl', 'banana', 'apple', 'sandwich', 'orange', 'broccoli', 'carrot',
    'hot dog', 'pizza', 'donut', 'cake', 'chair', 'couch', 'potted plant',
    'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse', 'remote',
    'keyboard', 'cell phone', 'microwave', 'oven', 'toaster', 'sink',
    'refrigerator', 'book', 'clock', 'vase', 'scissors', 'teddy bear',
    'hair drier', 'toothbrush'
]

def handler(event, context):
    try:
        # 解析输入图像
        image_data = event['image']
        image = Image.open(image_data)
        
        # 转换为OpenCV格式
        img = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        
        # 如果有GPU可用，使用GPU
        if torch.cuda.is_available():
            model.to('cuda')
        
        # 进行目标检测
        results = model(img)
        
        # 解析结果
        detections = results.xyxy[0].cpu().numpy()
        
        # 格式化检测结果
        formatted_detections = []
        for detection in detections:
            x1, y1, x2, y2, confidence, class_id = detection
            class_id = int(class_id)
            class_name = COCO_CLASSES[class_id] if class_id < len(COCO_CLASSES) else 'unknown'
            
            formatted_detections.append({
                'bbox': [float(x1), float(y1), float(x2), float(y2)],
                'confidence': float(confidence),
                'class_id': class_id,
                'class_name': class_name
            })
        
        # 返回结果
        result = {
            'detections': formatted_detections,
            'count': len(formatted_detections)
        }
        
        return {
            'statusCode': 200,
            'body': json.dumps(result)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }`,
    entryPoint: 'handler',
    dependencies: [
      { name: 'torch', version: '1.12.1' },
      { name: 'torchvision', version: '0.13.1' },
      { name: 'opencv-python', version: '4.6.0.66' },
      { name: 'Pillow', version: '9.2.0' },
      { name: 'numpy', version: '1.23.4' }
    ],
    envVariables: [],
    gpuType: 'nvidia-tesla-t4',
    gpuCount: 1,
    memory: 4096,
    tags: ['目标检测', 'YOLO', '计算机视觉'],
    difficulty: 'advanced',
    author: 'GPU Cloud Team',
    downloads: 1560,
    rating: 4.8
  },
  {
    id: 'text-generation',
    name: '文本生成',
    description: '使用GPT-2模型生成文本，支持多种提示和主题',
    category: '自然语言处理',
    runtime: 'python3.9',
    code: `import json
import torch
from transformers import GPT2LMHeadModel, GPT2Tokenizer

# 加载预训练模型和分词器
model_name = "gpt2"
tokenizer = GPT2Tokenizer.from_pretrained(model_name)
model = GPT2LMHeadModel.from_pretrained(model_name)

# 设置pad_token
tokenizer.pad_token = tokenizer.eos_token

def handler(event, context):
    try:
        # 获取输入参数
        prompt = event.get('prompt', '')
        max_length = event.get('max_length', 100)
        temperature = event.get('temperature', 0.8)
        num_return_sequences = event.get('num_return_sequences', 1)
        
        if not prompt:
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'No prompt provided'})
            }
        
        # 编码输入文本
        input_ids = tokenizer.encode(prompt, return_tensors='pt')
        
        # 如果有GPU可用，使用GPU
        if torch.cuda.is_available():
            input_ids = input_ids.to('cuda')
            model.to('cuda')
        
        # 生成文本
        output = model.generate(
            input_ids,
            max_length=max_length,
            temperature=temperature,
            num_return_sequences=num_return_sequences,
            pad_token_id=tokenizer.eos_token_id
        )
        
        # 解码生成的文本
        generated_texts = []
        for i in range(num_return_sequences):
            generated_text = tokenizer.decode(output[i], skip_special_tokens=True)
            generated_texts.append(generated_text)
        
        # 返回结果
        result = {
            'prompt': prompt,
            'generated_texts': generated_texts,
            'parameters': {
                'max_length': max_length,
                'temperature': temperature,
                'num_return_sequences': num_return_sequences
            }
        }
        
        return {
            'statusCode': 200,
            'body': json.dumps(result)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }`,
    entryPoint: 'handler',
    dependencies: [
      { name: 'torch', version: '1.12.1' },
      { name: 'transformers', version: '4.23.1' }
    ],
    envVariables: [],
    gpuType: 'nvidia-tesla-t4',
    gpuCount: 1,
    memory: 4096,
    tags: ['文本生成', 'GPT-2', 'NLP'],
    difficulty: 'intermediate',
    author: 'GPU Cloud Team',
    downloads: 870,
    rating: 4.3
  },
  {
    id: 'style-transfer',
    name: '风格迁移',
    description: '将一张图像的风格应用到另一张图像上，实现艺术效果',
    category: '计算机视觉',
    runtime: 'python3.9',
    code: `import json
import torch
import torchvision.transforms as transforms
from torchvision.models import vgg19
from PIL import Image
import numpy as np
import io

# 设备配置
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# 图像预处理
preprocess = transforms.Compose([
    transforms.Resize((512, 512)),
    transforms.ToTensor(),
])

# 后处理：将张量转换为PIL图像
def postprocess(tensor):
    # 将张量移至CPU并转换为numpy数组
    tensor = tensor.cpu().detach().numpy()
    # 转置维度从(CHW)到(HWC)
    tensor = tensor.transpose(1, 2, 0)
    # 将值限制在0-1范围内
    tensor = np.clip(tensor, 0, 1)
    # 转换为PIL图像
    return Image.fromarray((tensor * 255).astype(np.uint8))

# 内容损失
def content_loss(content_features, generated_features):
    return torch.mean((content_features - generated_features) ** 2)

# 风格损失
def style_loss(style_features, generated_features):
    style_gram = gram_matrix(style_features)
    generated_gram = gram_matrix(generated_features)
    return torch.mean((style_gram - generated_gram) ** 2)

# 计算格拉姆矩阵
def gram_matrix(tensor):
    batch_size, channels, height, width = tensor.size()
    features = tensor.view(batch_size * channels, height * width)
    gram = torch.mm(features, features.t())
    return gram.div(batch_size * channels * height * width)

# 获取特征
def get_features(model, image):
    layers = {
        '0': 'conv1_1',
        '5': 'conv2_1',
        '10': 'conv3_1',
        '19': 'conv4_1',
        '28': 'conv5_1'
    }
    features = {}
    x = image
    for name, layer in model._modules.items():
        x = layer(x)
        if name in layers:
            features[layers[name]] = x
    return features

def handler(event, context):
    try:
        # 解析输入图像
        content_image_data = event['content_image']
        style_image_data = event['style_image']
        
        # 加载图像
        content_image = Image.open(content_image_data)
        style_image = Image.open(style_image_data)
        
        # 预处理图像
        content_tensor = preprocess(content_image).unsqueeze(0).to(device)
        style_tensor = preprocess(style_image).unsqueeze(0).to(device)
        
        # 加载预训练VGG19模型
        vgg = vgg19(pretrained=True).features.to(device)
        
        # 冻结参数
        for param in vgg.parameters():
            param.requires_grad = False
        
        # 获取特征
        content_features = get_features(vgg, content_tensor)
        style_features = get_features(vgg, style_tensor)
        
        # 初始化生成图像
        generated_tensor = content_tensor.clone().requires_grad_(True).to(device)
        
        # 优化器
        optimizer = torch.optim.Adam([generated_tensor], lr=0.01)
        
        # 权重参数
        content_weight = 1e4
        style_weight = 1e2
        
        # 训练过程
        epochs = 300
        for epoch in range(epochs):
            # 获取生成图像的特征
            generated_features = get_features(vgg, generated_tensor)
            
            # 计算损失
            c_loss = content_loss(content_features['conv4_2'], generated_features['conv4_2'])
            s_loss = style_loss(style_features['conv1_1'], generated_features['conv1_1']) + \
                     style_loss(style_features['conv2_1'], generated_features['conv2_1']) + \
                     style_loss(style_features['conv3_1'], generated_features['conv3_1']) + \
                     style_loss(style_features['conv4_1'], generated_features['conv4_1']) + \
                     style_loss(style_features['conv5_1'], generated_features['conv5_1'])
            
            total_loss = content_weight * c_loss + style_weight * s_loss
            
            # 反向传播和优化
            optimizer.zero_grad()
            total_loss.backward()
            optimizer.step()
            
            if epoch % 50 == 0:
                print(f'Epoch {epoch}, Loss: {total_loss.item()}')
        
        # 后处理生成图像
        result_image = postprocess(generated_tensor[0])
        
        # 将结果图像转换为base64编码
        buffered = io.BytesIO()
        result_image.save(buffered, format="JPEG")
        img_str = base64.b64encode(buffered.getvalue()).decode('utf-8')
        
        # 返回结果
        result = {
            'result_image': img_str,
            'content_loss': c_loss.item(),
            'style_loss': s_loss.item(),
            'total_loss': total_loss.item()
        }
        
        return {
            'statusCode': 200,
            'body': json.dumps(result)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }`,
    entryPoint: 'handler',
    dependencies: [
      { name: 'torch', version: '1.12.1' },
      { name: 'torchvision', version: '0.13.1' },
      { name: 'Pillow', version: '9.2.0' },
      { name: 'numpy', version: '1.23.4' }
    ],
    envVariables: [],
    gpuType: 'nvidia-tesla-t4',
    gpuCount: 1,
    memory: 4096,
    tags: ['风格迁移', '艺术效果', '计算机视觉'],
    difficulty: 'advanced',
    author: 'GPU Cloud Team',
    downloads: 760,
    rating: 4.6
  },
  {
    id: 'recommendation-system',
    name: '推荐系统',
    description: '基于用户历史行为和物品特征的协同过滤推荐系统',
    category: '机器学习',
    runtime: 'python3.9',
    code: `import json
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import torch.optim as optim
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

# 设备配置
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# 协同过滤模型
class CollaborativeFiltering(nn.Module):
    def __init__(self, num_users, num_items, embedding_size=50):
        super(CollaborativeFiltering, self).__init__()
        self.user_embedding = nn.Embedding(num_users, embedding_size)
        self.item_embedding = nn.Embedding(num_items, embedding_size)
        self.fc_layers = nn.Sequential(
            nn.Linear(embedding_size * 2, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(64, 1)
        )
        
    def forward(self, user_ids, item_ids):
        user_embeds = self.user_embedding(user_ids)
        item_embeds = self.item_embedding(item_ids)
        concat = torch.cat((user_embeds, item_embeds), dim=1)
        output = self.fc_layers(concat)
        return output.squeeze()

# 全局变量（在实际应用中应该从数据库加载）
user_encoder = LabelEncoder()
item_encoder = LabelEncoder()
model = None

def train_model(ratings_data):
    global user_encoder, item_encoder, model
    
    # 编码用户和物品ID
    user_encoder.fit(ratings_data['user_id'])
    item_encoder.fit(ratings_data['item_id'])
    
    # 转换为编码后的ID
    ratings_data['user_encoded'] = user_encoder.transform(ratings_data['user_id'])
    ratings_data['item_encoded'] = item_encoder.transform(ratings_data['item_id'])
    
    # 划分训练集和测试集
    train_data, test_data = train_test_split(ratings_data, test_size=0.2, random_state=42)
    
    # 创建模型
    num_users = len(user_encoder.classes_)
    num_items = len(item_encoder.classes_)
    model = CollaborativeFiltering(num_users, num_items).to(device)
    
    # 定义损失函数和优化器
    criterion = nn.MSELoss().to(device) # Move criterion to device
    optimizer = optim.Adam(model.parameters(), lr=0.001)
    
    # 训练模型
    epochs = 100
    batch_size = 64
    
    for epoch in range(epochs):
        # 随机打乱训练数据
        train_data = train_data.sample(frac=1).reset_index(drop=True)
        
        # 批量训练
        for i in range(0, len(train_data), batch_size):
            batch = train_data[i:i+batch_size]
            
            # 获取批量数据
            user_ids = torch.tensor(batch['user_encoded'].values, dtype=torch.long).to(device)
            item_ids = torch.tensor(batch['item_encoded'].values, dtype=torch.long).to(device)
            ratings = torch.tensor(batch['rating'].values, dtype=torch.float).to(device)
            
            # 前向传播
            predictions = model(user_ids, item_ids)
            loss = criterion(predictions, ratings)
            
            # 反向传播和优化
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
        
        if epoch % 10 == 0:
            print(f'Epoch {epoch}, Loss: {loss.item()}')

def handler(event, context):
    global user_encoder, item_encoder, model
    
    try:
        # 获取操作类型
        action = event.get('action', '')
        
        if action == 'train':
            # 训练模型
            ratings_data = pd.DataFrame(event['ratings_data'])
            train_model(ratings_data)
            
            return {
                'statusCode': 200,
                'body': json.dumps({'message': 'Model trained successfully'})
            }
        
        elif action == 'recommend':
            # 生成推荐
            user_id = event.get('user_id', '')
            num_recommendations = event.get('num_recommendations', 10)
            
            if not user_id:
                return {
                    'statusCode': 400,
                    'body': json.dumps({'error': 'No user_id provided'})
                }
            
            if model is None:
                return {
                    'statusCode': 400,
                    'body': json.dumps({'error': 'Model not trained yet'})
                }
            
            # 检查用户是否存在于训练数据中
            if user_id not in user_encoder.classes_:
                return {
                    'statusCode': 400,
                    'body': json.dumps({'error': 'User not found in training data'})
                }
            
            # 编码用户ID
            user_encoded = user_encoder.transform([user_id])[0]
            
            # 获取所有物品
            all_items = item_encoder.classes_
            
            # 为用户预测所有物品的评分
            user_tensor = torch.tensor([user_encoded] * len(all_items), dtype=torch.long).to(device)
            items_tensor = torch.tensor(range(len(all_items)), dtype=torch.long).to(device)
            
            model.eval()
            with torch.no_grad():
                predictions = model(user_tensor, items_tensor).cpu().numpy()
            
            # 获取评分最高的物品
            top_indices = predictions.argsort()[-num_recommendations:][::-1]
            recommended_items = [all_items[i] for i in top_indices]
            predicted_ratings = [predictions[i] for i in top_indices]
            
            # 返回推荐结果
            result = {
                'user_id': user_id,
                'recommendations': [
                    {
                        'item_id': item,
                        'predicted_rating': float(rating)
                    } for item, rating in zip(recommended_items, predicted_ratings)
                ]
            }
            
            return {
                'statusCode': 200,
                'body': json.dumps(result)
            }
        
        else:
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'Invalid action'})
            }
    
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }`,
    entryPoint: 'handler',
    dependencies: [
      { name: 'torch', version: '1.12.1' },
      { name: 'numpy', version: '1.23.4' },
      { name: 'pandas', version: '1.5.0' },
      { name: 'scikit-learn', version: '1.1.3' }
    ],
    envVariables: [],
    gpuType: 'nvidia-tesla-t4',
    gpuCount: 1,
    memory: 2048,
    tags: ['推荐系统', '协同过滤', '机器学习'],
    difficulty: 'advanced',
    author: 'GPU Cloud Team',
    downloads: 640,
    rating: 4.4
  }
];

// 模板类别
const categories = [
  '全部',
  '计算机视觉',
  '自然语言处理',
  '机器学习',
  '数据处理'
];

// 难度级别
const difficultyLevels = [
  { value: 'beginner', label: '初级' },
  { value: 'intermediate', label: '中级' },
  { value: 'advanced', label: '高级' }
];

// 运行时选项
const runtimeOptions = [
  { value: 'python3.9', label: 'Python 3.9' },
  { value: 'python3.8', label: 'Python 3.8' },
  { value: 'nodejs16', label: 'Node.js 16' },
  { value: 'nodejs14', label: 'Node.js 14' }
];

// GPU类型选项
const gpuTypeOptions = [
  { value: 'nvidia-tesla-t4', label: 'NVIDIA Tesla T4' },
  { value: 'nvidia-tesla-v100', label: 'NVIDIA Tesla V100' },
  { value: 'nvidia-tesla-a100', label: 'NVIDIA Tesla A100' }
];

const TemplateLibrary: React.FC = () => {
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>(templates);
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('');
  const [selectedRuntime, setSelectedRuntime] = useState<string>('');
  const [selectedGpuType, setSelectedGpuType] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState<boolean>(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // 应用筛选条件
  useEffect(() => {
    let result = templates;

    // 按类别筛选
    if (selectedCategory !== '全部') {
      result = result.filter(template => template.category === selectedCategory);
    }

    // 按难度筛选
    if (selectedDifficulty) {
      result = result.filter(template => template.difficulty === selectedDifficulty);
    }

    // 按运行时筛选
    if (selectedRuntime) {
      result = result.filter(template => template.runtime === selectedRuntime);
    }

    // 按GPU类型筛选
    if (selectedGpuType) {
      result = result.filter(template => template.gpuType === selectedGpuType);
    }

    // 按搜索词筛选
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(template => 
        template.name.toLowerCase().includes(term) ||
        template.description.toLowerCase().includes(term) ||
        template.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    setFilteredTemplates(result);
  }, [selectedCategory, selectedDifficulty, selectedRuntime, selectedGpuType, searchTerm]);

  // 处理模板预览
  const handlePreviewTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setPreviewDialogOpen(true);
  };

  // 关闭预览对话框
  const handleClosePreviewDialog = () => {
    setPreviewDialogOpen(false);
    setSelectedTemplate(null);
  };

  // 处理使用模板
  const handleUseTemplate = (template: Template) => {
    // 跳转到创建函数页面并传递模板ID
    window.location.href = `/serverless-gpu/functions/create?template=${template.id}`;
  };

  // 关闭提示消息
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // 获取难度标签颜色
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

  // 获取难度标签文本
  const getDifficultyLabel = (difficulty: string) => {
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

  // 获取类别图标
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case '计算机视觉':
        return <ImageIcon />;
      case '自然语言处理':
        return <TextIcon />;
      case '机器学习':
        return <ScienceIcon />;
      case '数据处理':
        return <DataObjectIcon />;
      default:
        return <CodeIcon />;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          函数模板库
        </Typography>
        <Typography variant="body1" color="text.secondary">
          浏览和使用预配置的GPU加速函数模板，快速构建高性能应用
        </Typography>
      </Box>

      {/* 搜索和筛选区域 */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              placeholder="搜索模板名称、描述或标签..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth>
              <InputLabel>类别</InputLabel>
              <Select
                value={selectedCategory}
                label="类别"
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth>
              <InputLabel>难度</InputLabel>
              <Select
                value={selectedDifficulty}
                label="难度"
                onChange={(e) => setSelectedDifficulty(e.target.value)}
              >
                <MenuItem value="">全部</MenuItem>
                {difficultyLevels.map((level) => (
                  <MenuItem key={level.value} value={level.value}>
                    {level.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth>
              <InputLabel>运行时</InputLabel>
              <Select
                value={selectedRuntime}
                label="运行时"
                onChange={(e) => setSelectedRuntime(e.target.value)}
              >
                <MenuItem value="">全部</MenuItem>
                {runtimeOptions.map((runtime) => (
                  <MenuItem key={runtime.value} value={runtime.value}>
                    {runtime.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* 模板列表 */}
      <Grid container spacing={3}>
        {filteredTemplates.map((template) => (
          <Grid size={{ xs: 12, md: 6, lg: 4 }} key={template.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardHeader
                avatar={getCategoryIcon(template.category)}
                title={template.name}
                subheader={template.category}
                action={
                  <Chip 
                    label={getDifficultyLabel(template.difficulty)} 
                    color={getDifficultyColor(template.difficulty) as any}
                    size="small"
                  />
                }
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {template.description}
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    运行时: {runtimeOptions.find(r => r.value === template.runtime)?.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    GPU: {gpuTypeOptions.find(g => g.value === template.gpuType)?.label} x {template.gpuCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    内存: {template.memory} MB
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                  {template.tags.slice(0, 3).map((tag, index) => (
                    <Chip key={index} label={tag} size="small" variant="outlined" />
                  ))}
                  {template.tags.length > 3 && (
                    <Chip label={`+${template.tags.length - 3}`} size="small" variant="outlined" />
                  )}
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    下载: {template.downloads}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    评分: {template.rating}/5
                  </Typography>
                </Box>
              </CardContent>
              <CardActions>
                <Button 
                  size="small" 
                  startIcon={<VisibilityIcon />}
                  onClick={() => handlePreviewTemplate(template)}
                >
                  预览
                </Button>
                <Button 
                  size="small" 
                  variant="contained"
                  onClick={() => {
                    // 跳转到创建函数页面并传递模板ID
                    window.location.href = `/serverless-gpu/functions/create?template=${template.id}`;
                  }}
                >
                  使用此模板
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredTemplates.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            没有找到匹配的模板
          </Typography>
          <Typography variant="body2" color="text.secondary">
            尝试调整筛选条件或搜索词
          </Typography>
        </Box>
      )}

      {/* 模板预览对话框 */}
      <Dialog
        open={previewDialogOpen}
        onClose={handleClosePreviewDialog}
        maxWidth="md"
        fullWidth
        aria-labelledby="template-preview-dialog-title"
      >
        {selectedTemplate && (
          <>
            <DialogTitle id="template-preview-dialog-title">
              {selectedTemplate.name}
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <Typography variant="body1" paragraph>
                    {selectedTemplate.description}
                  </Typography>
                  
                  <Typography variant="h6" gutterBottom>
                    代码预览
                  </Typography>
                  <Paper 
                    variant="outlined" 
                    sx={{ 
                      p: 2, 
                      maxHeight: 300, 
                      overflow: 'auto',
                      backgroundColor: '#f5f5f5',
                      fontFamily: 'monospace',
                      fontSize: '0.875rem'
                    }}
                  >
                    <pre>{selectedTemplate.code.substring(0, 1000)}{selectedTemplate.code.length > 1000 ? '...' : ''}</pre>
                  </Paper>
                </Grid>
                
                <Grid size={{ xs: 12, md: 4 }}>
                  <Typography variant="h6" gutterBottom>
                    模板详情
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      类别: {selectedTemplate.category}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      难度: {getDifficultyLabel(selectedTemplate.difficulty)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      运行时: {runtimeOptions.find(r => r.value === selectedTemplate.runtime)?.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      GPU: {gpuTypeOptions.find(g => g.value === selectedTemplate.gpuType)?.label} x {selectedTemplate.gpuCount}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      内存: {selectedTemplate.memory} MB
                    </Typography>
                  </Box>
                  
                  <Typography variant="h6" gutterBottom>
                    依赖项
                  </Typography>
                  <List dense>
                    {selectedTemplate.dependencies.map((dep, index) => (
                      <ListItem key={index} disablePadding>
                        <ListItemText 
                          primary={`${dep.name} (${dep.version})`}
                        />
                      </ListItem>
                    ))}
                  </List>
                  
                  <Typography variant="h6" gutterBottom>
                    标签
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selectedTemplate.tags.map((tag, index) => (
                      <Chip key={index} label={tag} size="small" variant="outlined" />
                    ))}
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClosePreviewDialog}>关闭</Button>
              <Button 
                onClick={() => handleUseTemplate(selectedTemplate)} 
                variant="contained"
              >
                使用此模板
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* 提示消息 */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default TemplateLibrary;