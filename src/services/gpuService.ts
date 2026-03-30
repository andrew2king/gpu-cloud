import axios from 'axios';
import { GPUInstance, CreateInstanceRequest, UpdateInstanceRequest, GPU } from '../types/gpu';
import { mockDataService } from '../mock';

// 使用直接URL替代代理，避免代理配置问题
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// DEMO 模式开关 - 可以通过环境变量控制
const DEMO_MODE = process.env.REACT_APP_DEMO_MODE === 'true' || true;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 将 Mock GPU 实例转换为前端类型
function mapMockInstanceToGpuInstance(mockInstance: any): GPUInstance {
  return {
    id: mockInstance.id,
    userId: 'demo-user',
    gpuId: mockInstance.gpuType.id,
    gpuName: mockInstance.gpuType.name,
    name: mockInstance.name,
    description: mockInstance.gpuType.description,
    status: mockInstance.status as GPUInstance['status'],
    instanceType: mockInstance.instanceType as GPUInstance['instanceType'],
    region: mockInstance.region.code as GPUInstance['region'],
    ipAddress: '10.0.0.1',
    port: 22,
    sshKey: mockInstance.sshKey,
    gpuCount: mockInstance.gpuCount,
    memory: mockInstance.memory,
    storage: mockInstance.storage,
    costPerHour: mockInstance.costPerHour,
    startTime: mockInstance.startedAt?.toISOString(),
    endTime: mockInstance.stoppedAt?.toISOString(),
    estimatedCost: mockInstance.totalCost,
    actualCost: mockInstance.totalCost,
    tags: mockInstance.tags,
    metadata: mockInstance.metadata,
    createdAt: mockInstance.createdAt.toISOString(),
    updatedAt: mockInstance.createdAt.toISOString(),
  };
}

