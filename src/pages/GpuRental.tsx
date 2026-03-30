import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Memory as MemoryIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface GpuInstance {
  id: string;
  name: string;
  gpuType: string;
  gpuCount: number;
  ram: string;
  storage: string;
  status: 'running' | 'stopped' | 'pending' | 'error';
  hourlyRate: number;
  totalCost: number;
  createdAt: string;
  expiresAt: string;
}

// Mock data
const mockGpuInstances: GpuInstance[] = [
  {
    id: '1',
    name: 'A100-Training',
    gpuType: 'NVIDIA A100',
    gpuCount: 1,
    ram: '40GB',
    storage: '500GB SSD',
    status: 'running',
    hourlyRate: 3.5,
    totalCost: 42.0,
    createdAt: '2023-06-10T10:00:00Z',
    expiresAt: '2023-06-17T10:00:00Z',
  },
  {
    id: '2',
    name: 'V100-Inference',
    gpuType: 'NVIDIA V100',
    gpuCount: 2,
    ram: '32GB',
    storage: '1TB SSD',
    status: 'stopped',
    hourlyRate: 2.5,
    totalCost: 15.0,
    createdAt: '2023-06-08T14:30:00Z',
    expiresAt: '2023-06-15T14:30:00Z',
  },
];

export const GpuRental: React.FC = () => {
  const [instances, setInstances] = useState<GpuInstance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInstance, setSelectedInstance] = useState<GpuInstance | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInstances();
  }, []);

  const fetchInstances = async () => {
    try {
      setLoading(true);
      setError(null);
      // Simulate API call
      setTimeout(() => {
        setInstances(mockGpuInstances);
        setLoading(false);
      }, 1000);
    } catch (err) {
      setError('Failed to fetch GPU instances');
      setLoading(false);
    }
  };

  const handleCreateInstance = () => {
    navigate('/gpu-rental/create');
  };

  const handleStartInstance = async (instanceId: string) => {
    try {
      // Simulate API call
      setInstances(prev =>
        prev.map(instance =>
          instance.id === instanceId
            ? { ...instance, status: 'running' as const }
            : instance
        )
      );
    } catch (err) {
      setError('Failed to start instance');
    }
  };

  const handleStopInstance = async (instanceId: string) => {
    try {
      // Simulate API call
      setInstances(prev =>
        prev.map(instance =>
          instance.id === instanceId
            ? { ...instance, status: 'stopped' as const }
            : instance
        )
      );
    } catch (err) {
      setError('Failed to stop instance');
    }
  };

  const handleDeleteInstance = (instance: GpuInstance) => {
    setSelectedInstance(instance);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedInstance) {
      try {
        // Simulate API call
        setInstances(prev => prev.filter(instance => instance.id !== selectedInstance.id));
        setDeleteDialogOpen(false);
        setSelectedInstance(null);
      } catch (err) {
        setError('Failed to delete instance');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'success';
      case 'stopped':
        return 'default';
      case 'pending':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          GPU Rental
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchInstances}
            sx={{ mr: 2 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateInstance}
          >
            Create Instance
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>GPU Type</TableCell>
              <TableCell align="center">GPUs</TableCell>
              <TableCell>RAM</TableCell>
              <TableCell>Storage</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Hourly Rate</TableCell>
              <TableCell align="right">Total Cost</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {instances.map((instance) => (
              <TableRow key={instance.id}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MemoryIcon sx={{ mr: 1 }} />
                    <Typography variant="body2">{instance.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>{instance.gpuType}</TableCell>
                <TableCell align="center">{instance.gpuCount}</TableCell>
                <TableCell>{instance.ram}</TableCell>
                <TableCell>{instance.storage}</TableCell>
                <TableCell>
                  <Chip
                    label={instance.status}
                    color={getStatusColor(instance.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">${instance.hourlyRate}/hr</TableCell>
                <TableCell align="right">${instance.totalCost.toFixed(2)}</TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {instance.status === 'stopped' && (
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => handleStartInstance(instance.id)}
                      >
                        <PlayIcon />
                      </IconButton>
                    )}
                    {instance.status === 'running' && (
                      <IconButton
                        size="small"
                        color="warning"
                        onClick={() => handleStopInstance(instance.id)}
                      >
                        <StopIcon />
                      </IconButton>
                    )}
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteInstance(instance)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete GPU Instance</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the GPU instance "{selectedInstance?.name}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};