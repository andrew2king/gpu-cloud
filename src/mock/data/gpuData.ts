/**
 * GPU Mock 数据
 */

import type {
  MockGpuType,
  MockRegion,
  MockGpuResourcePool,
  MockGpuPoolType,
  MockGpuInstance,
  MockSchedulingStrategy,
  MockDatacenter,
} from '../types';

// ==================== GPU 类型定义 ====================

export const GPU_TYPES: MockGpuType[] = [
  {
    id: 'nvidia-t4',
    name: 'NVIDIA T4',
    manufacturer: 'NVIDIA',
    memory: 16,
    cudaCores: 2560,
    tensorCores: 320,
    memoryBandwidth: 320,
    tdp: 70,
    pricePerHour: 0.50,
    performanceScore: 35,
    description: '入门级GPU，适合轻量级AI推理和图像处理',
    specs: {
      architecture: 'Turing',
      computeCapability: '7.5',
      fp32Performance: 8.1,
      fp16Performance: 65,
      interconnect: 'PCIe',
    },
  },
  {
    id: 'nvidia-v100',
    name: 'NVIDIA V100',
    manufacturer: 'NVIDIA',
    memory: 32,
    cudaCores: 5120,
    tensorCores: 640,
    memoryBandwidth: 900,
    tdp: 300,
    pricePerHour: 2.50,
    performanceScore: 65,
    description: '专业级GPU，适合深度学习训练和科学计算',
    specs: {
      architecture: 'Volta',
      computeCapability: '7.0',
      fp32Performance: 15.7,
      fp16Performance: 125,
      interconnect: 'NVLink',
    },
  },
  {
    id: 'nvidia-a10',
    name: 'NVIDIA A10',
    manufacturer: 'NVIDIA',
    memory: 24,
    cudaCores: 6912,
    tensorCores: 432,
    memoryBandwidth: 600,
    tdp: 150,
    pricePerHour: 1.80,
    performanceScore: 55,
    description: '中高端GPU，适合AI推理和渲染工作负载',
    specs: {
      architecture: 'Ampere',
      computeCapability: '8.6',
      fp32Performance: 31.2,
      fp16Performance: 62.5,
      interconnect: 'PCIe',
    },
  },
  {
    id: 'nvidia-a100',
    name: 'NVIDIA A100',
    manufacturer: 'NVIDIA',
    memory: 80,
    cudaCores: 6912,
    tensorCores: 432,
    memoryBandwidth: 2039,
    tdp: 400,
    pricePerHour: 3.50,
    performanceScore: 85,
    description: '旗舰级GPU，适合大规模AI训练和高性能计算',
    specs: {
      architecture: 'Ampere',
      computeCapability: '8.0',
      fp32Performance: 19.5,
      fp16Performance: 312,
      interconnect: 'NVLink',
    },
  },
  {
    id: 'nvidia-h100',
    name: 'NVIDIA H100',
    manufacturer: 'NVIDIA',
    memory: 80,
    cudaCores: 16896,
    tensorCores: 528,
    memoryBandwidth: 3352,
    tdp: 700,
    pricePerHour: 4.80,
    performanceScore: 100,
    description: '顶级GPU，适合大语言模型训练和生成式AI',
    specs: {
      architecture: 'Hopper',
      computeCapability: '9.0',
      fp32Performance: 67,
      fp16Performance: 1979,
      interconnect: 'NVLink',
    },
  },
];

// ==================== 区域定义 ====================

