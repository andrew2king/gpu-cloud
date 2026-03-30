import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  MenuItem,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  FormHelperText,
  Paper,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Check as CheckIcon,
  Memory as GpuIcon,
  Public as RegionIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { gpuService } from '../services/gpuService';
import { GPU, CreateInstanceRequest } from '../types/gpu';
import { useLanguage } from '../utils/locales';
import { mockDataService } from '../mock';
import type { MockGpuType, MockRegion } from '../mock/types';

const CreateInstance: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [alert, setAlert] = useState<{ show: boolean; message: string; severity: 'success' | 'error' }>({
    show: false,
    message: '',
    severity: 'success',
  });

  // Data from Mock
  const [gpus, setGpus] = useState<GPU[]>([]);
  const [regions, setRegions] = useState<MockRegion[]>([]);
  const [schedulingStrategies, setSchedulingStrategies] = useState<any[]>([]);
  const [resourcePools, setResourcePools] = useState<any[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    instanceName: '',
    gpuId: '',
    gpuCount: 1,
    region: '',
    schedulingStrategy: 'load-balanced',
    storageSize: 100,
    sshKey: '',
    tags: '',
    securityGroups: [] as string[],
    enableMonitoring: true,
    enableBackups: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Steps
  const steps = [
    '选择配置',
    '存储与网络',
    '调度策略',
    '确认创建'
  ];

  // Fetch data from Mock
  useEffect(() => {
    const fetchData = async () => {
      try {
        setFetchingData(true);

        // 初始化 Mock 数据
        await mockDataService.initialize();

        // Fetch GPUs
        const gpuData = await gpuService.getGPUs();
        setGpus(gpuData);

        // Fetch regions from Mock
        const mockRegions = mockDataService.getRegions();
        setRegions(mockRegions);

        // Fetch scheduling strategies
        const strategies = mockDataService.getSchedulingStrategies();
        setSchedulingStrategies(strategies);

        // Fetch resource pools for availability display
        const pools = mockDataService.getGpuResourcePools();
        setResourcePools(pools);
      } catch (error) {
        console.error('Error fetching data:', error);
        setAlert({
          show: true,
          message: '加载数据失败，请重试。',
          severity: 'error',
        });
      } finally {
        setFetchingData(false);
      }
    };

    fetchData();
  }, []);

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      if (!formData.instanceName.trim()) {
        newErrors.instanceName = '请输入实例名称';
      }
      if (!formData.gpuId) {
        newErrors.gpuId = '请选择GPU类型';
      }
      if (!formData.region) {
        newErrors.region = '请选择区域';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement> | SelectChangeEvent<string | number>) => {
    const { name, value } = e.target;
    if (name) {
      const processedValue = name === 'gpuCount' || name === 'storageSize' ? Number(value) : value;

      setFormData({
        ...formData,
        [name]: processedValue,
      });

      if (errors[name]) {
        setErrors({
          ...errors,
          [name]: '',
        });
      }
    }
  };

  const handleTextFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name) {
      setFormData({
        ...formData,
        [name]: value,
      });

      if (errors[name]) {
        setErrors({
          ...errors,
          [name]: '',
        });
      }
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const instanceData: CreateInstanceRequest = {
        name: formData.instanceName,
        gpuId: formData.gpuId,
        instanceType: 'standard',
        region: formData.region as any,
        gpuCount: formData.gpuCount,
        memory: 16,
        storage: formData.storageSize,
        sshKey: formData.sshKey || undefined,
        tags: formData.tags ? formData.tags.split(',').reduce((acc, tag) => {
          const [key, value] = tag.trim().split('=');
          if (key && value) {
            acc[key.trim()] = value.trim();
          }
          return acc;
        }, {} as Record<string, any>) : undefined,
        metadata: {
          schedulingStrategy: formData.schedulingStrategy,
          enableMonitoring: formData.enableMonitoring,
          enableBackups: formData.enableBackups,
        },
      };

      await gpuService.createInstance(instanceData);

      setAlert({
        show: true,
        message: 'GPU实例创建成功！正在启动中...',
        severity: 'success',
      });

      setTimeout(() => {
        navigate('/gpu-rental/instances');
      }, 2000);
    } catch (error: any) {
      console.error('Error creating instance:', error);
      setAlert({
        show: true,
        message: error.response?.data?.error || error.message || '创建实例失败',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const getSelectedGPU = () => {
    return gpus.find(gpu => gpu.id === formData.gpuId);
  };

  const getSelectedRegion = () => {
    return regions.find(region => region.code === formData.region);
  };

  const getSelectedStrategy = () => {
    return schedulingStrategies.find(s => s.id === formData.schedulingStrategy);
  };

  const getGpuAvailability = (gpuId: string, regionCode: string) => {
    const pool = resourcePools.find(p => p.region.code === regionCode);
    if (!pool) return null;
    const gpuType = pool.gpuTypes.find((gt: any) => gt.gpuType.id === gpuId);
    return gpuType;
  };

  const calculateTotalPrice = () => {
    const gpu = getSelectedGPU();
    if (!gpu) return 0;
    let total = gpu.pricePerHour * formData.gpuCount;
    total += (formData.storageSize / 100) * 0.1;
    if (formData.enableMonitoring) total += 0.05;
    if (formData.enableBackups) total += 0.10;
    return total;
  };

  // 渲染步骤内容
  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            {/* 区域选择 - 放在最前面 */}
            <Grid size={12}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <RegionIcon sx={{ mr: 1 }} />
                选择区域
              </Typography>
              <Grid container spacing={2}>
                {regions.map((region) => (
                  <Grid size={{ xs: 12, sm: 6, md: 3 }} key={region.id}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        cursor: 'pointer',
                        borderColor: formData.region === region.code ? 'primary.main' : 'divider',
                        bgcolor: formData.region === region.code ? 'action.selected' : 'background.paper',
                        '&:hover': { borderColor: 'primary.light' },
                      }}
                      onClick={() => setFormData({ ...formData, region: region.code })}
                    >
                      <Typography variant="subtitle1">{region.displayName}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {region.displayNameEn}
                      </Typography>
                      <Box sx={{ mt: 1 }}>
                        <Chip
                          label={region.status === 'active' ? '正常' : '维护中'}
                          size="small"
                          color={region.status === 'active' ? 'success' : 'warning'}
                        />
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
              {errors.region && (
                <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
                  {errors.region}
                </Typography>
              )}
            </Grid>

            {/* GPU 类型选择 */}
            <Grid size={12}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <GpuIcon sx={{ mr: 1 }} />
                选择GPU类型
              </Typography>
              <Grid container spacing={2}>
                {gpus.map((gpu) => {
                  const availability = formData.region ? getGpuAvailability(gpu.id, formData.region) : null;
                  return (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={gpu.id}>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2,
                          cursor: 'pointer',
                          borderColor: formData.gpuId === gpu.id ? 'primary.main' : 'divider',
                          bgcolor: formData.gpuId === gpu.id ? 'action.selected' : 'background.paper',
                          '&:hover': { borderColor: 'primary.light' },
                        }}
                        onClick={() => setFormData({ ...formData, gpuId: gpu.id })}
                      >
                        <Typography variant="subtitle1">{gpu.name}</Typography>
                        <Typography variant="body2" color="textSecondary">
                          {gpu.memory}GB 显存
                        </Typography>
                        <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                          ${gpu.pricePerHour.toFixed(2)}/小时
                        </Typography>
                        {availability && (
                          <Typography variant="caption" color={availability.availableUnits > 0 ? 'success.main' : 'error.main'}>
                            {availability.availableUnits > 0
                              ? `${availability.availableUnits} 个可用`
                              : '暂无可用'}
                          </Typography>
                        )}
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
              {errors.gpuId && (
                <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
                  {errors.gpuId}
                </Typography>
              )}
            </Grid>

            {/* 实例名称和GPU数量 */}
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="实例名称"
                name="instanceName"
                value={formData.instanceName}
                onChange={handleTextFieldChange}
                error={!!errors.instanceName}
                helperText={errors.instanceName}
                placeholder="例如：ml-training-job-01"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>GPU数量</InputLabel>
                <Select
                  name="gpuCount"
                  value={formData.gpuCount}
                  label="GPU数量"
                  onChange={handleInputChange}
                >
                  {Array.from({ length: 8 }, (_, i) => i + 1).map((count) => (
                    <MenuItem key={count} value={count}>
                      {count} 个 GPU
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>存储配置</Typography>
              <FormControl fullWidth>
                <InputLabel>存储大小</InputLabel>
                <Select
                  name="storageSize"
                  value={formData.storageSize}
                  label="存储大小"
                  onChange={handleInputChange}
                >
                  <MenuItem value={50}>50 GB - 小型数据集</MenuItem>
                  <MenuItem value={100}>100 GB - 标准配置</MenuItem>
                  <MenuItem value={250}>250 GB - 中型数据集</MenuItem>
                  <MenuItem value={500}>500 GB - 大型数据集</MenuItem>
                  <MenuItem value={1000}>1000 GB - 海量数据</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={12}>
              <Typography variant="h6" gutterBottom>附加服务</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      borderColor: formData.enableMonitoring ? 'primary.main' : 'divider',
                    }}
                    onClick={() => setFormData({ ...formData, enableMonitoring: !formData.enableMonitoring })}
                  >
                    <Typography variant="subtitle1">监控服务</Typography>
                    <Typography variant="body2" color="textSecondary">
                      实时监控GPU使用率、温度、功耗等指标
                    </Typography>
                    <Typography variant="caption" color="primary">+$0.05/小时</Typography>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      borderColor: formData.enableBackups ? 'primary.main' : 'divider',
                    }}
                    onClick={() => setFormData({ ...formData, enableBackups: !formData.enableBackups })}
                  >
                    <Typography variant="subtitle1">自动备份</Typography>
                    <Typography variant="body2" color="textSecondary">
                      每日自动备份数据，支持一键恢复
                    </Typography>
                    <Typography variant="caption" color="primary">+$0.10/小时</Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Grid>

            <Grid size={12}>
              <TextField
                fullWidth
                label="标签 (逗号分隔的键值对)"
                name="tags"
                value={formData.tags}
                onChange={handleTextFieldChange}
                placeholder="environment=production, project=ai-training"
              />
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid size={12}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <SpeedIcon sx={{ mr: 1 }} />
                选择调度策略
              </Typography>
              <Grid container spacing={2}>
                {schedulingStrategies.map((strategy) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={strategy.id}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        cursor: 'pointer',
                        borderColor: formData.schedulingStrategy === strategy.id ? 'primary.main' : 'divider',
                        bgcolor: formData.schedulingStrategy === strategy.id ? 'action.selected' : 'background.paper',
                        '&:hover': { borderColor: 'primary.light' },
                      }}
                      onClick={() => setFormData({ ...formData, schedulingStrategy: strategy.id })}
                    >
                      <Typography variant="subtitle1">{strategy.name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {strategy.nameEn}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                        {strategy.description}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>配置摘要</Typography>
              <Card variant="outlined">
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="textSecondary">实例名称</Typography>
                      <Typography variant="body1">{formData.instanceName}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="textSecondary">GPU类型</Typography>
                      <Typography variant="body1">{getSelectedGPU()?.name}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="textSecondary">GPU数量</Typography>
                      <Typography variant="body1">{formData.gpuCount} 个</Typography>
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="textSecondary">区域</Typography>
                      <Typography variant="body1">{getSelectedRegion()?.displayName}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="textSecondary">存储</Typography>
                      <Typography variant="body1">{formData.storageSize} GB</Typography>
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                      <Typography variant="caption" color="textSecondary">调度策略</Typography>
                      <Typography variant="body1">{getSelectedStrategy()?.name}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant="caption" color="textSecondary">附加服务</Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {formData.enableMonitoring && <Chip label="监控" size="small" />}
                        {formData.enableBackups && <Chip label="备份" size="small" />}
                        {!formData.enableMonitoring && !formData.enableBackups && <Typography variant="body2">无</Typography>}
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={12}>
              <Typography variant="h6" gutterBottom>费用预估</Typography>
              <Card variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h4" color="primary">
                        ${calculateTotalPrice().toFixed(2)}/小时
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        约 ${(calculateTotalPrice() * 24 * 30).toFixed(2)}/月
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" color="textSecondary">
                        GPU: ${(getSelectedGPU()?.pricePerHour || 0) * formData.gpuCount}/时
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        存储: ${(formData.storageSize / 100 * 0.1).toFixed(2)}/时
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  if (fetchingData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/gpu-rental/instances')}
          sx={{ mr: 2 }}
        >
          返回实例列表
        </Button>
        <Typography variant="h4" component="h1">
          创建GPU实例
        </Typography>
        <Chip label="DEMO" color="primary" size="small" sx={{ ml: 2 }} />
      </Box>

      {alert.show && (
        <Alert
          severity={alert.severity}
          sx={{ mb: 2 }}
          onClose={() => setAlert({ ...alert, show: false })}
        >
          {alert.message}
        </Alert>
      )}

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Card>
        <CardContent sx={{ p: 3 }}>
          {renderStepContent(activeStep)}
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
        {activeStep !== 0 && (
          <Button onClick={handleBack}>
            上一步
          </Button>
        )}

        {activeStep === steps.length - 1 ? (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <CheckIcon />}
            size="large"
          >
            {loading ? '创建中...' : '确认创建'}
          </Button>
        ) : (
          <Button variant="contained" onClick={handleNext}>
            下一步
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default CreateInstance;