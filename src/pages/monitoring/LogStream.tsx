import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Chip,
  Paper,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  IconButton,
  Switch,
  FormControlLabel,
  Divider,
} from '@mui/material';
import {
  Description as LogIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Clear as ClearIcon,
  Download as DownloadIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { mockDataService } from '../../mock';
import { k8sService } from '../../services/k8sService';

interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  source: string;
  message: string;
  raw: string;
}

const LogStream: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [autoScroll, setAutoScroll] = useState(true);
  const [lines, setLines] = useState(100);

  const logContainerRef = useRef<HTMLDivElement>(null);
  const streamIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchLogs();

    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isStreaming) {
      streamIntervalRef.current = setInterval(() => {
        addNewLog();
      }, 2000);
    } else {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
    }

    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
    };
  }, [isStreaming]);

  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      await mockDataService.initialize();
      const logData = mockDataService.getLogs(undefined, lines);

      setLogs(logData.map((l: any) => ({
        id: l.id,
        timestamp: new Date(l.timestamp),
        level: l.level.toLowerCase(),
        source: l.podName,
        message: l.message,
        raw: l.raw,
      })));
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const addNewLog = () => {
    const newLogs = mockDataService.generateLogs();
    if (newLogs.length > 0) {
      const newLog = newLogs[0];
      const logEntry: LogEntry = {
        id: newLog.id,
        timestamp: new Date(newLog.timestamp),
        level: newLog.level.toLowerCase() as 'info' | 'warn' | 'error' | 'debug',
        source: newLog.podName,
        message: newLog.message,
        raw: newLog.raw,
      };

      setLogs(prev => [...prev.slice(-500), logEntry]);
    }
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const handleDownloadLogs = () => {
    const logText = logs.map(l => l.raw).join('\n');
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs-${new Date().toISOString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getLevelColor = (level: string): string => {
    switch (level) {
      case 'error': return '#f44336';
      case 'warn': return '#ff9800';
      case 'info': return '#2196f3';
      case 'debug': return '#9e9e9e';
      default: return '#ffffff';
    }
  };

  const getLevelBgColor = (level: string): string => {
    switch (level) {
      case 'error': return 'rgba(244, 67, 54, 0.1)';
      case 'warn': return 'rgba(255, 152, 0, 0.1)';
      case 'info': return 'rgba(33, 150, 243, 0.1)';
      case 'debug': return 'rgba(158, 158, 158, 0.1)';
      default: return 'transparent';
    }
  };

  // 过滤日志
  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchTerm === '' ||
                          log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.source.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = levelFilter === 'all' || log.level === levelFilter;
    const matchesSource = sourceFilter === 'all' || log.source === sourceFilter;
    return matchesSearch && matchesLevel && matchesSource;
  });

  // 获取唯一来源
  const sources = ['all', ...Array.from(new Set(logs.map(l => l.source)))];

  // 统计
  const stats = {
    total: logs.length,
    errors: logs.filter(l => l.level === 'error').length,
    warnings: logs.filter(l => l.level === 'warn').length,
    info: logs.filter(l => l.level === 'info').length,
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* 页面标题 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            日志流
          </Typography>
          <Typography variant="body2" color="textSecondary">
            实时查看系统和应用日志
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Button
            variant="contained"
            color={isStreaming ? 'error' : 'primary'}
            startIcon={isStreaming ? <PauseIcon /> : <PlayIcon />}
            onClick={() => setIsStreaming(!isStreaming)}
          >
            {isStreaming ? '暂停' : '继续'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<ClearIcon />}
            onClick={handleClearLogs}
          >
            清空
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadLogs}
          >
            下载
          </Button>
          <Chip label="DEMO 模式" color="primary" size="small" />
        </Box>
      </Box>

      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">日志总数</Typography>
              <Typography variant="h4">{stats.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">错误</Typography>
              <Typography variant="h4" color="error.main">{stats.errors}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">警告</Typography>
              <Typography variant="h4" color="warning.main">{stats.warnings}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography color="textSecondary" variant="body2">信息</Typography>
              <Typography variant="h4" color="info.main">{stats.info}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 过滤器 */}
      <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="搜索日志内容..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>日志级别</InputLabel>
          <Select
            value={levelFilter}
            label="日志级别"
            onChange={(e) => setLevelFilter(e.target.value)}
          >
            <MenuItem value="all">全部</MenuItem>
            <MenuItem value="error">错误</MenuItem>
            <MenuItem value="warn">警告</MenuItem>
            <MenuItem value="info">信息</MenuItem>
            <MenuItem value="debug">调试</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>来源</InputLabel>
          <Select
            value={sourceFilter}
            label="来源"
            onChange={(e) => setSourceFilter(e.target.value)}
          >
            {sources.map(s => (
              <MenuItem key={s} value={s}>
                {s === 'all' ? '全部' : s}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControlLabel
          control={
            <Switch
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
            />
          }
          label="自动滚动"
        />
        <Typography variant="caption" color="textSecondary">
          {isStreaming ? '🟢 实时流中...' : '⏸️ 已暂停'}
        </Typography>
      </Box>

      {/* 日志显示区域 */}
      <Paper
        ref={logContainerRef}
        sx={{
          p: 2,
          bgcolor: '#1e1e1e',
          color: '#d4d4d4',
          fontFamily: 'monospace',
          fontSize: 12,
          height: 500,
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: 8,
          },
          '&::-webkit-scrollbar-track': {
            background: '#2d2d2d',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#555',
            borderRadius: 4,
          },
        }}
      >
        {filteredLogs.length > 0 ? (
          filteredLogs.map((log) => (
            <Box
              key={log.id}
              sx={{
                py: 0.5,
                px: 1,
                mb: 0.5,
                borderRadius: 0.5,
                bgcolor: getLevelBgColor(log.level),
                borderLeft: `3px solid ${getLevelColor(log.level)}`,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}
            >
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Typography
                  component="span"
                  sx={{ color: '#888', minWidth: 150 }}
                >
                  {log.timestamp.toLocaleTimeString('zh-CN')}
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    color: getLevelColor(log.level),
                    fontWeight: 'bold',
                    minWidth: 50,
                    textTransform: 'uppercase',
                  }}
                >
                  [{log.level}]
                </Typography>
                <Typography
                  component="span"
                  sx={{ color: '#4fc3f7', minWidth: 100 }}
                >
                  [{log.source}]
                </Typography>
              </Box>
              <Typography sx={{ color: '#d4d4d4', mt: 0.5 }}>
                {log.message}
              </Typography>
            </Box>
          ))
        ) : (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <Typography color="#666">暂无日志</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default LogStream;