export const REGIONS: MockRegion[] = [
  {
    id: 'region-us-east-1',
    code: 'us-east-1',
    displayName: '美东（弗吉尼亚）',
    displayNameEn: 'US East (Virginia)',
    country: 'United States',
    timezone: 'America/New_York',
    status: 'active',
    datacenters: [
      { id: 'dc-use1-1', name: 'IAD-DC1', city: 'Ashburn', capacity: 500, available: 120 },
      { id: 'dc-use1-2', name: 'IAD-DC2', city: 'Sterling', capacity: 300, available: 85 },
    ],
  },
  {
    id: 'region-us-west-1',
    code: 'us-west-1',
    displayName: '美西（加利福尼亚）',
    displayNameEn: 'US West (California)',
    country: 'United States',
    timezone: 'America/Los_Angeles',
    status: 'active',
    datacenters: [
      { id: 'dc-usw1-1', name: 'SJC-DC1', city: 'San Jose', capacity: 400, available: 95 },
      { id: 'dc-usw1-2', name: 'LAX-DC1', city: 'Los Angeles', capacity: 200, available: 60 },
    ],
  },
  {
    id: 'region-eu-west-1',
    code: 'eu-west-1',
    displayName: '欧洲（法兰克福）',
    displayNameEn: 'Europe (Frankfurt)',
    country: 'Germany',
    timezone: 'Europe/Berlin',
    status: 'active',
    datacenters: [
      { id: 'dc-euw1-1', name: 'FRA-DC1', city: 'Frankfurt', capacity: 350, available: 110 },
    ],
  },
  {
    id: 'region-ap-southeast-1',
    code: 'ap-southeast-1',
    displayName: '亚太（新加坡）',
    displayNameEn: 'Asia Pacific (Singapore)',
    country: 'Singapore',
    timezone: 'Asia/Singapore',
    status: 'active',
    datacenters: [
      { id: 'dc-apse1-1', name: 'SIN-DC1', city: 'Singapore', capacity: 300, available: 75 },
    ],
  },
];

// ==================== 调度策略定义 ====================

export const SCHEDULING_STRATEGIES: MockSchedulingStrategy[] = [
  {
    id: 'load-balanced',
    name: '负载均衡',
    nameEn: 'Load Balanced',
    description: '基于性能和负载均衡的调度策略，优先选择性能高且负载低的GPU资源',
    descriptionEn: 'Schedule based on performance and load balance, prioritize high-performance and low-load GPU resources',
    weights: { performance: 0.6, load: 0.4, cost: 0 },
  },
  {
    id: 'cost-optimized',
    name: '成本优化',
    nameEn: 'Cost Optimized',
    description: '基于成本优化的调度策略，优先选择成本低的GPU资源',
    descriptionEn: 'Schedule based on cost optimization, prioritize low-cost GPU resources',
    weights: { performance: 0.3, load: 0, cost: 0.7 },
  },
  {
    id: 'performance-optimized',
    name: '性能优化',
    nameEn: 'Performance Optimized',
    description: '基于性能优化的调度策略，优先选择性能高的GPU资源',
    descriptionEn: 'Schedule based on performance optimization, prioritize high-performance GPU resources',
    weights: { performance: 0.8, load: 0.2, cost: 0 },
  },
  {
    id: 'priority-based',
    name: '优先级调度',
    nameEn: 'Priority Based',
    description: '基于用户优先级的调度策略，根据用户优先级动态调整资源分配',
    descriptionEn: 'Schedule based on user priority, dynamically adjust resource allocation based on priority',
    weights: { performance: 0.5, load: 0.3, cost: 0.2 },
  },
  {
    id: 'ai-optimized',
    name: 'AI优化调度',
    nameEn: 'AI Optimized',
    description: '基于AI预测的智能调度策略，结合历史数据和预测结果优化资源分配',
    descriptionEn: 'Intelligent scheduling based on AI prediction, optimize resource allocation with historical data and predictions',
    weights: { performance: 0.4, load: 0.3, cost: 0.2, prediction: 0.1 },
  },
  {
    id: 'energy-efficient',
    name: '能效优化',
    nameEn: 'Energy Efficient',
    description: '基于能效优化的调度策略，优先选择能效比高的GPU资源',
    descriptionEn: 'Schedule based on energy efficiency, prioritize GPU resources with high energy efficiency',
    weights: { performance: 0.4, load: 0.2, cost: 0.3, efficiency: 0.1 },
  },
];

// ==================== GPU 资源池生成 ====================

function generateGpuPoolTypes(region: MockRegion): MockGpuPoolType[] {
  return GPU_TYPES.map((gpuType, index) => {
    const totalUnits = Math.floor(20 + Math.random() * 80);
    const utilizationBase = [45, 62, 38, 71, 55][index] || 50;
    const utilization = utilizationBase + (Math.random() * 20 - 10);
    const availableUnits = Math.floor(totalUnits * (1 - utilization / 100));

    return {
      gpuType,
      totalUnits,
      availableUnits,
      reservedUnits: Math.floor(Math.random() * 5),
      utilizationRate: Math.round(utilization * 10) / 10,
      avgResponseTime: 5 + Math.floor(Math.random() * 20),
      instances: [],
    };
  });
}

