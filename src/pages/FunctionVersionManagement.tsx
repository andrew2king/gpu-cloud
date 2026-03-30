import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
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
  Tooltip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Switch,
  FormControlLabel,
  Radio,
  RadioGroup,
  FormControl,
  FormLabel,
  Badge,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useTheme
} from '@mui/material';
import {
  PlayArrow,
  Stop,
  Code,
  MoreVert,
  Visibility,
  Edit,
  Delete,
  Settings,
  CloudUpload,
  ExpandLess,
  ExpandMore,
  Speed,
  Memory,
  Timer,
  History,
  CompareArrows,
  Restore,
  CheckCircle,
  Cancel,
  Info,
  Warning,
  ArrowUpward,
  ArrowDownward,
  Remove,
  FileCopy,
  CloudDownload,
  Star,
  StarBorder
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface FunctionVersion {
  id: string;
  version: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'inactive' | 'deprecated';
  isCurrent: boolean;
  changes: string[];
  codeSize: number;
  memory: number;
  timeout: number;
  runtime: string;
  gpuType?: string;
  gpuCount?: number;
  invocations: number;
  avgExecutionTime: number;
  errorRate: number;
  author: string;
}

interface FunctionData {
  id: string;
  name: string;
  description: string;
  runtime: string;
  status: '活跃' | '未激活' | '部署中' | '错误';
  memory: number;
  timeout: number;
  region: string;
  invocations: number;
  cost: number;
  gpuType?: string;
  gpuCount?: number;
  gpuUtilization?: number;
  memoryUsage?: number;
  executionTime?: number;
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
      id={`function-tabpanel-${index}`}
      aria-labelledby={`function-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const FunctionVersionManagement: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rollbackDialogOpen, setRollbackDialogOpen] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<FunctionVersion | null>(null);
  const [compareDialogOpen, setCompareDialogOpen] = useState(false);
  const [compareVersions, setCompareVersions] = useState<{ base: FunctionVersion | null; target: FunctionVersion | null }>({
    base: null,
    target: null
  });
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error' | 'warning' | 'info'
  });

  // 模拟函数数据
  const [functionData, setFunctionData] = useState<FunctionData>({
    id: 'func-12345',
    name: '图像分类模型',
    description: '使用深度学习进行图像分类的GPU加速函数',
    runtime: 'Python 3.9',
    status: '活跃',
    memory: 8192,
    timeout: 300,
    region: '北京',
    invocations: 12543,
    cost: 45.67,
    gpuType: 'NVIDIA A100',
    gpuCount: 1,
    gpuUtilization: 75,
    memoryUsage: 6144,
    executionTime: 2450
  });

  // 模拟版本数据
  const [versions, setVersions] = useState<FunctionVersion[]>([
    {
      id: 'ver-12345',
      version: 'v1.3.0',
      description: '优化模型推理性能，减少内存占用',
      createdAt: '2023-10-15T14:30:00Z',
      updatedAt: '2023-10-15T14:30:00Z',
      status: 'active',
      isCurrent: true,
      changes: [
        '优化模型推理性能',
        '减少内存占用',
        '更新依赖库版本'
      ],
      codeSize: 2457600,
      memory: 8192,
      timeout: 300,
      runtime: 'Python 3.9',
      gpuType: 'NVIDIA A100',
      gpuCount: 1,
      invocations: 5432,
      avgExecutionTime: 2450,
      errorRate: 0.02,
      author: '张三'
    },
    {
      id: 'ver-12344',
      version: 'v1.2.1',
      description: '修复GPU内存泄漏问题',
      createdAt: '2023-09-28T10:15:00Z',
      updatedAt: '2023-09-28T10:15:00Z',
      status: 'inactive',
      isCurrent: false,
      changes: [
        '修复GPU内存泄漏问题',
        '增加错误处理机制'
      ],
      codeSize: 2345600,
      memory: 8192,
      timeout: 300,
      runtime: 'Python 3.9',
      gpuType: 'NVIDIA A100',
      gpuCount: 1,
      invocations: 3210,
      avgExecutionTime: 2650,
      errorRate: 0.05,
      author: '李四'
    },
    {
      id: 'ver-12343',
      version: 'v1.2.0',
      description: '增加批量处理功能',
      createdAt: '2023-09-10T09:45:00Z',
      updatedAt: '2023-09-10T09:45:00Z',
      status: 'inactive',
      isCurrent: false,
      changes: [
        '增加批量处理功能',
        '优化API接口',
        '更新文档'
      ],
      codeSize: 2256000,
      memory: 8192,
      timeout: 300,
      runtime: 'Python 3.9',
      gpuType: 'NVIDIA A100',
      gpuCount: 1,
      invocations: 2100,
      avgExecutionTime: 2800,
      errorRate: 0.08,
      author: '王五'
    },
    {
      id: 'ver-12342',
      version: 'v1.1.0',
      description: '初始版本',
      createdAt: '2023-08-15T08:30:00Z',
      updatedAt: '2023-08-15T08:30:00Z',
      status: 'deprecated',
      isCurrent: false,
      changes: [
        '初始版本发布',
        '基础图像分类功能'
      ],
      codeSize: 2048000,
      memory: 8192,
      timeout: 300,
      runtime: 'Python 3.8',
      gpuType: 'NVIDIA V100',
      gpuCount: 1,
      invocations: 1801,
      avgExecutionTime: 3200,
      errorRate: 0.12,
      author: '赵六'
    }
  ]);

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

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, version: FunctionVersion) => {
    setAnchorEl(event.currentTarget);
    setSelectedVersion(version);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setSelectedVersion(null);
  };

  const handleDeleteConfirm = () => {
    if (selectedVersion) {
      // 模拟删除版本
      setVersions(versions.filter(v => v.id !== selectedVersion.id));
      setSnackbar({
        open: true,
        message: `版本 ${selectedVersion.version} 已删除`,
        severity: 'success'
      });
    }
    setDeleteDialogOpen(false);
    setSelectedVersion(null);
  };

  const handleRollbackClick = () => {
    setRollbackDialogOpen(true);
    handleMenuClose();
  };

  const handleRollbackCancel = () => {
    setRollbackDialogOpen(false);
    setSelectedVersion(null);
  };

  const handleRollbackConfirm = () => {
    if (selectedVersion) {
      // 模拟回滚操作
      setVersions(versions.map(v => ({
        ...v,
        isCurrent: v.id === selectedVersion.id
      })));
      setSnackbar({
        open: true,
        message: `已回滚到版本 ${selectedVersion.version}`,
        severity: 'success'
      });
    }
    setRollbackDialogOpen(false);
    setSelectedVersion(null);
  };

  const handleCompareClick = () => {
    if (selectedVersion) {
      // 如果还没有选择基础版本，则将当前选中的版本作为基础版本
      if (!compareVersions.base) {
        setCompareVersions({
          base: selectedVersion,
          target: null
        });
        setSnackbar({
          open: true,
          message: `已选择 ${selectedVersion.version} 作为基础版本，请选择要比较的目标版本`,
          severity: 'info'
        });
      } 
      // 如果已经选择了基础版本，则将当前选中的版本作为目标版本
      else if (!compareVersions.target && compareVersions.base?.id !== selectedVersion.id) {
        setCompareVersions({
          ...compareVersions,
          target: selectedVersion
        });
        setCompareDialogOpen(true);
      } 
      // 如果已经选择了两个版本，则重置选择
      else {
        setCompareVersions({
          base: selectedVersion,
          target: null
        });
        setSnackbar({
          open: true,
          message: `已重置版本选择，${selectedVersion.version} 作为基础版本`,
          severity: 'info'
        });
      }
    }
    handleMenuClose();
  };

  const handleCompareDialogClose = () => {
    setCompareDialogOpen(false);
    setCompareVersions({ base: null, target: null });
  };

  const handleToggleRow = (versionId: string) => {
    setExpandedRows(prev => ({
      ...prev,
      [versionId]: !prev[versionId]
    }));
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatMemory = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(1)} GB`;
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case '活跃':
        return 'success';
      case 'inactive':
      case '未激活':
        return 'default';
      case 'deprecated':
        return 'error';
      case '部署中':
        return 'warning';
      case '错误':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '活跃';
      case 'inactive':
        return '未激活';
      case 'deprecated':
        return '已弃用';
      default:
        return status;
    }
  };

  const getChangeIcon = (changeType: string) => {
    switch (changeType.toLowerCase()) {
      case '新增':
      case '增加':
      case '添加':
        return <ArrowUpward color="success" fontSize="small" />;
      case '删除':
      case '移除':
      case '减少':
        return <ArrowDownward color="error" fontSize="small" />;
      case '修复':
      case '更新':
      case '优化':
        return <Remove color="info" fontSize="small" />;
      default:
        return <Info color="info" fontSize="small" />;
    }
  };

  const renderComparison = () => {
    if (!compareVersions.base || !compareVersions.target) return null;

    const base = compareVersions.base;
    const target = compareVersions.target;

    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          版本比较: {base.version} vs {target.version}
        </Typography>
        
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2, bgcolor: theme.palette.primary.light + '20' }}>
              <Typography variant="subtitle1" fontWeight="bold" color="primary">
                {base.version} {base.isCurrent && <Chip label="当前版本" size="small" color="primary" sx={{ ml: 1 }} />}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {base.description}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                创建时间: {formatDate(base.createdAt)}
              </Typography>
              <Typography variant="body2">
                作者: {base.author}
              </Typography>
            </Paper>
          </Grid>
          
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2, bgcolor: theme.palette.secondary.light + '20' }}>
              <Typography variant="subtitle1" fontWeight="bold" color="secondary">
                {target.version} {target.isCurrent && <Chip label="当前版本" size="small" color="primary" sx={{ ml: 1 }} />}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {target.description}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                创建时间: {formatDate(target.createdAt)}
              </Typography>
              <Typography variant="body2">
                作者: {target.author}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Typography variant="h6" gutterBottom>
          配置比较
        </Typography>
        
        <TableContainer component={Paper} sx={{ mb: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>配置项</TableCell>
                <TableCell>{base.version}</TableCell>
                <TableCell>{target.version}</TableCell>
                <TableCell>差异</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>运行时</TableCell>
                <TableCell>{base.runtime}</TableCell>
                <TableCell>{target.runtime}</TableCell>
                <TableCell>
                  {base.runtime !== target.runtime ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>内存</TableCell>
                <TableCell>{formatMemory(base.memory)}</TableCell>
                <TableCell>{formatMemory(target.memory)}</TableCell>
                <TableCell>
                  {base.memory !== target.memory ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>超时</TableCell>
                <TableCell>{base.timeout}s</TableCell>
                <TableCell>{target.timeout}s</TableCell>
                <TableCell>
                  {base.timeout !== target.timeout ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>GPU类型</TableCell>
                <TableCell>{base.gpuType || '无'}</TableCell>
                <TableCell>{target.gpuType || '无'}</TableCell>
                <TableCell>
                  {base.gpuType !== target.gpuType ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>GPU数量</TableCell>
                <TableCell>{base.gpuCount || 0}</TableCell>
                <TableCell>{target.gpuCount || 0}</TableCell>
                <TableCell>
                  {base.gpuCount !== target.gpuCount ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" gutterBottom>
          性能比较
        </Typography>
        
        <TableContainer component={Paper} sx={{ mb: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>指标</TableCell>
                <TableCell>{base.version}</TableCell>
                <TableCell>{target.version}</TableCell>
                <TableCell>差异</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>调用次数</TableCell>
                <TableCell>{base.invocations.toLocaleString()}</TableCell>
                <TableCell>{target.invocations.toLocaleString()}</TableCell>
                <TableCell>
                  {base.invocations !== target.invocations ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>平均执行时间</TableCell>
                <TableCell>{formatTime(base.avgExecutionTime)}</TableCell>
                <TableCell>{formatTime(target.avgExecutionTime)}</TableCell>
                <TableCell>
                  {base.avgExecutionTime !== target.avgExecutionTime ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>错误率</TableCell>
                <TableCell>{formatPercentage(base.errorRate)}</TableCell>
                <TableCell>{formatPercentage(target.errorRate)}</TableCell>
                <TableCell>
                  {base.errorRate !== target.errorRate ? (
                    <Chip label="不同" color="warning" size="small" />
                  ) : (
                    <Chip label="相同" color="success" size="small" />
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h6" gutterBottom>
          变更记录比较
        </Typography>
        
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2, maxHeight: 300, overflow: 'auto' }}>
              <Typography variant="subtitle1" fontWeight="bold" color="primary">
                {base.version} 变更记录
              </Typography>
              <List dense>
                {base.changes.map((change, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {getChangeIcon(change.split(' ')[0])}
                    </ListItemIcon>
                    <ListItemText primary={change} />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
          
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2, maxHeight: 300, overflow: 'auto' }}>
              <Typography variant="subtitle1" fontWeight="bold" color="secondary">
                {target.version} 变更记录
              </Typography>
              <List dense>
                {target.changes.map((change, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {getChangeIcon(change.split(' ')[0])}
                    </ListItemIcon>
                    <ListItemText primary={change} />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          函数版本管理
        </Typography>
        <Box>
          <Button 
            variant="contained" 
            startIcon={<Code />}
            component={Link}
            to={`/serverless-gpu/functions/${functionData.id}/code`}
            sx={{ mr: 1 }}
          >
            编辑代码
          </Button>
          <Button 
            variant="outlined" 
            startIcon={<CloudUpload />}
            component={Link}
            to={`/serverless-gpu/functions/${functionData.id}/deployments`}
          >
            部署新版本
          </Button>
        </Box>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {functionData.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {functionData.description}
          </Typography>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
            <Chip 
              icon={<CheckCircle />} 
              label={`状态: ${functionData.status}`} 
              color={getStatusColor(functionData.status)} 
            />
            <Chip label={`运行时: ${functionData.runtime}`} variant="outlined" />
            <Chip label={`内存: ${formatMemory(functionData.memory)}`} variant="outlined" />
            <Chip label={`超时: ${functionData.timeout}s`} variant="outlined" />
            <Chip label={`地区: ${functionData.region}`} variant="outlined" />
            {functionData.gpuType && (
              <Chip label={`GPU: ${functionData.gpuType} × ${functionData.gpuCount}`} variant="outlined" />
            )}
          </Box>
        </CardContent>
      </Card>

      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="版本列表" id="function-tab-0" aria-controls="function-tabpanel-0" />
          <Tab label="版本比较" id="function-tab-1" aria-controls="function-tabpanel-1" />
          <Tab label="版本历史" id="function-tab-2" aria-controls="function-tabpanel-2" />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <LinearProgress sx={{ width: '50%' }} />
          </Box>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>版本</TableCell>
                  <TableCell>描述</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell>创建时间</TableCell>
                  <TableCell>作者</TableCell>
                  <TableCell>调用次数</TableCell>
                  <TableCell>错误率</TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {versions.map((version) => (
                  <React.Fragment key={version.id}>
                    <TableRow 
                      hover 
                      selected={version.isCurrent}
                      sx={{ cursor: 'pointer' }}
                      onClick={() => handleToggleRow(version.id)}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Typography variant="body1" fontWeight="bold">
                            {version.version}
                          </Typography>
                          {version.isCurrent && (
                            <Chip 
                              label="当前版本" 
                              size="small" 
                              color="primary" 
                              sx={{ ml: 1 }} 
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>{version.description}</TableCell>
                      <TableCell>
                        <Chip 
                          label={getStatusText(version.status)} 
                          color={getStatusColor(version.status)} 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell>{formatDate(version.createdAt)}</TableCell>
                      <TableCell>{version.author}</TableCell>
                      <TableCell>{version.invocations.toLocaleString()}</TableCell>
                      <TableCell>{formatPercentage(version.errorRate)}</TableCell>
                      <TableCell>
                        <IconButton
                          aria-label="更多"
                          aria-controls="version-menu"
                          aria-haspopup="true"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuClick(e, version);
                          }}
                        >
                          <MoreVert />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                    
                    {expandedRows[version.id] && (
                      <TableRow>
                        <TableCell colSpan={8} sx={{ p: 0, bgcolor: theme.palette.action.hover }}>
                          <Box sx={{ p: 2 }}>
                            <Grid container spacing={2}>
                              <Grid size={{ xs: 12, md: 6 }}>
                                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                                  配置信息
                                </Typography>
                                <List dense>
                                  <ListItem>
                                    <ListItemText primary="运行时" secondary={version.runtime} />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemText primary="内存" secondary={formatMemory(version.memory)} />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemText primary="超时" secondary={`${version.timeout}s`} />
                                  </ListItem>
                                  {version.gpuType && (
                                    <ListItem>
                                      <ListItemText 
                                        primary="GPU配置" 
                                        secondary={`${version.gpuType} × ${version.gpuCount}`} 
                                      />
                                    </ListItem>
                                  )}
                                  <ListItem>
                                    <ListItemText primary="代码大小" secondary={formatMemory(version.codeSize)} />
                                  </ListItem>
                                </List>
                              </Grid>
                              
                              <Grid size={{ xs: 12, md: 6 }}>
                                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                                  性能指标
                                </Typography>
                                <List dense>
                                  <ListItem>
                                    <ListItemText 
                                      primary="调用次数" 
                                      secondary={version.invocations.toLocaleString()} 
                                    />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemText 
                                      primary="平均执行时间" 
                                      secondary={formatTime(version.avgExecutionTime)} 
                                    />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemText 
                                      primary="错误率" 
                                      secondary={formatPercentage(version.errorRate)} 
                                    />
                                  </ListItem>
                                  <ListItem>
                                    <ListItemText 
                                      primary="最后更新" 
                                      secondary={formatDate(version.updatedAt)} 
                                    />
                                  </ListItem>
                                </List>
                              </Grid>
                              
                              <Grid size={{ xs: 12 }}>
                                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                                  变更记录
                                </Typography>
                                <List dense>
                                  {version.changes.map((change, index) => (
                                    <ListItem key={index}>
                                      <ListItemIcon>
                                        {getChangeIcon(change.split(' ')[0])}
                                      </ListItemIcon>
                                      <ListItemText primary={change} />
                                    </ListItem>
                                  ))}
                                </List>
                              </Grid>
                            </Grid>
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

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body1" paragraph>
            选择两个版本进行比较，查看配置、性能和变更记录的差异。
          </Typography>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            {compareVersions.base && (
              <Chip 
                label={`基础版本: ${compareVersions.base.version}`}
                color="primary"
                onDelete={() => setCompareVersions({ base: null, target: null })}
              />
            )}
            {compareVersions.target && (
              <Chip 
                label={`目标版本: ${compareVersions.target.version}`}
                color="secondary"
                onDelete={() => setCompareVersions({ ...compareVersions, target: null })}
              />
            )}
          </Box>
        </Box>
        
        {compareVersions.base && compareVersions.target ? (
          renderComparison()
        ) : (
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              请从版本列表中选择两个版本进行比较
            </Typography>
          </Paper>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <LinearProgress sx={{ width: '50%' }} />
          </Box>
        ) : (
          <Box>
            {versions.map((version, index) => (
              <Accordion key={version.id} defaultExpanded={index === 0}>
                <AccordionSummary
                  expandIcon={<ExpandMore />}
                  aria-controls={`version-${version.id}-content`}
                  id={`version-${version.id}-header`}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    <Typography sx={{ flex: 1 }} variant="h6">
                      {version.version}
                      {version.isCurrent && (
                        <Chip 
                          label="当前版本" 
                          size="small" 
                          color="primary" 
                          sx={{ ml: 1 }} 
                        />
                      )}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Chip 
                        label={getStatusText(version.status)} 
                        color={getStatusColor(version.status)} 
                        size="small" 
                        sx={{ mr: 1 }} 
                      />
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(version.createdAt)}
                      </Typography>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body1" paragraph>
                    {version.description}
                  </Typography>
                  
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    变更记录:
                  </Typography>
                  <List dense>
                    {version.changes.map((change, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          {getChangeIcon(change.split(' ')[0])}
                        </ListItemIcon>
                        <ListItemText primary={change} />
                      </ListItem>
                    ))}
                  </List>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        配置信息
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText primary="运行时" secondary={version.runtime} />
                        </ListItem>
                        <ListItem>
                          <ListItemText primary="内存" secondary={formatMemory(version.memory)} />
                        </ListItem>
                        <ListItem>
                          <ListItemText primary="超时" secondary={`${version.timeout}s`} />
                        </ListItem>
                        {version.gpuType && (
                          <ListItem>
                            <ListItemText 
                              primary="GPU配置" 
                              secondary={`${version.gpuType} × ${version.gpuCount}`} 
                            />
                          </ListItem>
                        )}
                        <ListItem>
                          <ListItemText primary="代码大小" secondary={formatMemory(version.codeSize)} />
                        </ListItem>
                      </List>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        性能指标
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemText 
                            primary="调用次数" 
                            secondary={version.invocations.toLocaleString()} 
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="平均执行时间" 
                            secondary={formatTime(version.avgExecutionTime)} 
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="错误率" 
                            secondary={formatPercentage(version.errorRate)} 
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText 
                            primary="作者" 
                            secondary={version.author} 
                          />
                        </ListItem>
                      </List>
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        )}
      </TabPanel>

      <Menu
        id="version-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleCompareClick} disabled={selectedVersion?.isCurrent}>
          <CompareArrows sx={{ mr: 1 }} /> 比较版本
        </MenuItem>
        <MenuItem onClick={handleRollbackClick} disabled={selectedVersion?.isCurrent}>
          <Restore sx={{ mr: 1 }} /> 回滚到此版本
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${functionData.id}/versions/${selectedVersion?.id}/code`}>
          <Code sx={{ mr: 1 }} /> 查看代码
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${functionData.id}/versions/${selectedVersion?.id}/logs`}>
          <Settings sx={{ mr: 1 }} /> 查看日志
        </MenuItem>
        <MenuItem onClick={handleMenuClose} component={Link} to={`/serverless-gpu/functions/${functionData.id}/versions/${selectedVersion?.id}/deploy`}>
          <CloudUpload sx={{ mr: 1 }} /> 重新部署
        </MenuItem>
        <MenuItem onClick={handleDeleteClick} disabled={selectedVersion?.isCurrent}>
          <Delete sx={{ mr: 1 }} /> 删除版本
        </MenuItem>
      </Menu>

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          删除版本
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要删除版本 "{selectedVersion?.version}" 吗？此操作不可撤销。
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
        open={rollbackDialogOpen}
        onClose={handleRollbackCancel}
        aria-labelledby="rollback-dialog-title"
        aria-describedby="rollback-dialog-description"
      >
        <DialogTitle id="rollback-dialog-title">
          回滚版本
        </DialogTitle>
        <DialogContent>
          <Typography>
            您确定要回滚到版本 "{selectedVersion?.version}" 吗？这将使该版本成为当前活跃版本。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleRollbackCancel}>取消</Button>
          <Button onClick={handleRollbackConfirm} color="primary" autoFocus>
            确认回滚
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={compareDialogOpen}
        onClose={handleCompareDialogClose}
        aria-labelledby="compare-dialog-title"
        aria-describedby="compare-dialog-description"
        maxWidth="md"
        fullWidth
      >
        <DialogTitle id="compare-dialog-title">
          版本比较
        </DialogTitle>
        <DialogContent>
          {renderComparison()}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCompareDialogClose}>关闭</Button>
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

export default FunctionVersionManagement;