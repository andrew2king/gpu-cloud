import React, { useState } from 'react';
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
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
  InputAdornment,
  Switch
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
  Science,
  Memory,
  Speed,
  Public,
  Security,
  DataObject,
  Tune,
  AccountTree,
  Assessment,
  Visibility
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface EnvVariable {
  key: string;
  value: string;
}

interface ModelConfig {
  name: string;
  description: string;
  framework: string;
  version: string;
  modelSource: string;
  modelPath: string;
  inputFormat: string;
  outputFormat: string;
  gpuType: string;
  gpuCount: number;
  memory: number;
  timeout: number;
  region: string;
  scaling: {
    minInstances: number;
    maxInstances: number;
    targetCpuUtilization: number;
  };
  envVariables: EnvVariable[];
  enableAuth: boolean;
  enableLogging: boolean;
  enableMonitoring: boolean;
}

const frameworks = [
  { value: 'pytorch', label: 'PyTorch' },
  { value: 'tensorflow', label: 'TensorFlow' },
  { value: 'sklearn', label: 'Scikit-learn' },
  { value: 'xgboost', label: 'XGBoost' },
  { value: 'huggingface', label: 'Hugging Face Transformers' },
];

const gpuTypes = [
  { value: 't4', label: 'NVIDIA T4', memory: 16, price: 0.15 },
  { value: 'v100', label: 'NVIDIA V100', memory: 32, price: 0.35 },
  { value: 'a100', label: 'NVIDIA A100', memory: 80, price: 0.75 },
];

