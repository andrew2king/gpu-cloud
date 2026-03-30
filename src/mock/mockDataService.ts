/**
 * Mock 数据服务
 * 统一管理 DEMO 模式的 Mock 数据
 */

import type {
  MockConfig,
  MockGpuType,
  MockRegion,
  MockGpuResourcePool,
  MockGpuInstance,
  MockSchedulingStrategy,
  MockSchedulingResult,
  MockK8sCluster,
  MockGpuNodePool,
  MockPod,
  MockDeployment,
  MockService,
  MockPV,
  MockPVC,
  MockStorageClass,
  MockIngress,
  MockNetworkPolicy,
  MockRole,
  MockServiceAccount,
  MockSecret,
  MockGpuMetric,
  MockPodMetric,
  MockAlert,
  MockLogEntry,
  MockInvoice,
  MockPayment,
  MockUsageRecord,
  MockBalanceChange,
  MockPaymentMethod,
  MockUser,
  MockApiKey,
} from './types';

// 默认配置
const DEFAULT_CONFIG: MockConfig = {
  demoMode: true,
  updateInterval: {
    gpuMetrics: 5000, // 5秒
    podMetrics: 10000, // 10秒
    alerts: 30000, // 30秒
    logs: 2000, // 2秒
  },
  alertProbability: 0.1, // 10% 概率
  logGenerationRate: 2, // 每秒 2 条
};

/**
 * Mock 数据服务类
 */
class MockDataServiceClass {
  private config: MockConfig;
  private initialized: boolean = false;

  // 数据存储
  private gpuTypes: Map<string, MockGpuType> = new Map();
  private regions: Map<string, MockRegion> = new Map();
  private gpuResourcePools: Map<string, MockGpuResourcePool> = new Map();
  private gpuInstances: Map<string, MockGpuInstance> = new Map();
  private schedulingStrategies: Map<string, MockSchedulingStrategy> = new Map();

  private k8sClusters: Map<string, MockK8sCluster> = new Map();
  private gpuNodePools: Map<string, MockGpuNodePool> = new Map();
  private pods: Map<string, MockPod> = new Map();
  private deployments: Map<string, MockDeployment> = new Map();
  private services: Map<string, MockService> = new Map();

  private pvs: Map<string, MockPV> = new Map();
  private pvcs: Map<string, MockPVC> = new Map();
  private storageClasses: Map<string, MockStorageClass> = new Map();
  private ingresses: Map<string, MockIngress> = new Map();
  private networkPolicies: Map<string, MockNetworkPolicy> = new Map();

  private roles: Map<string, MockRole> = new Map();
  private serviceAccounts: Map<string, MockServiceAccount> = new Map();
  private secrets: Map<string, MockSecret> = new Map();

  private gpuMetrics: MockGpuMetric[] = [];
  private podMetrics: MockPodMetric[] = [];
  private alerts: Map<string, MockAlert> = new Map();
  private logs: MockLogEntry[] = [];

  private invoices: Map<string, MockInvoice> = new Map();
  private payments: Map<string, MockPayment> = new Map();
  private usageRecords: Map<string, MockUsageRecord> = new Map();
  private balanceChanges: Map<string, MockBalanceChange> = new Map();
  private paymentMethods: Map<string, MockPaymentMethod> = new Map();

  private users: Map<string, MockUser> = new Map();
  private apiKeys: Map<string, MockApiKey> = new Map();