export function generateResourcePools(): MockGpuResourcePool[] {
  return REGIONS.map(region => {
    const gpuTypes = generateGpuPoolTypes(region);
    const totalCapacity = gpuTypes.reduce((sum, g) => sum + g.totalUnits, 0);
    const totalAvailable = gpuTypes.reduce((sum, g) => sum + g.availableUnits, 0);
    const avgUtilization = gpuTypes.reduce((sum, g) => sum + g.utilizationRate, 0) / gpuTypes.length;

    return {
      region,
      gpuTypes,
      totalGpuCapacity: totalCapacity,
      totalGpuAvailable: totalAvailable,
      avgUtilizationRate: Math.round(avgUtilization * 10) / 10,
      lastUpdated: new Date(),
    };
  });
}

// ==================== GPU 实例生成 ====================

function generateInstanceId(): string {
  return `gpu-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
}

const INSTANCE_NAMES = [
  'ML-Training-Job',
  'Inference-Service',
  'Data-Processing',
  'Model-FineTuning',
  'Batch-Inference',
  'Research-Project',
  'Dev-Environment',
  'Staging-Instance',
];

const STATUSES: MockGpuInstance['status'][] = ['running', 'running', 'running', 'running', 'stopped', 'creating', 'stopped'];

export function generateGpuInstances(pools: MockGpuResourcePool[]): MockGpuInstance[] {
  const instances: MockGpuInstance[] = [];

  pools.forEach(pool => {
    pool.gpuTypes.forEach(poolType => {
      // 生成 0-5 个实例
      const instanceCount = Math.floor(Math.random() * 6);
      for (let i = 0; i < instanceCount; i++) {
        const gpuType = poolType.gpuType;
        const gpuCount = Math.random() > 0.7 ? Math.floor(Math.random() * 4) + 2 : 1;
        const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
        const createdAt = new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000));
        const memory = gpuType.memory * gpuCount;
        const storage = 100 + Math.floor(Math.random() * 900);
        const costPerHour = gpuType.pricePerHour * gpuCount;

        const instance: MockGpuInstance = {
          id: generateInstanceId(),
          name: `${INSTANCE_NAMES[Math.floor(Math.random() * INSTANCE_NAMES.length)]}-${i + 1}`,
          gpuType,
          region: pool.region,
          status,
          gpuCount,
          memory,
          storage,
          cpuCores: gpuCount * 8,
          instanceType: ['standard', 'premium', 'high-memory'][Math.floor(Math.random() * 3)] as MockGpuInstance['instanceType'],
          costPerHour,
          totalCost: status === 'running' ? costPerHour * Math.random() * 100 : 0,
          createdAt,
          startedAt: status === 'running' ? createdAt : undefined,
          securityGroups: ['default', 'gpu-allow-all'].slice(0, Math.floor(Math.random() * 2) + 1),
          tags: {
            project: ['ml', 'research', 'production', 'dev'][Math.floor(Math.random() * 4)],
            env: ['prod', 'dev', 'staging'][Math.floor(Math.random() * 3)],
          },
          metadata: {
            enableMonitoring: Math.random() > 0.3,
            enableBackups: Math.random() > 0.5,
            schedulingStrategy: SCHEDULING_STRATEGIES[Math.floor(Math.random() * SCHEDULING_STRATEGIES.length)].id,
          },
          metrics: {
            gpuUtilization: status === 'running' ? 20 + Math.random() * 70 : 0,
            memoryUtilization: status === 'running' ? 15 + Math.random() * 60 : 0,
            memoryUsed: status === 'running' ? memory * (0.2 + Math.random() * 0.5) : 0,
            temperature: status === 'running' ? 45 + Math.random() * 25 : 35,
            powerConsumption: status === 'running' ? gpuType.tdp * gpuCount * (0.3 + Math.random() * 0.5) : 0,
            clockSpeed: status === 'running' ? 1000 + Math.random() * 1000 : 0,
            throughput: status === 'running' ? gpuType.specs.fp32Performance * (0.3 + Math.random() * 0.5) : 0,
          },
        };

        instances.push(instance);
      }
    });
  });

  return instances;
}

// ==================== 初始化函数 ====================

export function initializeGpuData() {
  const resourcePools = generateResourcePools();
  const instances = generateGpuInstances(resourcePools);

  return {
    gpuTypes: GPU_TYPES,
    regions: REGIONS,
    schedulingStrategies: SCHEDULING_STRATEGIES,
    resourcePools,
    instances,
  };
}