// 将 Mock GPU 类型转换为前端类型
function mapMockGpuTypeToGpu(mockGpu: any): GPU {
  return {
    id: mockGpu.id,
    name: mockGpu.name,
    model: mockGpu.specs?.architecture || mockGpu.name,
    memory: mockGpu.memory,
    pricePerHour: mockGpu.pricePerHour,
    description: mockGpu.description,
    specifications: {
      cores: mockGpu.cudaCores,
      memory: mockGpu.memory,
      memoryBandwidth: mockGpu.memoryBandwidth,
      fp32Performance: mockGpu.specs?.fp32Performance,
      tensorPerformance: mockGpu.specs?.fp16Performance,
      tdp: mockGpu.tdp,
    },
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const gpuService = {
  // Get all GPU instances for the current user
  async getInstances(): Promise<GPUInstance[]> {
    if (DEMO_MODE) {
      // 初始化 Mock 数据
      await mockDataService.initialize();
      const mockInstances = mockDataService.getGpuInstances();
      return mockInstances.map(mapMockInstanceToGpuInstance);
    }

    const response = await api.get('/gpu-instances');
    return response.data.data;
  },

  // Get a specific GPU instance by ID
  async getInstance(id: string): Promise<GPUInstance> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const mockInstance = mockDataService.getGpuInstance(id);
      if (!mockInstance) {
        throw new Error('Instance not found');
      }
      return mapMockInstanceToGpuInstance(mockInstance);
    }

    const response = await api.get(`/gpu-instances/${id}`);
    return response.data.data;
  },

  // Get all available GPUs
  async getGPUs(): Promise<GPU[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const mockGpuTypes = mockDataService.getGpuTypes();
      return mockGpuTypes.map(mapMockGpuTypeToGpu);
    }

    const response = await api.get('/gpus');
    return response.data.data;
  },

  // Get a specific GPU by ID
  async getGPU(id: string): Promise<GPU> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const mockGpu = mockDataService.getGpuType(id);
      if (!mockGpu) {
        throw new Error('GPU not found');
      }
      return mapMockGpuTypeToGpu(mockGpu);
    }

    const response = await api.get(`/gpus/${id}`);
    return response.data.data;
  },

  // Get GPU resource pools
  async getResourcePools() {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getGpuResourcePools();
    }

    const response = await api.get('/gpu-pools');
    return response.data.data;
  },

  // Get regions
  async getRegions() {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getRegions();
    }

    const response = await api.get('/regions');
    return response.data.data;
  },

  // Get scheduling strategies
  async getSchedulingStrategies() {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getSchedulingStrategies();
    }

    const response = await api.get('/scheduling-strategies');
    return response.data.data;
  },

  // Schedule GPU resource
  async scheduleGpuResource(strategyId: string, requirements: any) {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.scheduleGpuResource(strategyId, requirements);
    }

    const response = await api.post('/schedule-gpu', { strategyId, requirements });
    return response.data.data;
  },

  // Create a new GPU instance
  async createInstance(instanceData: CreateInstanceRequest): Promise<GPUInstance> {
    if (DEMO_MODE) {
      await mockDataService.initialize();

      // 获取 GPU 类型和区域
      const gpuType = mockDataService.getGpuType(instanceData.gpuId);
      const region = mockDataService.getRegions().find(r => r.code === instanceData.region);

      if (!gpuType || !region) {
        throw new Error('Invalid GPU type or region');
      }

      const mockInstance = mockDataService.createGpuInstance({
        name: instanceData.name,
        gpuType,
        region,
        gpuCount: instanceData.gpuCount,
        memory: instanceData.memory,
        storage: instanceData.storage,
        instanceType: instanceData.instanceType,
        sshKey: instanceData.sshKey,
        tags: instanceData.tags as Record<string, string>,
        metadata: {
          enableMonitoring: true,
          enableBackups: false,
          schedulingStrategy: instanceData.metadata?.schedulingStrategy,
        },
      });

      return mapMockInstanceToGpuInstance(mockInstance);
    }

    const response = await api.post('/gpu-instances', instanceData);
    return response.data.data;
  },

  // Update an existing GPU instance
  async updateInstance(id: string, updateData: UpdateInstanceRequest): Promise<GPUInstance> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const updated = mockDataService.updateGpuInstance(id, {
        name: updateData.name,
        sshKey: updateData.sshKey,
        tags: updateData.tags as Record<string, string> || {},
        metadata: {
          enableMonitoring: true,
          enableBackups: false,
          ...(updateData.metadata || {}),
        },
      });
      if (!updated) {
        throw new Error('Instance not found');
      }
      return mapMockInstanceToGpuInstance(updated);
    }

    const response = await api.put(`/gpu-instances/${id}`, updateData);
    return response.data.data;
  },

  // Delete a GPU instance
  async deleteInstance(id: string): Promise<void> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      mockDataService.deleteGpuInstance(id);
      return;
    }

    await api.delete(`/gpu-instances/${id}`);
  },

  // Start a GPU instance
  async startInstance(id: string): Promise<GPUInstance> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const updated = mockDataService.updateGpuInstance(id, { status: 'running' });
      if (!updated) {
        throw new Error('Instance not found');
      }
      return mapMockInstanceToGpuInstance(updated);
    }

    const response = await api.post(`/gpu-instances/${id}/start`);
    return response.data.data;
  },

  // Stop a GPU instance
  async stopInstance(id: string): Promise<GPUInstance> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const updated = mockDataService.updateGpuInstance(id, { status: 'stopped' });
      if (!updated) {
        throw new Error('Instance not found');
      }
      return mapMockInstanceToGpuInstance(updated);
    }

    const response = await api.post(`/gpu-instances/${id}/stop`);
    return response.data.data;
  },

  // Restart a GPU instance
  async restartInstance(id: string): Promise<GPUInstance> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      // 模拟重启过程
      const instance = mockDataService.getGpuInstance(id);
      if (!instance) {
        throw new Error('Instance not found');
      }
      // 先设置为 stopping，然后设置为 running
      mockDataService.updateGpuInstance(id, { status: 'stopping' });
      await new Promise(resolve => setTimeout(resolve, 1000));
      const updated = mockDataService.updateGpuInstance(id, { status: 'running' });
      return mapMockInstanceToGpuInstance(updated!);
    }

    const response = await api.post(`/gpu-instances/${id}/restart`);
    return response.data.data;
  },

  // Get logs for a GPU instance
  async getInstanceLogs(id: string): Promise<string[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const logs = mockDataService.getLogs({ podId: id }, 50);
      return logs.map(l => l.raw);
    }

    const response = await api.get(`/gpu-instances/${id}/logs`);
    return response.data.data;
  },

  // Get metrics for a GPU instance
  async getInstanceMetrics(id: string): Promise<any> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const metrics = mockDataService.getGpuMetrics(id, 100);
      const instance = mockDataService.getGpuInstance(id);
      return {
        instance: instance ? mapMockInstanceToGpuInstance(instance) : null,
        metrics: metrics.map(m => ({
          timestamp: m.timestamp,
          gpuUtilization: m.gpuUtilization,
          memoryUtilization: m.memoryUtilization,
          memoryUsed: m.memoryUsed,
          temperature: m.temperature,
          powerConsumption: m.powerConsumption,
          clockSpeed: m.clockSpeed,
          throughput: m.throughput,
        })),
        currentMetrics: instance?.metrics || null,
      };
    }

    const response = await api.get(`/gpu-instances/${id}/metrics`);
    return response.data.data;
  },
};