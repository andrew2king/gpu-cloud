import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { 
  Key as KeyIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Info as InfoIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { authActions } from '../../store/slices/authSlice';

interface APIKeyItem {
  id: string;
  name: string;
  key: string;
  prefix: string;
  createdAt: string;
  expiresAt: string;
  lastUsed: string;
  permissions: string[];
  active: boolean;
}

const APIKeys: React.FC = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [apiKeys, setApiKeys] = useState<APIKeyItem[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedKey, setSelectedKey] = useState<APIKeyItem | null>(null);
  const [showKey, setShowKey] = useState(false);
  
  // 新建API密钥表单状态
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyPermissions, setNewKeyPermissions] = useState<string[]>([]);
  const [newKeyExpiresIn, setNewKeyExpiresIn] = useState('30');
  const [permissionOptions] = useState([
    'read:gpu',
    'write:gpu',
    'delete:gpu',
    'read:billing',
    'write:billing',
    'read:models',
    'write:models',
    'read:serverless',
    'write:serverless',
    'admin',
  ]);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    fetchAPIKeys();
  }, []);

  const fetchAPIKeys = async () => {
    setLoading(true);
    setError('');
    try {
      // 这里应该调用API获取API密钥列表
      // 暂时使用模拟数据
      const mockData: APIKeyItem[] = [
        {
          id: '1',
          name: 'GPU实例管理',
          key: 'gpk_live_1234567890abcdefghijklmnopqrstuvwxyz',
          prefix: 'gpk_live_123456',
          createdAt: '2023-05-15T10:30:00Z',
          expiresAt: '2024-05-15T10:30:00Z',
          lastUsed: '2023-06-14T18:45:00Z',
          permissions: ['read:gpu', 'write:gpu'],
          active: true,
        },
        {
          id: '2',
          name: '模型部署',
          key: 'gpk_live_0987654321abcdefghijklmnopqrstuvwxyz',
          prefix: 'gpk_live_098765',
          createdAt: '2023-06-01T14:20:00Z',
          expiresAt: '2023-12-01T14:20:00Z',
          lastUsed: '2023-06-13T09:15:00Z',
          permissions: ['read:models', 'write:models'],
          active: true,
        },
        {
          id: '3',
          name: '账单查询',
          key: 'gpk_live_abcdef1234567890',
          prefix: 'gpk_live_abcdef',
          createdAt: '2023-04-10T16:30:00Z',
          expiresAt: '2023-07-10T16:30:00Z',
          lastUsed: '2023-06-12T16:30:00Z',
          permissions: ['read:billing'],
          active: false,
        },
      ];
      setApiKeys(mockData);
    } catch (err: any) {
      setError(err.message || '获取API密钥失败');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleCreateAPIKey = async () => {
    setLoading(true);
    setError('');
    try {
      // 这里应该调用API创建新的API密钥
      // 暂时模拟创建成功
      const newKey: APIKeyItem = {
        id: (apiKeys.length + 1).toString(),
        name: newKeyName,
        key: `gpk_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
        prefix: `gpk_live_${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + parseInt(newKeyExpiresIn) * 24 * 60 * 60 * 1000).toISOString(),
        lastUsed: '',
        permissions: newKeyPermissions,
        active: true,
      };
      
      setApiKeys([newKey, ...apiKeys]);
      setShowCreateDialog(false);
      setSuccess('API密钥创建成功');
      setNewKeyName('');
      setNewKeyPermissions([]);
      setNewKeyExpiresIn('30');
    } catch (err: any) {
      setError(err.message || '创建API密钥失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAPIKey = async () => {
    if (!selectedKey) return;
    
    setLoading(true);
    setError('');
    try {
      // 这里应该调用API删除API密钥
      // 暂时模拟删除成功
      setApiKeys(apiKeys.filter(key => key.id !== selectedKey.id));
      setShowDeleteDialog(false);
      setSuccess('API密钥已删除');
      setSelectedKey(null);
    } catch (err: any) {
      setError(err.message || '删除API密钥失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setSuccess('API密钥已复制到剪贴板');
  };

  const handlePermissionChange = (permission: string) => {
    if (newKeyPermissions.includes(permission)) {
      setNewKeyPermissions(newKeyPermissions.filter(p => p !== permission));
    } else {
      setNewKeyPermissions([...newKeyPermissions, permission]);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <KeyIcon sx={{ mr: 2, fontSize: 28 }} />
              <Typography variant="h4" component="h1">
                API密钥
              </Typography>
              <Chip label="DEMO 模式" color="primary" size="small" sx={{ ml: 2 }} />
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setShowCreateDialog(true)}
            >
              创建API密钥
            </Button>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                API密钥概览
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Chip
                  icon={<KeyIcon />}
                  label={`总密钥数: ${apiKeys.length}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  icon={<SecurityIcon />}
                  label={`活跃密钥: ${apiKeys.filter(k => k.active).length}`}
                  color="success"
                  variant="outlined"
                />
                <Chip
                  icon={<InfoIcon />}
                  label={`即将过期: ${apiKeys.filter(k => {
                    const expiresAt = new Date(k.expiresAt);
                    const now = new Date();
                    const diffDays = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    return diffDays <= 7 && diffDays > 0;
                  }).length}`}
                  color="warning"
                  variant="outlined"
                />
              </Box>
            </CardContent>
          </Card>

          <Divider sx={{ mb: 2 }} />

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>名称</TableCell>
                  <TableCell>密钥</TableCell>
                  <TableCell>创建时间</TableCell>
                  <TableCell>过期时间</TableCell>
                  <TableCell>最后使用</TableCell>
                  <TableCell>权限</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell>操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {apiKeys
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Typography variant="body2" sx={{ mr: 1 }}>
                            {showKey ? item.key : `${item.prefix}...`}
                          </Typography>
                          <Tooltip title={showKey ? "隐藏密钥" : "显示密钥"}>
                            <IconButton 
                              size="small" 
                              onClick={() => setShowKey(!showKey)}
                            >
                              {showKey ? <VisibilityOffIcon /> : <VisibilityIcon />}
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="复制密钥">
                            <IconButton 
                              size="small" 
                              onClick={() => handleCopyKey(item.key)}
                            >
                              <CopyIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                      <TableCell>{formatDate(item.createdAt)}</TableCell>
                      <TableCell>{formatDate(item.expiresAt)}</TableCell>
                      <TableCell>{item.lastUsed ? formatDate(item.lastUsed) : '从未使用'}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {item.permissions.map((permission, index) => (
                            <Chip
                              key={index}
                              label={permission}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={item.active ? '活跃' : '已禁用'}
                          color={item.active ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Tooltip title="删除">
                          <IconButton 
                            size="small" 
                            onClick={() => {
                              setSelectedKey(item);
                              setShowDeleteDialog(true);
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={apiKeys.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>
      </Box>

      {/* 创建API密钥对话框 */}
      <Dialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        aria-labelledby="create-api-key-dialog-title"
        maxWidth="md"
        fullWidth
      >
        <DialogTitle id="create-api-key-dialog-title">创建API密钥</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            id="key-name"
            label="密钥名称"
            type="text"
            fullWidth
            variant="outlined"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
            <InputLabel id="expires-in-label">有效期</InputLabel>
            <Select
              labelId="expires-in-label"
              value={newKeyExpiresIn}
              label="有效期"
              onChange={(e) => setNewKeyExpiresIn(e.target.value)}
            >
              <MenuItem value="7">7天</MenuItem>
              <MenuItem value="30">30天</MenuItem>
              <MenuItem value="90">90天</MenuItem>
              <MenuItem value="365">1年</MenuItem>
              <MenuItem value="0">永不过期</MenuItem>
            </Select>
          </FormControl>
          
          <Typography variant="subtitle1" gutterBottom>
            权限
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            {permissionOptions.map((permission) => (
              <Chip
                key={permission}
                label={permission}
                clickable
                color={newKeyPermissions.includes(permission) ? "primary" : "default"}
                onClick={() => handlePermissionChange(permission)}
                variant={newKeyPermissions.includes(permission) ? "filled" : "outlined"}
              />
            ))}
          </Box>
          
          <Typography variant="body2" color="text.secondary">
            创建API密钥后，请妥善保存。出于安全考虑，我们不会再次显示完整的API密钥。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreateDialog(false)}>取消</Button>
          <Button 
            onClick={handleCreateAPIKey} 
            color="primary"
            disabled={loading || !newKeyName || newKeyPermissions.length === 0}
          >
            {loading ? <CircularProgress size={24} /> : '创建'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 删除API密钥确认对话框 */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        aria-labelledby="delete-api-key-dialog-title"
      >
        <DialogTitle id="delete-api-key-dialog-title">删除API密钥</DialogTitle>
        <DialogContent>
          <Typography>
            您确定要删除API密钥 "{selectedKey?.name}" 吗？此操作不可撤销，使用此密钥的所有应用程序将无法访问API。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>取消</Button>
          <Button onClick={handleDeleteAPIKey} color="primary" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : '确认删除'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default APIKeys;