const regions = [
  { value: 'us-west-1', label: 'US West (N. California)' },
  { value: 'us-west-2', label: 'US West (Oregon)' },
  { value: 'us-east-1', label: 'US East (N. Virginia)' },
  { value: 'eu-west-1', label: 'EU (Ireland)' },
  { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
];

const inputFormats = [
  { value: 'json', label: 'JSON' },
  { value: 'image', label: 'Image' },
  { value: 'text', label: 'Text' },
  { value: 'csv', label: 'CSV' },
  { value: 'binary', label: 'Binary' },
];

const outputFormats = [
  { value: 'json', label: 'JSON' },
  { value: 'image', label: 'Image' },
  { value: 'text', label: 'Text' },
  { value: 'csv', label: 'CSV' },
  { value: 'binary', label: 'Binary' },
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
      id={`deploy-tabpanel-${index}`}
      aria-labelledby={`deploy-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const DeployModel: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [config, setConfig] = useState<ModelConfig>({
    name: '',
    description: '',
    framework: '',
    version: '1.0.0',
    modelSource: 'upload',
    modelPath: '',
    inputFormat: 'json',
    outputFormat: 'json',
    gpuType: 't4',
    gpuCount: 1,
    memory: 2048,
    timeout: 60,
    region: 'us-west-1',
    scaling: {
      minInstances: 1,
      maxInstances: 3,
      targetCpuUtilization: 70,
    },
    envVariables: [{ key: '', value: '' }],
    enableAuth: true,
    enableLogging: true,
    enableMonitoring: true,
  });
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tabValue, setTabValue] = useState(0);

  const steps = ['Model Information', 'Deployment Configuration', 'Advanced Settings', 'Review & Deploy'];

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
      if (!config.name.trim()) newErrors.name = 'Model name is required';
      if (!config.description.trim()) newErrors.description = 'Description is required';
      if (!config.framework) newErrors.framework = 'Framework is required';
      if (config.modelSource === 'upload' && !config.modelPath) newErrors.modelPath = 'Model file is required';
    } else if (step === 1) {
      if (!config.region) newErrors.region = 'Region is required';
      if (config.memory < 512) newErrors.memory = 'Memory must be at least 512MB';
      if (config.timeout < 10) newErrors.timeout = 'Timeout must be at least 10 seconds';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDeployModel = () => {
    // In a real app, this would be an API call
    setSnackbar({
      open: true,
      message: 'Model deployment initiated successfully!',
      severity: 'success'
    });
    setConfirmDialogOpen(false);
    // Reset form or redirect to models list
    setTimeout(() => {
      window.location.href = '/model-services/my-models';
    }, 2000);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const updateConfig = (field: keyof ModelConfig, value: any) => {
    setConfig({ ...config, [field]: value });
  };

  const updateScaling = (field: keyof ModelConfig['scaling'], value: number) => {
    setConfig({
      ...config,
      scaling: { ...config.scaling, [field]: value }
    });
  };

  const addEnvVariable = () => {
    setConfig({
      ...config,
      envVariables: [...config.envVariables, { key: '', value: '' }]
    });
  };

  const removeEnvVariable = (index: number) => {
    const newEnvVariables = [...config.envVariables];
    newEnvVariables.splice(index, 1);
    setConfig({ ...config, envVariables: newEnvVariables });
  };

  const updateEnvVariable = (index: number, field: keyof EnvVariable, value: string) => {
    const newEnvVariables = [...config.envVariables];
    newEnvVariables[index] = { ...newEnvVariables[index], [field]: value };
    setConfig({ ...config, envVariables: newEnvVariables });
  };

  const calculateCost = () => {
    const selectedGpu = gpuTypes.find(gpu => gpu.value === config.gpuType);
    const gpuCost = selectedGpu ? selectedGpu.price * config.gpuCount : 0;
    const memoryCost = (config.memory / 1024) * 0.01; // $0.01 per GB per hour
    const baseCost = 0.05; // Base cost per hour
    return {
      hourly: gpuCost + memoryCost + baseCost,
      monthly: (gpuCost + memoryCost + baseCost) * 24 * 30, // Approximate monthly cost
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
                Model Information
              </Typography>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Model Name"
                value={config.name}
                onChange={(e) => updateConfig('name', e.target.value)}
                error={!!errors.name}
                helperText={errors.name}
                required
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Version"
                value={config.version}
                onChange={(e) => updateConfig('version', e.target.value)}
              />
            </Grid>
            
            <Grid size={12}>
              <TextField
                fullWidth
                label="Description"
                value={config.description}
                onChange={(e) => updateConfig('description', e.target.value)}
                multiline
                rows={3}
                error={!!errors.description}
                helperText={errors.description}
                required
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.framework} required>
                <InputLabel>Framework</InputLabel>
                <Select
                  value={config.framework}
                  onChange={(e) => updateConfig('framework', e.target.value)}
                  label="Framework"
                >
                  {frameworks.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
                {errors.framework && <FormHelperText>{errors.framework}</FormHelperText>}
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl component="fieldset">
                <RadioGroup
                  aria-label="model-source"
                  name="model-source"
                  value={config.modelSource}
                  onChange={(e) => updateConfig('modelSource', e.target.value)}
                >
                  <FormControlLabel value="upload" control={<Radio />} label="Upload model file" />
                  <FormControlLabel value="repository" control={<Radio />} label="From model registry" />
                  <FormControlLabel value="url" control={<Radio />} label="From URL" />
                </RadioGroup>
              </FormControl>
            </Grid>
            
            {config.modelSource === 'upload' && (
              <Grid size={12}>
                <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
                  <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" gutterBottom>
                    Drag and drop your model file here, or click to browse
                  </Typography>
                  <Button variant="outlined" component="label">
                    Browse Files
                    <input type="file" hidden />
                  </Button>
                </Paper>
              </Grid>
            )}
            
            {config.modelSource === 'repository' && (
              <>
                <Grid size={12}>
                  <FormControl fullWidth>
                    <InputLabel>Select from Registry</InputLabel>
                    <Select
                      value=""
                      onChange={() => {}}
                      label="Select from Registry"
                    >
                      <SelectItem value="resnet50">ResNet50 (Image Classification)</SelectItem>
                      <SelectItem value="bert">BERT (Text Classification)</SelectItem>
                      <SelectItem value="yolov5">YOLOv5 (Object Detection)</SelectItem>
                      <SelectItem value="gpt2">GPT-2 (Text Generation)</SelectItem>
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}
            
            {config.modelSource === 'url' && (
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Model URL"
                  placeholder="https://example.com/path/to/model"
                  value={config.modelPath}
                  onChange={(e) => updateConfig('modelPath', e.target.value)}
                  error={!!errors.modelPath}
                  helperText={errors.modelPath}
                />
              </Grid>
            )}
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Input Format</InputLabel>
                <Select
                  value={config.inputFormat}
                  onChange={(e) => updateConfig('inputFormat', e.target.value)}
                  label="Input Format"
                >
                  {inputFormats.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Output Format</InputLabel>
                <Select
                  value={config.outputFormat}
                  onChange={(e) => updateConfig('outputFormat', e.target.value)}
                  label="Output Format"
                >
                  {outputFormats.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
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
              <Typography variant="h6" gutterBottom>
                Deployment Configuration
              </Typography>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.region} required>
                <InputLabel>Region</InputLabel>
                <Select
                  value={config.region}
                  onChange={(e) => updateConfig('region', e.target.value)}
                  label="Region"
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
              <FormControl fullWidth>
                <InputLabel>GPU Type</InputLabel>
                <Select
                  value={config.gpuType}
                  onChange={(e) => updateConfig('gpuType', e.target.value)}
                  label="GPU Type"
                >
                  {gpuTypes.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="GPU Count"
                type="number"
                value={config.gpuCount}
                onChange={(e) => updateConfig('gpuCount', Number(e.target.value))}
                inputProps={{ min: 1, max: 8 }}
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.memory}>
                <InputLabel>Memory (MB)</InputLabel>
                <Select
                  value={config.memory}
                  onChange={(e) => updateConfig('memory', Number(e.target.value))}
                  label="Memory (MB)"
                >
                  <SelectItem value={512}>512 MB</SelectItem>
                  <SelectItem value={1024}>1 GB</SelectItem>
                  <SelectItem value={2048}>2 GB</SelectItem>
                  <SelectItem value={4096}>4 GB</SelectItem>
                  <SelectItem value={8192}>8 GB</SelectItem>
                  <SelectItem value={16384}>16 GB</SelectItem>
                </Select>
                {errors.memory && <FormHelperText>{errors.memory}</FormHelperText>}
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Timeout (seconds)"
                type="number"
                value={config.timeout}
                onChange={(e) => updateConfig('timeout', Number(e.target.value))}
                inputProps={{ min: 10, max: 3600 }}
                error={!!errors.timeout}
                helperText={errors.timeout}
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Minimum Instances"
                type="number"
                value={config.scaling.minInstances}
                onChange={(e) => updateScaling('minInstances', Number(e.target.value))}
                inputProps={{ min: 0, max: 10 }}
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Maximum Instances"
                type="number"
                value={config.scaling.maxInstances}
                onChange={(e) => updateScaling('maxInstances', Number(e.target.value))}
                inputProps={{ min: 1, max: 100 }}
              />
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Target CPU Utilization (%)"
                type="number"
                value={config.scaling.targetCpuUtilization}
                onChange={(e) => updateScaling('targetCpuUtilization', Number(e.target.value))}
                inputProps={{ min: 10, max: 90 }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
              />
            </Grid>
            
            <Grid size={12}>
              <Typography variant="body2" color="text.secondary">
                The service will automatically scale between {config.scaling.minInstances} and {config.scaling.maxInstances} instances based on CPU utilization.
              </Typography>
            </Grid>
          </Grid>
        );
      
      case 2:
        return (
          <Grid container spacing={3}>
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                Advanced Settings
              </Typography>
            </Grid>
            
            <Grid size={12}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={tabValue} onChange={handleTabChange} aria-label="advanced settings tabs">
                  <Tab label="Security" icon={<Security />} />
                  <Tab label="Monitoring" icon={<Assessment />} />
                  <Tab label="Environment" icon={<DataObject />} />
                </Tabs>
              </Box>
              
              <TabPanel value={tabValue} index={0}>
                <Grid container spacing={3}>
                  <Grid size={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={config.enableAuth}
                          onChange={(e) => updateConfig('enableAuth', e.target.checked)}
                          color="primary"
                        />
                      }
                      label="Enable Authentication"
                    />
                    <Typography variant="body2" color="text.secondary">
                      Require API key to access the model endpoint
                    </Typography>
                  </Grid>
                  
                  <Grid size={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      CORS Configuration
                    </Typography>
                    <TextField
                      fullWidth
                      label="Allowed Origins"
                      placeholder="https://example.com, https://app.example.com"
                      helperText="Comma-separated list of allowed origins"
                    />
                  </Grid>
                  
                  <Grid size={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      Rate Limiting
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Requests per minute"
                          type="number"
                          defaultValue="60"
                          inputProps={{ min: 1 }}
                        />
                      </Grid>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Burst capacity"
                          type="number"
                          defaultValue="10"
                          inputProps={{ min: 1 }}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </TabPanel>
              
              <TabPanel value={tabValue} index={1}>
                <Grid container spacing={3}>
                  <Grid size={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={config.enableLogging}
                          onChange={(e) => updateConfig('enableLogging', e.target.checked)}
                          color="primary"
                        />
                      }
                      label="Enable Logging"
                    />
                    <Typography variant="body2" color="text.secondary">
                      Log all requests and responses for debugging
                    </Typography>
                  </Grid>
                  
                  <Grid size={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={config.enableMonitoring}
                          onChange={(e) => updateConfig('enableMonitoring', e.target.checked)}
                          color="primary"
                        />
                      }
                      label="Enable Monitoring"
                    />
                    <Typography variant="body2" color="text.secondary">
                      Collect metrics for performance monitoring
                    </Typography>
                  </Grid>
                  
                  <Grid size={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      Alerting
                    </Typography>
                    <FormControlLabel
                      control={<Checkbox defaultChecked />}
                      label="Alert on error rate above 5%"
                    />
                    <FormControlLabel
                      control={<Checkbox defaultChecked />}
                      label="Alert on latency above 1000ms"
                    />
                    <FormControlLabel
                      control={<Checkbox />}
                      label="Alert on cost threshold"
                    />
                  </Grid>
                </Grid>
              </TabPanel>
              
              <TabPanel value={tabValue} index={2}>
                <Grid container spacing={3}>
                  <Grid size={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      Environment Variables
                    </Typography>
                    <List>
                      {config.envVariables.map((envVar, index) => (
                        <ListItem key={index} divider>
                          <Grid container spacing={2}>
                            <Grid size={5}>
                              <TextField
                                fullWidth
                                label="Key"
                                value={envVar.key}
                                onChange={(e) => updateEnvVariable(index, 'key', e.target.value)}
                                size="small"
                              />
                            </Grid>
                            <Grid size={5}>
                              <TextField
                                fullWidth
                                label="Value"
                                value={envVar.value}
                                onChange={(e) => updateEnvVariable(index, 'value', e.target.value)}
                                size="small"
                              />
                            </Grid>
                            <Grid size={2}>
                              <IconButton onClick={() => removeEnvVariable(index)} disabled={config.envVariables.length === 1}>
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
                          Add Environment Variable
                        </Button>
                      </ListItem>
                    </List>
                  </Grid>
                </Grid>
              </TabPanel>
            </Grid>
          </Grid>
        );
      
      case 3:
        return (
          <Grid container spacing={3}>
            <Grid size={12}>
              <Typography variant="h6" gutterBottom>
                Review Configuration
              </Typography>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    Model Details
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Name:</Typography>
                    <Typography variant="body1">{config.name}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Description:</Typography>
                    <Typography variant="body1">{config.description}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Framework:</Typography>
                    <Typography variant="body1">{frameworks.find(f => f.value === config.framework)?.label}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Version:</Typography>
                    <Typography variant="body1">{config.version}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Input Format:</Typography>
                    <Typography variant="body1">{inputFormats.find(f => f.value === config.inputFormat)?.label}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Output Format:</Typography>
                    <Typography variant="body1">{outputFormats.find(f => f.value === config.outputFormat)?.label}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    Deployment Configuration
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Region:</Typography>
                    <Typography variant="body1">{regions.find(r => r.value === config.region)?.label}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">GPU Type:</Typography>
                    <Typography variant="body1">{gpuTypes.find(g => g.value === config.gpuType)?.label}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">GPU Count:</Typography>
                    <Typography variant="body1">{config.gpuCount}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Memory:</Typography>
                    <Typography variant="body1">{config.memory} MB</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Timeout:</Typography>
                    <Typography variant="body1">{config.timeout} seconds</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Scaling:</Typography>
                    <Typography variant="body1">
                      Min: {config.scaling.minInstances}, Max: {config.scaling.maxInstances}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    Cost Estimation
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Hourly Cost:</Typography>
                    <Typography variant="h6">${costs.hourly.toFixed(3)}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Estimated Monthly Cost:</Typography>
                    <Typography variant="h6">${costs.monthly.toFixed(2)}</Typography>
                  </Box>
                  
                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      This is an estimation. Actual costs may vary based on usage.
                    </Typography>
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    Security & Monitoring
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Authentication:</Typography>
                    <Typography variant="body1">{config.enableAuth ? 'Enabled' : 'Disabled'}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Logging:</Typography>
                    <Typography variant="body1">{config.enableLogging ? 'Enabled' : 'Disabled'}</Typography>
                  </Box>
                  
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Monitoring:</Typography>
                    <Typography variant="body1">{config.enableMonitoring ? 'Enabled' : 'Disabled'}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid size={12}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    Environment Variables
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  {config.envVariables.filter(env => env.key && env.value).length > 0 ? (
                    <Grid container spacing={1}>
                      {config.envVariables.filter(env => env.key && env.value).map((env, index) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                          <Chip label={`${env.key}=${env.value}`} variant="outlined" />
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No environment variables configured
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );
      
      default:
        return 'Unknown step';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Deploy Model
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
          Back
        </Button>
        
        <Box>
          {activeStep === steps.length - 1 ? (
            <>
              <Button
                variant="outlined"
                sx={{ mr: 2 }}
                component={Link}
                to="/model-services/my-models"
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setConfirmDialogOpen(true)}
                startIcon={<CheckCircle />}
              >
                Deploy Model
              </Button>
            </>
          ) : (
            <Button
              variant="contained"
              color="primary"
              onClick={handleNext}
            >
              Next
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
          Confirm Model Deployment
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to deploy the model "{config.name}"? This will start billing for the deployed resources.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeployModel} color="primary" autoFocus>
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

export default DeployModel;