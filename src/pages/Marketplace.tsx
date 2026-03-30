import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  MenuItem,
  CardMedia,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Badge,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  ShoppingCart as ShoppingCartIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { gpuService } from '../services/gpuService';
import { GPU } from '../types/gpu';

const Marketplace: React.FC = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [gpus, setGpus] = useState<GPU[]>([]);
  const [filteredGpus, setFilteredGpus] = useState<GPU[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [selectedGPU, setSelectedGPU] = useState<GPU | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [cartDialogOpen, setCartDialogOpen] = useState(false);
  const [alert, setAlert] = useState<{ show: boolean; message: string; severity: 'success' | 'error' }>({
    show: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    // Fetch GPUs from API
    const fetchGPUs = async () => {
      setLoading(true);
      try {
        const gpuData = await gpuService.getGPUs();
        setGpus(gpuData);
        setFilteredGpus(gpuData);
      } catch (error) {
        setAlert({
          show: true,
          message: 'Failed to load GPUs',
          severity: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchGPUs();
  }, []);

  useEffect(() => {
    // Apply filters and sorting
    let result = [...gpus];

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        gpu =>
          gpu.name.toLowerCase().includes(term) || 
          gpu.model.toLowerCase().includes(term) || 
          (gpu.description && gpu.description.toLowerCase().includes(term))
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.pricePerHour - b.pricePerHour;
        case 'price-high':
          return b.pricePerHour - a.pricePerHour;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredGpus(result);
  }, [gpus, searchTerm, sortBy]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleProviderChange = (event: SelectChangeEvent<string>) => {
    setSelectedProvider(event.target.value as string);
  };

  const handleRegionChange = (event: SelectChangeEvent<string>) => {
    setSelectedRegion(event.target.value as string);
  };

  const handlePriceRangeChange = (event: SelectChangeEvent<string>) => {
    setPriceRange(event.target.value as string);
  };

  const handleSortChange = (event: SelectChangeEvent<string>) => {
    setSortBy(event.target.value as string);
  };

  const handleViewDetails = (gpu: GPU) => {
    setSelectedGPU(gpu);
    setDetailDialogOpen(true);
  };

  const handleAddToCart = (gpu: GPU) => {
    setSelectedGPU(gpu);
    setDetailDialogOpen(false);
    setCartDialogOpen(true);
  };

  const handleConfirmAddToCart = () => {
    if (selectedGPU) {
      setCartDialogOpen(false);
      setAlert({
        show: true,
        message: `${selectedGPU.name} added to cart!`,
        severity: 'success',
      });
      // In a real app, this would add the item to the cart in the store
    }
  };

  const handleCreateInstance = () => {
    navigate('/gpu-rental/create');
  };

  const getProviders = () => {
    // Since our GPU model doesn't have providers, return empty array
    return [];
  };

  const getRegions = () => {
    // Since our GPU model doesn't have regions, return empty array
    return [];
  };

  const tabFilteredGpus = filteredGpus.filter(gpu => {
    if (tabValue === 0) return true; // All GPUs
    if (tabValue === 1) return gpu.isActive; // Active GPUs
    if (tabValue === 2) return gpu.pricePerHour < 2; // Under $2/hr
    if (tabValue === 3) return gpu.name.toLowerCase().includes('ai') || (gpu.description && gpu.description.toLowerCase().includes('ai')); // AI related
    return true;
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          GPU Marketplace
        </Typography>
        <Button
          variant="contained"
          startIcon={<ShoppingCartIcon />}
          onClick={handleCreateInstance}
        >
          Create Custom Instance
        </Button>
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

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="marketplace tabs">
          <Tab label="All GPUs" />
          <Tab label="Active GPUs" />
          <Tab label="Under $2/hr" />
          <Tab label="AI Related" />
        </Tabs>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                placeholder="Search GPUs..."
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort By"
                  onChange={handleSortChange}
                >
                  <MenuItem value="name">Name: A to Z</MenuItem>
                  <MenuItem value="price-low">Price: Low to High</MenuItem>
                  <MenuItem value="price-high">Price: High to Low</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {tabFilteredGpus.length > 0 ? (
            tabFilteredGpus.map((gpu) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={gpu.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardMedia
                    component="div"
                    sx={{
                      height: 140,
                      backgroundColor: '#f5f5f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography variant="h6" color="textSecondary">
                      {gpu.model}
                    </Typography>
                  </CardMedia>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="h6" component="div">
                        {gpu.name}
                      </Typography>
                      <Chip 
                        label={gpu.isActive ? "Active" : "Inactive"} 
                        color={gpu.isActive ? "success" : "error"} 
                        size="small" 
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {gpu.description || 'No description available'}
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2">
                        <strong>Model:</strong> {gpu.model}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Memory:</strong> {gpu.memory} GB
                      </Typography>
                      <Typography variant="body2">
                        <strong>Specifications:</strong> {gpu.specifications ? JSON.stringify(gpu.specifications) : 'N/A'}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" color="primary">
                        ${gpu.pricePerHour ? gpu.pricePerHour.toFixed(2) : 'N/A'}/hr
                      </Typography>
                      <Box>
                        <Button 
                          size="small" 
                          onClick={() => handleViewDetails(gpu)}
                          sx={{ mr: 1 }}
                        >
                          Details
                        </Button>
                        <Button 
                          size="small" 
                          variant="contained"
                          onClick={() => handleAddToCart(gpu)}
                        >
                          Add to Cart
                        </Button>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid size={12}>
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary">
                  No GPUs match your filters
                </Typography>
                <Button variant="outlined" sx={{ mt: 2 }} onClick={() => {
                  setSearchTerm('');
                }}>
                  Clear Filters
                </Button>
              </Box>
            </Grid>
          )}
        </Grid>
      )}

      {/* Details Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedGPU && (
          <>
            <DialogTitle>
              {selectedGPU.name}
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Model
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedGPU.model}
                  </Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedGPU.description || 'No description available'}
                  </Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">
                    Specifications
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    <strong>Memory:</strong> {selectedGPU.memory} GB<br />
                    <strong>Specifications:</strong> {selectedGPU.specifications ? JSON.stringify(selectedGPU.specifications) : 'N/A'}
                  </Typography>
                </Grid>
                
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip 
                    label={selectedGPU.isActive ? "Active" : "Inactive"} 
                    color={selectedGPU.isActive ? "success" : "error"} 
                    size="small" 
                    sx={{ mb: 2 }}
                  />
                  
                  <Typography variant="subtitle2" color="text.secondary">
                    Created At
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {new Date(selectedGPU.createdAt).toLocaleDateString()}
                  </Typography>
                  
                  <Typography variant="h5" color="primary" sx={{ mt: 2 }}>
                    ${selectedGPU.pricePerHour ? selectedGPU.pricePerHour.toFixed(2) : 'N/A'}/hr
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Approximately ${(selectedGPU.pricePerHour ? selectedGPU.pricePerHour * 24 * 30 : 0).toFixed(2)}/month
                  </Typography>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailDialogOpen(false)}>
                Close
              </Button>
              <Button 
                variant="contained" 
                onClick={() => handleAddToCart(selectedGPU)}
                startIcon={<ShoppingCartIcon />}
              >
                Add to Cart
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Add to Cart Confirmation Dialog */}
      <Dialog
        open={cartDialogOpen}
        onClose={() => setCartDialogOpen(false)}
      >
        {selectedGPU && (
          <>
            <DialogTitle>
              Add to Cart
            </DialogTitle>
            <DialogContent>
              <Typography>
                Are you sure you want to add "{selectedGPU.name}" to your cart?
              </Typography>
              <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                ${selectedGPU.pricePerHour ? selectedGPU.pricePerHour.toFixed(2) : 'N/A'}/hr
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setCartDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                variant="contained" 
                onClick={handleConfirmAddToCart}
              >
                Add to Cart
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Marketplace;