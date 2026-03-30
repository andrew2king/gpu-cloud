import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  MenuItem,
  Alert,
  Grid,
} from '@mui/material';
import {
  AccountBalance as BillingIcon,
  CreditCard as PaymentIcon,
  Receipt as InvoiceIcon,
  History as HistoryIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Payment as PaymentMethodIcon,
  Download as DownloadIcon,
  Memory as MemoryIcon,
  Cloud as CloudIcon,
  Storage as StorageIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useLanguage } from '../utils/locales';

interface PaymentMethod {
  id: string;
  type: '信用卡' | 'PayPal' | '银行转账';
  last4?: string;
  email?: string;
  accountName?: string;
  expiryDate?: string;
  isDefault: boolean;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  amount: number;
  status: '已支付' | '未支付' | '逾期' | '已取消';
  downloadUrl: string;
}

interface UsageRecord {
  id: string;
  service: 'GPU租赁' | 'Serverless GPU' | '模型服务';
  serviceName: string;
  date: string;
  duration: number;
  cost: number;
  details: string;
}

// Mock data
const mockPaymentMethods: PaymentMethod[] = [
  {
    id: '1',
    type: '信用卡',
    last4: '4242',
    expiryDate: '12/25',
    isDefault: true,
  },
  {
    id: '2',
    type: 'PayPal',
    email: 'user@example.com',
    isDefault: false,
  },
  {
    id: '3',
    type: '银行转账',
    accountName: '张三',
    isDefault: false,
  },
];

const mockInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2023-06-001',
    date: '2023-06-01',
    dueDate: '2023-06-15',
    amount: 125.75,
    status: '已支付',
    downloadUrl: '/invoices/INV-2023-06-001.pdf',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2023-05-001',
    date: '2023-05-01',
    dueDate: '2023-05-15',
    amount: 98.50,
    status: '已支付',
    downloadUrl: '/invoices/INV-2023-05-001.pdf',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2023-04-001',
    date: '2023-04-01',
    dueDate: '2023-04-15',
    amount: 210.25,
    status: '已取消',
    downloadUrl: '/invoices/INV-2023-04-001.pdf',
  },
];

const mockUsageRecords: UsageRecord[] = [
  {
    id: '1',
    service: 'GPU租赁',
    serviceName: 'NVIDIA A100 实例',
    date: '2023-06-15',
    duration: 12,
    cost: 42.0,
    details: '1 GPU, 40GB RAM, 500GB SSD',
  },
  {
    id: '2',
    service: 'Serverless GPU',
    serviceName: '图像处理功能',
    date: '2023-06-14',
    duration: 0.5,
    cost: 1.75,
    details: 'NVIDIA T4, 8GB Memory',
  },
  {
    id: '3',
    service: '模型服务',
    serviceName: 'GPT-3 微调',
    date: '2023-06-13',
    duration: 8,
    cost: 56.0,
    details: '2x NVIDIA A100, 350GB Model',
  },
];

