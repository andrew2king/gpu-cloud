import axios from 'axios';
import { mockDataService } from '../mock';

// DEMO 模式开关
const DEMO_MODE = process.env.REACT_APP_DEMO_MODE === 'true' || true;

// 使用直接URL替代代理，避免代理配置问题
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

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

export interface ResourcePoolStatus {
  totalGPUs: number;
  availableGPUs: number;
  usedGPUs: number;
  utilizationRate: number;
  regions: any;
  summary: any;
  gpuTypes: {
    [key: string]: {
      total: number;
      available: number;
      used: number;
      utilizationRate: number;
    };
  };
}

export interface SchedulingStrategy {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  parameters: {
    [key: string]: any;
  };
  weights: {
    performance: number;
    load: number;
    cost: number;
    prediction?: number;
    efficiency?: number;
  };
  isActive: boolean;
}

export interface SchedulingHistory {
  id: string;
  timestamp: string;
  userId: string;
  action: string;
  details: {
    [key: string]: any;
  };
  result: 'success' | 'failure';
}

export const gpuSchedulingService = {
  // Get GPU resource pool status
  async getResourcePoolStatus(): Promise<ResourcePoolStatus> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const pools = mockDataService.getGpuResourcePools();

      // 转换数据结构
      const regions: any = {};
      const gpuTypes: any = {};
      let totalCapacity = 0;
      let totalAvailable = 0;
      let totalUtilization = 0;

      pools.forEach(pool => {
        const regionData: any = {
          totalCapacity: pool.totalGpuCapacity,
          availableCapacity: pool.totalGpuAvailable,
          avgUtilizationRate: pool.avgUtilizationRate,
          gpuTypes: {}
        };

        pool.gpuTypes.forEach(gt => {
          const gpuName = gt.gpuType.name;
          regionData.gpuTypes[gt.gpuType.id] = {
            name: gpuName,
            total: gt.totalUnits,
            available: gt.availableUnits,
            used: gt.totalUnits - gt.availableUnits,
            utilizationRate: gt.utilizationRate
          };

          // 聚合 GPU 类型数据
          if (!gpuTypes[gpuName]) {
            gpuTypes[gpuName] = {
              total: 0,
              available: 0,
              used: 0,
              utilizationRate: 0
            };
          }
          gpuTypes[gpuName].total += gt.totalUnits;
          gpuTypes[gpuName].available += gt.availableUnits;
          gpuTypes[gpuName].used += gt.totalUnits - gt.availableUnits;
        });

        regions[pool.region.code] = regionData;
        totalCapacity += pool.totalGpuCapacity;
        totalAvailable += pool.totalGpuAvailable;
        totalUtilization += pool.avgUtilizationRate;
      });

      // 计算平均利用率
      Object.keys(gpuTypes).forEach(name => {
        const gt = gpuTypes[name];
        gt.utilizationRate = gt.total > 0 ? (gt.used / gt.total) * 100 : 0;
      });

      return {
        totalGPUs: totalCapacity,
        availableGPUs: totalAvailable,
        usedGPUs: totalCapacity - totalAvailable,
        utilizationRate: pools.length > 0 ? totalUtilization / pools.length : 0,
        regions,
        summary: {
          totalCapacity,
          availableCapacity: totalAvailable,
          avgUtilizationRate: pools.length > 0 ? totalUtilization / pools.length : 0
        },
        gpuTypes
      };
    }

    const response = await api.get('/gpu-scheduling/pool-status');
    return response.data.data;
  },

  // Get scheduling strategies
  async getSchedulingStrategies(): Promise<SchedulingStrategy[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const strategies = mockDataService.getSchedulingStrategies();

      return strategies.map((s, index) => ({
        id: s.id,
        name: s.name,
        nameEn: s.nameEn,
        description: s.description,
        descriptionEn: s.descriptionEn,
        parameters: s.weights,
        weights: s.weights,
        isActive: index === 0 // 第一个策略默认激活
      }));
    }

    const response = await api.get('/gpu-scheduling/strategies');
    return response.data.data;
  },

  // Set scheduling strategy
  async setSchedulingStrategy(strategy: string, parameters: any): Promise<any> {
    if (DEMO_MODE) {
      return {
        success: true,
        message: '调度策略设置成功',
        strategy: {
          id: strategy,
          parameters
        }
      };
    }

    const response = await api.post('/gpu-scheduling/strategies', { strategy, parameters });
    return response.data.data;
  },

  // Schedule GPU resource with strategy
  async scheduleGpuResource(strategyId: string, requirements: any): Promise<any> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.scheduleGpuResource(strategyId, requirements);
    }

    const response = await api.post('/gpu-scheduling/schedule', { strategyId, requirements });
    return response.data.data;
  },

  // Schedule GPU instance
  async scheduleGPUInstance(userId: string, gpuId: string, requirements?: any): Promise<any> {
    if (DEMO_MODE) {
      return {
        success: true,
        message: 'GPU实例调度成功',
        instanceId: `instance-${Date.now()}`,
        gpuId,
        userId,
        assignedAt: new Date().toISOString()
      };
    }

    const response = await api.post('/gpu-scheduling/schedule-instance', { userId, gpuId, requirements });
    return response.data.data;
  },

  // Get GPU load information
  async getLoadInfo(): Promise<any> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      mockDataService.updateGpuMetrics();

      const instances = mockDataService.getGpuInstances({ status: 'running' });
      const nodePools = mockDataService.getGpuNodePools();

      return {
        clusters: mockDataService.getK8sClusters().map(cluster => ({
          id: cluster.id,
          name: cluster.name,
          region: cluster.region.displayName,
          status: cluster.status,
          nodeCount: cluster.nodeCount,
          gpuCount: cluster.totalGpuCapacity,
          load: Math.random() * 60 + 20,
          gpus: instances.filter(i => true).slice(0, 5).map(inst => ({
            id: inst.id,
            name: inst.name,
            gpuType: inst.gpuType.name,
            load: inst.metrics.gpuUtilization,
            memoryUsage: inst.metrics.memoryUtilization,
            temperature: inst.metrics.temperature,
            status: inst.status
          }))
        }))
      };
    }

    const response = await api.get('/gpu-scheduling/load-info');
    return response.data.data;
  },

  // Scale up GPU resource pool
  async scaleUp(gpuType: string, count: number): Promise<any> {
    if (DEMO_MODE) {
      return {
        success: true,
        message: 'GPU资源池扩容成功',
        gpuType,
        count,
        newTotal: 15
      };
    }

    const response = await api.post('/gpu-scheduling/scale-up', { gpuType, count });
    return response.data.data;
  },

  // Scale down GPU resource pool
  async scaleDown(gpuType: string, count: number): Promise<any> {
    if (DEMO_MODE) {
      return {
        success: true,
        message: 'GPU资源池缩容成功',
        gpuType,
        count,
        newTotal: 5
      };
    }

    const response = await api.post('/gpu-scheduling/scale-down', { gpuType, count });
    return response.data.data;
  },

  // Get scheduling history
  async getSchedulingHistory(page: number = 1, limit: number = 10): Promise<{
    history: SchedulingHistory[];
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
      totalItems: number;
    };
  }> {
    if (DEMO_MODE) {
      // 生成模拟历史数据
      const history: SchedulingHistory[] = [];
      const actions = ['schedule', 'scale-up', 'scale-down', 'optimize', 'migrate'];
      const results: ('success' | 'failure')[] = ['success', 'success', 'success', 'failure'];

      for (let i = 0; i < 20; i++) {
        const timestamp = new Date(Date.now() - i * 3600000 * Math.random() * 24);
        history.push({
          id: `history-${i}`,
          timestamp: timestamp.toISOString(),
          userId: `user-${Math.floor(Math.random() * 3) + 1}`,
          action: actions[Math.floor(Math.random() * actions.length)],
          details: {
            gpuType: ['NVIDIA A100', 'NVIDIA H100', 'NVIDIA V100', 'NVIDIA T4'][Math.floor(Math.random() * 4)],
            region: ['us-east-1', 'us-west-1', 'eu-west-1', 'ap-southeast-1'][Math.floor(Math.random() * 4)],
            strategy: ['load-balanced', 'cost-optimized', 'performance-optimized'][Math.floor(Math.random() * 3)]
          },
          result: results[Math.floor(Math.random() * results.length)]
        });
      }

      return {
        history: history.slice((page - 1) * limit, page * limit),
        pagination: {
          page,
          limit,
          totalPages: Math.ceil(history.length / limit),
          totalItems: history.length
        }
      };
    }

    const response = await api.get('/gpu-scheduling/history', { params: { page, limit } });
    return response.data.data;
  },

  // Optimize resource allocation
  async optimizeResourceAllocation(): Promise<any> {
    if (DEMO_MODE) {
      return {
        success: true,
        message: '资源优化完成',
        optimizationResults: {
          migratedInstances: Math.floor(Math.random() * 5) + 1,
          freedGPUs: Math.floor(Math.random() * 3) + 1,
          estimatedCostSavings: Math.floor(Math.random() * 100) + 20
        }
      };
    }

    const response = await api.post('/gpu-scheduling/optimize');
    return response.data.data;
  }
};