  constructor(config: Partial<MockConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 初始化 Mock 数据
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    // 检查是否启用 DEMO 模式
    if (!this.config.demoMode) {
      console.log('[MockDataService] DEMO mode disabled, skipping initialization');
      return;
    }

    console.log('[MockDataService] Initializing mock data...');

    // 动态导入数据模块，避免循环依赖
    const { initializeGpuData } = await import('./data/gpuData');
    const { initializeK8sData } = await import('./data/k8sData');
    const { initializeBillingData } = await import('./data/billingData');
    const { initializeUserData } = await import('./data/userData');

    // 初始化各模块数据
    const gpuData = initializeGpuData();
    this.gpuTypes = new Map(gpuData.gpuTypes.map(g => [g.id, g]));
    this.regions = new Map(gpuData.regions.map(r => [r.id, r]));
    this.gpuResourcePools = new Map(gpuData.resourcePools.map(r => [r.region.id, r]));
    this.gpuInstances = new Map(gpuData.instances.map(i => [i.id, i]));
    this.schedulingStrategies = new Map(gpuData.schedulingStrategies.map(s => [s.id, s]));

    const k8sData = initializeK8sData();
    this.k8sClusters = new Map(k8sData.clusters.map(c => [c.id, c]));
    this.gpuNodePools = new Map(k8sData.nodePools.map(n => [n.id, n]));
    this.pods = new Map(k8sData.pods.map(p => [p.id, p]));
    this.deployments = new Map(k8sData.deployments.map(d => [d.id, d]));
    this.services = new Map(k8sData.services.map(s => [s.id, s]));
    this.pvs = new Map(k8sData.pvs.map(p => [p.id, p]));
    this.pvcs = new Map(k8sData.pvcs.map(p => [p.id, p]));
    this.storageClasses = new Map(k8sData.storageClasses.map(s => [s.id, s]));
    this.ingresses = new Map(k8sData.ingresses.map(i => [i.id, i]));
    this.networkPolicies = new Map(k8sData.networkPolicies.map(n => [n.id, n]));
    this.roles = new Map(k8sData.roles.map(r => [r.id, r]));
    this.serviceAccounts = new Map(k8sData.serviceAccounts.map(s => [s.id, s]));
    this.secrets = new Map(k8sData.secrets.map(s => [s.id, s]));

    const billingData = initializeBillingData();
    this.invoices = new Map(billingData.invoices.map(i => [i.id, i]));
    this.payments = new Map(billingData.payments.map(p => [p.id, p]));
    this.usageRecords = new Map(billingData.usageRecords.map(u => [u.id, u]));
    this.balanceChanges = new Map(billingData.balanceChanges.map(b => [b.id, b]));
    this.paymentMethods = new Map(billingData.paymentMethods.map(p => [p.id, p]));

    const userData = initializeUserData();
    this.users = new Map(userData.users.map(u => [u.id, u]));
    this.apiKeys = new Map(userData.apiKeys.map(a => [a.id, a]));

    this.initialized = true;
    console.log('[MockDataService] Initialization complete');
  }

  /**
   * 检查是否为 DEMO 模式
   */
  isDemoMode(): boolean {
    return this.config.demoMode;
  }

  /**
   * 设置 DEMO 模式
   */
  setDemoMode(enabled: boolean): void {
    this.config.demoMode = enabled;
    if (enabled && !this.initialized) {
      this.initialize();
    }
  }

  // ==================== GPU 相关方法 ====================

  getGpuTypes(): MockGpuType[] {
    return Array.from(this.gpuTypes.values());
  }

  getGpuType(id: string): MockGpuType | undefined {
    return this.gpuTypes.get(id);
  }

  getRegions(): MockRegion[] {
    return Array.from(this.regions.values());
  }

  getRegion(id: string): MockRegion | undefined {
    return this.regions.get(id);
  }

  getGpuResourcePools(): MockGpuResourcePool[] {
    return Array.from(this.gpuResourcePools.values());
  }

  getGpuResourcePool(regionId: string): MockGpuResourcePool | undefined {
    return this.gpuResourcePools.get(regionId);
  }

  getGpuInstances(filter?: {
    status?: string;
    region?: string;
    gpuType?: string;
  }): MockGpuInstance[] {
    let instances = Array.from(this.gpuInstances.values());

    if (filter?.status) {
      instances = instances.filter(i => i.status === filter.status);
    }
    if (filter?.region) {
      instances = instances.filter(i => i.region.id === filter.region);
    }
    if (filter?.gpuType) {
      instances = instances.filter(i => i.gpuType.id === filter.gpuType);
    }

    return instances;
  }

  getGpuInstance(id: string): MockGpuInstance | undefined {
    return this.gpuInstances.get(id);
  }