const mockBillingData = [
  { month: '一月', total: 125.75, gpu: 85.50, serverless: 25.25, models: 15.00 },
  { month: '二月', total: 98.50, gpu: 65.00, serverless: 20.50, models: 13.00 },
  { month: '三月', total: 210.25, gpu: 145.00, serverless: 35.25, models: 30.00 },
  { month: '四月', total: 156.30, gpu: 110.00, serverless: 26.30, models: 20.00 },
  { month: '五月', total: 198.45, gpu: 135.00, serverless: 38.45, models: 25.00 },
  { month: '六月', total: 175.60, gpu: 120.00, serverless: 30.60, models: 25.00 },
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

export const Billing: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [usageRecords, setUsageRecords] = useState<UsageRecord[]>([]);
  const [billingData, setBillingData] = useState(mockBillingData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addPaymentDialogOpen, setAddPaymentDialogOpen] = useState(false);
  const { t } = useLanguage();
  const [newPaymentMethod, setNewPaymentMethod] = useState({
    type: '信用卡',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    name: '',
    email: '',
    bankName: '',
    accountName: '',
    accountNumber: '',
    routingNumber: '',
  });

  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      try {
        setLoading(true);
        // In a real app, these would be actual API calls
        setPaymentMethods(mockPaymentMethods);
        setInvoices(mockInvoices);
        setUsageRecords(mockUsageRecords);
        setError(null);
      } catch (err) {
        setError('加载计费数据失败');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleAddPaymentMethod = () => {
    setAddPaymentDialogOpen(true);
  };

  const handleCloseAddPaymentDialog = () => {
    setAddPaymentDialogOpen(false);
  };

  const handleAddPaymentMethodSubmit = () => {
    // In a real app, this would be an API call
    const newMethod: PaymentMethod = {
      id: (paymentMethods.length + 1).toString(),
      type: newPaymentMethod.type as '信用卡' | 'PayPal' | '银行转账',
      isDefault: paymentMethods.length === 0, // Make default if it's the first payment method
    };

    if (newPaymentMethod.type === '信用卡') {
      newMethod.last4 = newPaymentMethod.cardNumber.slice(-4);
      newMethod.expiryDate = newPaymentMethod.expiryDate;
    } else if (newPaymentMethod.type === 'PayPal') {
      newMethod.email = newPaymentMethod.email;
    } else {
      newMethod.accountName = newPaymentMethod.accountName;
    }

    setPaymentMethods([...paymentMethods, newMethod]);
    setAddPaymentDialogOpen(false);
    // Reset form
    setNewPaymentMethod({
      type: '信用卡',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      name: '',
      email: '',
      bankName: '',
      accountName: '',
      accountNumber: '',
      routingNumber: '',
    });
  };

  const handleDeletePaymentMethod = (id: string) => {
    // In a real app, this would be an API call
    setPaymentMethods(paymentMethods.filter(method => method.id !== id));
  };

  const handleSetDefaultPaymentMethod = (id: string) => {
    // In a real app, this would be an API call
    setPaymentMethods(
      paymentMethods.map(method => ({
        ...method,
        isDefault: method.id === id,
      }))
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement> | SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setNewPaymentMethod({
      ...newPaymentMethod,
      [name as string]: value,
    });
  };

  const handleDownloadInvoice = (id: string) => {
    // In a real app, this would download the invoice
    const invoice = invoices.find(inv => inv.id === id);
    if (invoice) {
      // Simulate download
      console.log(`Downloading invoice ${invoice.invoiceNumber}`);
      // In a real app, you would create a download link or open a new tab
      alert(`Downloading invoice ${invoice.invoiceNumber}`);
    }
  };

  const getServiceIcon = (service: string) => {
    switch (service) {
      case 'GPU租赁':
        return <MemoryIcon />;
      case 'Serverless GPU':
        return <CloudIcon />;
      case '模型服务':
        return <StorageIcon />;
      default:
        return <MemoryIcon />;
    }
  };

  const getPaymentMethodIcon = (type: string) => {
    switch (type) {
      case '信用卡':
        return <CreditCardIcon />;
      case 'PayPal':
        return <PaymentIcon />;
      case '银行转账':
        return <AccountBalanceIcon />;
      default:
        return <PaymentIcon />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case '已支付':
        return 'success';
      case '未支付':
        return 'warning';
      case '逾期':
        return 'error';
      case '已取消':
        return 'default';
      default:
        return 'default';
    }
  };

  // Calculate current month total
  const currentMonthTotal = billingData[billingData.length - 1]?.total || 0;
  const previousMonthTotal = billingData[billingData.length - 2]?.total || 0;
  const usageIncrease = previousMonthTotal > 0 
    ? ((currentMonthTotal - previousMonthTotal) / previousMonthTotal) * 100 
    : 0;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">
          计费
        </Typography>
        <Chip label="DEMO 模式" color="primary" size="small" />
      </Box>

      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {/* Billing Summary */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BillingIcon color="primary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    当月账单
                  </Typography>
                  <Typography variant="h5">
                    ¥{currentMonthTotal.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color={usageIncrease >= 0 ? 'error' : 'success'}>
                    {usageIncrease >= 0 ? '+' : ''}{usageIncrease.toFixed(1)}% 较上月
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <PaymentIcon color="secondary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    付款方式
                  </Typography>
                  <Typography variant="h5">
                    {paymentMethods.length}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {paymentMethods.filter(m => m.isDefault).length} 默认
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <InvoiceIcon sx={{ mr: 1, color: '#ff9800' }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    未付发票
                  </Typography>
                  <Typography variant="h5">
                    {invoices.filter(i => i.status === '未支付' || i.status === '逾期').length}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    ¥{invoices
                      .filter(i => i.status === '未支付' || i.status === '逾期')
                      .reduce((sum, invoice) => sum + invoice.amount, 0)
                      .toFixed(2)} 未付
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="billing tabs">
          <Tab label="概览" id="simple-tab-0" aria-controls="simple-tabpanel-0" />
          <Tab label="付款方式" id="simple-tab-1" aria-controls="simple-tabpanel-1" />
          <Tab label="发票" id="simple-tab-2" aria-controls="simple-tabpanel-2" />
          <Tab label="使用记录" id="simple-tab-3" aria-controls="simple-tabpanel-3" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  月度账单历史
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={billingData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="total" stroke="#1976d2" name="总计" />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid size={{ xs: 12 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  服务分解
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={billingData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="gpu" fill="#1976d2" name="GPU租赁" />
                      <Bar dataKey="serverless" fill="#dc004e" name="Serverless GPU" />
                      <Bar dataKey="models" fill="#9c27b0" name="模型服务" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddPaymentMethod}
          >
            添加付款方式
          </Button>
        </Box>
        
        <List>
          {paymentMethods.map((method) => (
            <React.Fragment key={method.id}>
              <ListItem>
                <ListItemAvatar>
                  <Avatar>
                    {getPaymentMethodIcon(method.type)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    method.type === '信用卡'
                      ? `信用卡末四位 ${method.last4}`
                      : method.type === 'PayPal'
                      ? `PayPal: ${method.email}`
                      : `银行转账: ${method.accountName}`
                  }
                  secondary={
                    method.type === '信用卡' && method.expiryDate
                      ? `到期日 ${method.expiryDate}`
                      : ''
                  }
                />
                <Box>
                  {method.isDefault && (
                    <Chip label="默认" color="primary" size="small" sx={{ mr: 1 }} />
                  )}
                  {!method.isDefault && (
                    <Button
                      size="small"
                      onClick={() => handleSetDefaultPaymentMethod(method.id)}
                    >
                      设为默认
                    </Button>
                  )}
                  <Button
                    size="small"
                    color="error"
                    onClick={() => handleDeletePaymentMethod(method.id)}
                  >
                    删除
                  </Button>
                </Box>
              </ListItem>
              <Divider variant="inset" component="li" />
            </React.Fragment>
          ))}
        </List>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>发票号</TableCell>
                <TableCell>日期</TableCell>
                <TableCell>到期日</TableCell>
                <TableCell>金额</TableCell>
                <TableCell>状态</TableCell>
                <TableCell align="right">操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>{invoice.invoiceNumber}</TableCell>
                  <TableCell>{invoice.date}</TableCell>
                  <TableCell>{invoice.dueDate}</TableCell>
                  <TableCell>¥{invoice.amount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Chip
                      label={invoice.status}
                      color={getStatusColor(invoice.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      startIcon={<DownloadIcon />}
                      onClick={() => handleDownloadInvoice(invoice.id)}
                    >
                      下载
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>服务</TableCell>
                <TableCell>日期</TableCell>
                <TableCell>持续时间 (小时)</TableCell>
                <TableCell>费用</TableCell>
                <TableCell>详情</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {usageRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {getServiceIcon(record.service)}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {record.serviceName}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{record.date}</TableCell>
                  <TableCell>{record.duration}</TableCell>
                  <TableCell>¥{record.cost.toFixed(2)}</TableCell>
                  <TableCell>{record.details}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>

      {/* Add Payment Method Dialog */}
      <Dialog
        open={addPaymentDialogOpen}
        onClose={handleCloseAddPaymentDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>添加付款方式</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>付款类型</InputLabel>
            <Select
              value={newPaymentMethod.type}
              onChange={(e) => setNewPaymentMethod({...newPaymentMethod, type: e.target.value as any})}
            >
              <MenuItem value="信用卡">信用卡</MenuItem>
              <MenuItem value="PayPal">PayPal</MenuItem>
              <MenuItem value="银行转账">银行转账</MenuItem>
            </Select>
          </FormControl>
          
          {newPaymentMethod.type === '信用卡' && (
            <>
              <TextField
                fullWidth
                margin="normal"
                label="卡号"
                value={newPaymentMethod.cardNumber}
                onChange={(e) => setNewPaymentMethod({...newPaymentMethod, cardNumber: e.target.value})}
              />
              <TextField
                fullWidth
                margin="normal"
                label="到期日 (MM/YY)"
                value={newPaymentMethod.expiryDate}
                onChange={(e) => setNewPaymentMethod({...newPaymentMethod, expiryDate: e.target.value})}
              />
              <TextField
                fullWidth
                margin="normal"
                label="CVV"
                value={newPaymentMethod.cvv}
                onChange={(e) => setNewPaymentMethod({...newPaymentMethod, cvv: e.target.value})}
              />
              <TextField
                fullWidth
                margin="normal"
                label="持卡人姓名"
                value={newPaymentMethod.name}
                onChange={(e) => setNewPaymentMethod({...newPaymentMethod, name: e.target.value})}
              />
            </>
          )}
          
          {newPaymentMethod.type === 'PayPal' && (
            <TextField
              fullWidth
              margin="normal"
              label="PayPal邮箱"
              value={newPaymentMethod.email}
              onChange={(e) => setNewPaymentMethod({...newPaymentMethod, email: e.target.value})}
            />
          )}
          
          {newPaymentMethod.type === '银行转账' && (
            <TextField
              fullWidth
              margin="normal"
              label="账户名称"
              value={newPaymentMethod.accountName}
              onChange={(e) => setNewPaymentMethod({...newPaymentMethod, accountName: e.target.value})}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAddPaymentDialog}>取消</Button>
          <Button onClick={handleAddPaymentMethodSubmit} variant="contained">
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};