  createGpuInstance(data: Partial<MockGpuInstance>): MockGpuInstance {
    const id = `gpu-inst-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const instance: MockGpuInstance = {
      id,
      name: data.name || `GPU实例-${id.slice(-8)}`,
      gpuType: data.gpuType!,
      region: data.region!,
      status: 'creating',
      gpuCount: data.gpuCount || 1,
      memory: data.memory || 16,
      storage: data.storage || 100,
      cpuCores: data.cpuCores || 4,
      instanceType: data.instanceType || 'standard',
      costPerHour: data.costPerHour || 1.0,
      totalCost: 0,
      createdAt: new Date(),
      securityGroups: data.securityGroups || [],
      tags: data.tags || {},
      metadata: {
        enableMonitoring: data.metadata?.enableMonitoring ?? true,
        enableBackups: data.metadata?.enableBackups ?? false,
      },
      metrics: {
        gpuUtilization: 0,
        memoryUtilization: 0,
        memoryUsed: 0,
        temperature: 35,
        powerConsumption: 0,
        clockSpeed: 0,
        throughput: 0,
      },
    };

    this.gpuInstances.set(id, instance);

    // 模拟创建过程
    setTimeout(() => {
      instance.status = 'running';
      instance.startedAt = new Date();
      this.gpuInstances.set(id, { ...instance });
    }, 3000);

    return instance;
  }

  updateGpuInstance(id: string, data: Partial<MockGpuInstance>): MockGpuInstance | undefined {
    const instance = this.gpuInstances.get(id);
    if (!instance) return undefined;

    const updated = { ...instance, ...data };
    this.gpuInstances.set(id, updated);
    return updated;
  }

  deleteGpuInstance(id: string): boolean {
    const instance = this.gpuInstances.get(id);
    if (!instance) return false;

    instance.status = 'terminating';
    this.gpuInstances.set(id, instance);

    setTimeout(() => {
      instance.status = 'terminated';
      this.gpuInstances.set(id, instance);
    }, 2000);

    return true;
  }

  getSchedulingStrategies(): MockSchedulingStrategy[] {
    return Array.from(this.schedulingStrategies.values());
  }

  scheduleGpuResource(
    strategyId: string,
    requirements: {
      gpuCount?: number;
      memory?: number;
      region?: string;
      gpuType?: string;
      maxCostPerHour?: number;
    }
  ): MockSchedulingResult | null {
    const strategy = this.schedulingStrategies.get(strategyId);
    if (!strategy) return null;

    // 简化的调度逻辑
    const pools = this.getGpuResourcePools();
    const targetRegion = requirements.region
      ? pools.find(p => p.region.id === requirements.region)
      : pools.sort((a, b) => a.avgUtilizationRate - b.avgUtilizationRate)[0];

    if (!targetRegion) return null;

    const gpuTypes = targetRegion.gpuTypes
      .filter(g => g.availableUnits >= (requirements.gpuCount || 1))
      .filter(g => !requirements.maxCostPerHour || g.gpuType.pricePerHour <= requirements.maxCostPerHour);

    if (gpuTypes.length === 0) return null;

    const selectedGpu = gpuTypes[0];

    return {
      strategy,
      recommendedRegion: targetRegion.region,
      recommendedGpuType: selectedGpu.gpuType,
      estimatedCost: selectedGpu.gpuType.pricePerHour * (requirements.gpuCount || 1),
      estimatedPerformance: selectedGpu.gpuType.performanceScore,
      utilizationRate: selectedGpu.utilizationRate,
      decisionReason: `根据${strategy.name}策略，选择${targetRegion.region.displayName}区域的${selectedGpu.gpuType.name}GPU`,
      decisionReasonEn: `Based on ${strategy.nameEn} strategy, selected ${selectedGpu.gpuType.name} in ${targetRegion.region.displayNameEn}`,
      alternatives: [],
    };
  }

  // ==================== K8S 相关方法 ====================

  getK8sClusters(): MockK8sCluster[] {
    return Array.from(this.k8sClusters.values());
  }

  getK8sCluster(id: string): MockK8sCluster | undefined {
    return this.k8sClusters.get(id);
  }

  getGpuNodePools(clusterId?: string): MockGpuNodePool[] {
    const pools = Array.from(this.gpuNodePools.values());
    return clusterId ? pools.filter(p => p.clusterId === clusterId) : pools;
  }

  getGpuNodePool(id: string): MockGpuNodePool | undefined {
    return this.gpuNodePools.get(id);
  }

  getPods(filter?: { namespace?: string; clusterId?: string; status?: string }): MockPod[] {
    let pods = Array.from(this.pods.values());
    if (filter?.namespace) pods = pods.filter(p => p.namespace === filter.namespace);
    if (filter?.clusterId) pods = pods.filter(p => p.clusterId === filter.clusterId);
    if (filter?.status) pods = pods.filter(p => p.status === filter.status);
    return pods;
  }

  getPod(id: string): MockPod | undefined {
    return this.pods.get(id);
  }

  getDeployments(filter?: { namespace?: string; clusterId?: string }): MockDeployment[] {
    let deployments = Array.from(this.deployments.values());
    if (filter?.namespace) deployments = deployments.filter(d => d.namespace === filter.namespace);
    if (filter?.clusterId) deployments = deployments.filter(d => d.clusterId === filter.clusterId);
    return deployments;
  }

  getDeployment(id: string): MockDeployment | undefined {
    return this.deployments.get(id);
  }

  getServices(filter?: { namespace?: string; clusterId?: string }): MockService[] {
    let services = Array.from(this.services.values());
    if (filter?.namespace) services = services.filter(s => s.namespace === filter.namespace);
    if (filter?.clusterId) services = services.filter(s => s.clusterId === filter.clusterId);
    return services;
  }

  getService(id: string): MockService | undefined {
    return this.services.get(id);
  }

  getPVs(clusterId?: string): MockPV[] {
    const pvs = Array.from(this.pvs.values());
    return clusterId ? pvs.filter(p => p.clusterId === clusterId) : pvs;
  }

  getPVCs(filter?: { namespace?: string; clusterId?: string }): MockPVC[] {
    let pvcs = Array.from(this.pvcs.values());
    if (filter?.namespace) pvcs = pvcs.filter(p => p.namespace === filter.namespace);
    if (filter?.clusterId) pvcs = pvcs.filter(p => p.clusterId === filter.clusterId);
    return pvcs;
  }

  getStorageClasses(clusterId?: string): MockStorageClass[] {
    const classes = Array.from(this.storageClasses.values());
    return clusterId ? classes.filter(s => s.clusterId === clusterId) : classes;
  }

  getIngresses(filter?: { namespace?: string; clusterId?: string }): MockIngress[] {
    let ingresses = Array.from(this.ingresses.values());
    if (filter?.namespace) ingresses = ingresses.filter(i => i.namespace === filter.namespace);
    if (filter?.clusterId) ingresses = ingresses.filter(i => i.clusterId === filter.clusterId);
    return ingresses;
  }

  getNetworkPolicies(filter?: { namespace?: string; clusterId?: string }): MockNetworkPolicy[] {
    let policies = Array.from(this.networkPolicies.values());
    if (filter?.namespace) policies = policies.filter(n => n.namespace === filter.namespace);
    if (filter?.clusterId) policies = policies.filter(n => n.clusterId === filter.clusterId);
    return policies;
  }

  getRoles(filter?: { namespace?: string; clusterId?: string }): MockRole[] {
    let roles = Array.from(this.roles.values());
    if (filter?.namespace) roles = roles.filter(r => r.namespace === filter.namespace);
    if (filter?.clusterId) roles = roles.filter(r => r.clusterId === filter.clusterId);
    return roles;
  }

  getServiceAccounts(filter?: { namespace?: string; clusterId?: string }): MockServiceAccount[] {
    let accounts = Array.from(this.serviceAccounts.values());
    if (filter?.namespace) accounts = accounts.filter(s => s.namespace === filter.namespace);
    if (filter?.clusterId) accounts = accounts.filter(s => s.clusterId === filter.clusterId);
    return accounts;
  }

  getSecrets(filter?: { namespace?: string; clusterId?: string }): MockSecret[] {
    let secrets = Array.from(this.secrets.values());
    if (filter?.namespace) secrets = secrets.filter(s => s.namespace === filter.namespace);
    if (filter?.clusterId) secrets = secrets.filter(s => s.clusterId === filter.clusterId);
    return secrets;
  }

  // ==================== 监控相关方法 ====================

  getGpuMetrics(instanceId?: string, limit: number = 100): MockGpuMetric[] {
    let metrics = [...this.gpuMetrics];
    if (instanceId) metrics = metrics.filter(m => m.instanceId === instanceId);
    return metrics.slice(-limit);
  }

  getPodMetrics(podId?: string, limit: number = 100): MockPodMetric[] {
    let metrics = [...this.podMetrics];
    if (podId) metrics = metrics.filter(m => m.podId === podId);
    return metrics.slice(-limit);
  }

  getAlerts(filter?: { status?: string; severity?: string }): MockAlert[] {
    let alerts = Array.from(this.alerts.values());
    if (filter?.status) alerts = alerts.filter(a => a.status === filter.status);
    if (filter?.severity) alerts = alerts.filter(a => a.severity === filter.severity);
    return alerts.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  }

  getAlert(id: string): MockAlert | undefined {
    return this.alerts.get(id);
  }

  acknowledgeAlert(id: string, userId: string): MockAlert | undefined {
    const alert = this.alerts.get(id);
    if (!alert) return undefined;
    const updated = {
      ...alert,
      acknowledgedBy: userId,
      acknowledgedAt: new Date(),
    };
    this.alerts.set(id, updated);
    return updated;
  }

  getLogs(filter?: { podId?: string; namespace?: string; level?: string }, limit: number = 100): MockLogEntry[] {
    let logs = [...this.logs];
    if (filter?.podId) logs = logs.filter(l => l.podId === filter.podId);
    if (filter?.namespace) logs = logs.filter(l => l.namespace === filter.namespace);
    if (filter?.level) logs = logs.filter(l => l.level === filter.level);
    return logs.slice(-limit);
  }

  // ==================== 计费相关方法 ====================

  getInvoices(filter?: { status?: string; userId?: string }): MockInvoice[] {
    let invoices = Array.from(this.invoices.values());
    if (filter?.status) invoices = invoices.filter(i => i.status === filter.status);
    if (filter?.userId) invoices = invoices.filter(i => i.userId === filter.userId);
    return invoices.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getInvoice(id: string): MockInvoice | undefined {
    return this.invoices.get(id);
  }

  getPayments(filter?: { status?: string; userId?: string }): MockPayment[] {
    let payments = Array.from(this.payments.values());
    if (filter?.status) payments = payments.filter(p => p.status === filter.status);
    if (filter?.userId) payments = payments.filter(p => p.userId === filter.userId);
    return payments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getPayment(id: string): MockPayment | undefined {
    return this.payments.get(id);
  }

  getUsageRecords(filter?: { serviceType?: string; userId?: string }): MockUsageRecord[] {
    let records = Array.from(this.usageRecords.values());
    if (filter?.serviceType) records = records.filter(r => r.serviceType === filter.serviceType);
    if (filter?.userId) records = records.filter(r => r.userId === filter.userId);
    return records.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
  }

  getBalanceChanges(userId?: string): MockBalanceChange[] {
    let changes = Array.from(this.balanceChanges.values());
    if (userId) changes = changes.filter(c => c.userId === userId);
    return changes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getPaymentMethods(userId?: string): MockPaymentMethod[] {
    let methods = Array.from(this.paymentMethods.values());
    if (userId) methods = methods.filter(m => m.userId === userId);
    return methods;
  }

  // ==================== 用户相关方法 ====================

  getUsers(): MockUser[] {
    return Array.from(this.users.values());
  }

  getUser(id: string): MockUser | undefined {
    return this.users.get(id);
  }

  getUserByEmail(email: string): MockUser | undefined {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  getApiKeys(userId?: string): MockApiKey[] {
    let keys = Array.from(this.apiKeys.values());
    if (userId) keys = keys.filter(k => k.userId === userId);
    return keys;
  }

  // ==================== 数据更新方法 ====================

  /**
   * 更新 GPU 指标（模拟实时数据）
   */
  updateGpuMetrics(): void {
    this.gpuInstances.forEach(instance => {
      if (instance.status === 'running') {
        const metric: MockGpuMetric = {
          instanceId: instance.id,
          timestamp: new Date(),
          gpuUtilization: 30 + Math.random() * 60,
          memoryUtilization: 20 + Math.random() * 50,
          memoryUsed: instance.memory * (0.2 + Math.random() * 0.5),
          temperature: 40 + Math.random() * 30,
          powerConsumption: instance.gpuType.tdp * (0.3 + Math.random() * 0.5),
          clockSpeed: 1000 + Math.random() * 1000,
          throughput: 10 + Math.random() * 40,
        };
        this.gpuMetrics.push(metric);
        instance.metrics = {
          gpuUtilization: metric.gpuUtilization,
          memoryUtilization: metric.memoryUtilization,
          memoryUsed: metric.memoryUsed,
          temperature: metric.temperature,
          powerConsumption: metric.powerConsumption,
          clockSpeed: metric.clockSpeed,
          throughput: metric.throughput,
        };
        this.gpuInstances.set(instance.id, instance);
      }
    });

    // 只保留最近 1000 条记录
    if (this.gpuMetrics.length > 1000) {
      this.gpuMetrics = this.gpuMetrics.slice(-1000);
    }
  }

  /**
   * 更新 Pod 指标（模拟实时数据）
   */
  updatePodMetrics(): void {
    this.pods.forEach(pod => {
      if (pod.status === 'Running') {
        const metric: MockPodMetric = {
          podId: pod.id,
          podName: pod.name,
          namespace: pod.namespace,
          timestamp: new Date(),
          cpuUsage: 100 + Math.random() * 500,
          memoryUsage: 128 + Math.random() * 512,
          gpuUsage: Math.random() * 100,
          networkIn: Math.random() * 1000,
          networkOut: Math.random() * 500,
          diskRead: Math.random() * 100,
          diskWrite: Math.random() * 50,
        };
        this.podMetrics.push(metric);
      }
    });

    if (this.podMetrics.length > 1000) {
      this.podMetrics = this.podMetrics.slice(-1000);
    }
  }

  /**
   * 生成随机告警
   */
  generateRandomAlert(): MockAlert | null {
    if (Math.random() > this.config.alertProbability) return null;

    const runningInstances = Array.from(this.gpuInstances.values()).filter(i => i.status === 'running');
    if (runningInstances.length === 0) return null;

    const instance = runningInstances[Math.floor(Math.random() * runningInstances.length)];
    const severities: ('critical' | 'warning' | 'info')[] = ['critical', 'warning', 'info'];
    const severity = severities[Math.floor(Math.random() * severities.length)];

    const alert: MockAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: severity === 'critical' ? 'GPU温度过高' : severity === 'warning' ? 'GPU利用率过高' : 'GPU利用率变化',
      severity,
      status: 'firing',
      message: `${instance.name} GPU温度达到 ${instance.metrics.temperature.toFixed(1)}°C`,
      summary: `实例 ${instance.name} 触发告警`,
      source: 'gpu',
      sourceId: instance.id,
      sourceName: instance.name,
      startedAt: new Date(),
      labels: { instance: instance.name, region: instance.region.code },
      annotations: {},
    };

    this.alerts.set(alert.id, alert);
    return alert;
  }

  /**
   * 生成日志
   */
  generateLogs(): MockLogEntry[] {
    const runningPods = Array.from(this.pods.values()).filter(p => p.status === 'Running');
    if (runningPods.length === 0) return [];

    const logs: MockLogEntry[] = [];
    const levels: ('INFO' | 'WARN' | 'ERROR' | 'DEBUG')[] = ['INFO', 'INFO', 'INFO', 'WARN', 'ERROR', 'DEBUG'];
    const messages = [
      'Request processed successfully',
      'Connection established',
      'Processing batch job',
      'Memory usage normal',
      'Cache hit ratio: 85%',
      'Worker started',
      'Task completed',
      'Warning: High memory usage detected',
      'Error: Connection timeout',
    ];

    for (let i = 0; i < this.config.logGenerationRate; i++) {
      const pod = runningPods[Math.floor(Math.random() * runningPods.length)];
      const level = levels[Math.floor(Math.random() * levels.length)];
      const message = messages[Math.floor(Math.random() * messages.length)];

      const log: MockLogEntry = {
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        podId: pod.id,
        podName: pod.name,
        namespace: pod.namespace,
        containerName: pod.containers[0]?.name || 'main',
        timestamp: new Date(),
        level,
        message,
        raw: `${new Date().toISOString()} [${level}] ${message}`,
      };

      logs.push(log);
      this.logs.push(log);
    }

    // 只保留最近 1000 条日志
    if (this.logs.length > 1000) {
      this.logs = this.logs.slice(-1000);
    }

    return logs;
  }

  /**
   * 获取配置
   */
  getConfig(): MockConfig {
    return { ...this.config };
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<MockConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

// 导出单例
export const mockDataService = new MockDataServiceClass();

// 导出类型
export type { MockConfig };