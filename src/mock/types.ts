/**
 * Mock 数据类型定义
 * 用于 DEMO 模式的数据结构定义
 */

// ==================== GPU 相关类型 ====================

/** GPU 类型 */
export interface MockGpuType {
  id: string;
  name: string;
  manufacturer: 'NVIDIA' | 'AMD';
  memory: number; // GB
  cudaCores: number;
  tensorCores: number;
  memoryBandwidth: number; // GB/s
  tdp: number; // 功耗 W
  pricePerHour: number; // $
  performanceScore: number; // 0-100
  description: string;
  specs: {
    architecture: string;
    computeCapability: string;
    fp32Performance: number; // TFLOPS
    fp16Performance: number; // TFLOPS
    interconnect: 'NVLink' | 'PCIe' | 'None';
  };
}

/** 区域信息 */
export interface MockRegion {
  id: string;
  code: string;
  displayName: string;
  displayNameEn: string;
  country: string;
  timezone: string;
  status: 'active' | 'maintenance' | 'offline';
  datacenters: MockDatacenter[];
}

/** 数据中心 */
export interface MockDatacenter {
  id: string;
  name: string;
  city: string;
  capacity: number; // GPU 总容量
  available: number; // 可用 GPU 数量
}

/** GPU 资源池 */
export interface MockGpuResourcePool {
  region: MockRegion;
  gpuTypes: MockGpuPoolType[];
  totalGpuCapacity: number;
  totalGpuAvailable: number;
  avgUtilizationRate: number;
  lastUpdated: Date;
}

/** GPU 池中单个 GPU 类型 */
export interface MockGpuPoolType {
  gpuType: MockGpuType;
  totalUnits: number;
  availableUnits: number;
  reservedUnits: number;
  utilizationRate: number;
  avgResponseTime: number; // ms
  instances: MockGpuInstance[];
}

/** GPU 实例 */
export interface MockGpuInstance {
  id: string;
  name: string;
  gpuType: MockGpuType;
  region: MockRegion;
  status: 'creating' | 'starting' | 'running' | 'stopping' | 'stopped' | 'terminating' | 'terminated' | 'error';
  gpuCount: number;
  memory: number; // GB
  storage: number; // GB
  cpuCores: number;
  instanceType: 'standard' | 'premium' | 'custom';
  costPerHour: number;
  totalCost: number;
  createdAt: Date;
  startedAt?: Date;
  stoppedAt?: Date;
  sshKey?: string;
  securityGroups: string[];
  tags: Record<string, string>;
  metadata: {
    enableMonitoring: boolean;
    enableBackups: boolean;
    schedulingStrategy?: string;
  };
  metrics: MockGpuInstanceMetrics;
}

/** GPU 实例指标 */
export interface MockGpuInstanceMetrics {
  gpuUtilization: number; // 0-100%
  memoryUtilization: number; // 0-100%
  memoryUsed: number; // GB
  temperature: number; // °C
  powerConsumption: number; // W
  clockSpeed: number; // MHz
  throughput: number; // TFLOPS
}

/** 调度策略 */
export interface MockSchedulingStrategy {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  weights: {
    performance: number;
    load: number;
    cost: number;
    prediction?: number;
    efficiency?: number;
  };
}

/** 调度结果 */
export interface MockSchedulingResult {
  strategy: MockSchedulingStrategy;
  recommendedRegion: MockRegion;
  recommendedGpuType: MockGpuType;
  estimatedCost: number;
  estimatedPerformance: number;
  utilizationRate: number;
  decisionReason: string;
  decisionReasonEn: string;
  alternatives: MockSchedulingAlternative[];
}

/** 调度备选方案 */
export interface MockSchedulingAlternative {
  region: MockRegion;
  gpuType: MockGpuType;
  score: number;
  costPerHour: number;
}

// ==================== K8S 相关类型 ====================

/** K8S 集群 */
export interface MockK8sCluster {
  id: string;
  name: string;
  region: MockRegion;
  status: 'running' | 'creating' | 'updating' | 'deleting' | 'error' | 'maintenance';
  version: string;
  nodeCount: number;
  gpuNodeCount: number;
  totalGpuCapacity: number;
  cpuCapacity: number; // cores
  memoryCapacity: number; // GB
  namespaces: string[];
  networking: {
    podCidr: string;
    serviceCidr: string;
    networkPlugin: 'Calico' | 'Flannel' | 'Cilium';
  };
  features: {
    gpuSupport: boolean;
    autoScaling: boolean;
    monitoring: boolean;
    logCollection: boolean;
  };
}

/** GPU 节点池 */
export interface MockGpuNodePool {
  id: string;
  name: string;
  clusterId: string;
  clusterName: string;
  gpuType: MockGpuType;
  nodeCount: number;
  gpuPerNode: number;
  totalGpuCount: number;
  status: 'healthy' | 'scaling-up' | 'scaling-down' | 'error' | 'updating';
  autoscaling: {
    enabled: boolean;
    minNodes: number;
    maxNodes: number;
    targetUtilization: number;
  };
  nodes: MockGpuNode[];
  createdAt: Date;
}

/** GPU 节点 */
export interface MockGpuNode {
  id: string;
  name: string;
  nodePoolId: string;
  status: 'Ready' | 'NotReady' | 'SchedulingDisabled' | 'Unknown';
  ip: string;
  gpuAllocated: number;
  gpuCapacity: number;
  gpuUtilization: number;
  cpuAllocated: number; // cores
  cpuCapacity: number;
  cpuUtilization: number;
  memoryAllocated: number; // GB
  memoryCapacity: number;
  memoryUtilization: number;
  conditions: MockNodeCondition[];
  pods: number;
  age: number; // seconds
}

/** 节点条件 */
export interface MockNodeCondition {
  type: 'Ready' | 'MemoryPressure' | 'DiskPressure' | 'PIDPressure' | 'NetworkUnavailable';
  status: 'True' | 'False' | 'Unknown';
  message: string;
  lastTransitionTime: Date;
}

/** Pod */
export interface MockPod {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  deploymentName?: string;
  nodeName: string;
  nodeIp: string;
  podIp: string;
  status: 'Running' | 'Pending' | 'Succeeded' | 'Failed' | 'Unknown' | 'CrashLoopBackOff' | 'ImagePullBackOff';
  phase: string;
  message?: string;
  gpuAllocated: number;
  gpuUsage: number;
  cpuUsage: number; // m (millicores)
  memoryUsage: number; // MiB
  containers: MockContainer[];
  age: number; // seconds
  restarts: number;
  labels: Record<string, string>;
  annotations: Record<string, string>;
  events: MockK8sEvent[];
}

/** 容器 */
export interface MockContainer {
  id: string;
  name: string;
  image: string;
  imagePullPolicy: 'Always' | 'IfNotPresent' | 'Never';
  status: 'running' | 'waiting' | 'terminated' | 'unknown';
  ready: boolean;
  restartCount: number;
  startedAt?: Date;
  finishedAt?: Date;
  exitCode?: number;
  ports: MockContainerPort[];
  env: Record<string, string>;
  resources: MockContainerResources;
  volumeMounts: MockVolumeMount[];
}

/** 容器端口 */
export interface MockContainerPort {
  name?: string;
  containerPort: number;
  protocol: 'TCP' | 'UDP' | 'SCTP';
  hostPort?: number;
}

/** 容器资源 */
export interface MockContainerResources {
  requests: {
    cpu: string; // "100m" or "1"
    memory: string; // "128Mi"
    gpu?: number;
  };
  limits: {
    cpu: string;
    memory: string;
    gpu?: number;
  };
}

/** 卷挂载 */
export interface MockVolumeMount {
  name: string;
  mountPath: string;
  subPath?: string;
  readOnly: boolean;
}

/** Deployment */
export interface MockDeployment {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  replicas: number;
  readyReplicas: number;
  availableReplicas: number;
  updatedReplicas: number;
  unavailableReplicas: number;
  strategy: 'RollingUpdate' | 'Recreate';
  rollingUpdate?: {
    maxSurge: number | string;
    maxUnavailable: number | string;
  };
  revisionHistoryLimit: number;
  paused: boolean;
  revision: number;
  containers: MockDeploymentContainer[];
  conditions: MockDeploymentCondition[];
  events: MockK8sEvent[];
  age: number; // seconds
  createdAt: Date;
}

/** Deployment 容器规格 */
export interface MockDeploymentContainer {
  name: string;
  image: string;
  ports: number[];
  env: Record<string, string>;
  resources: MockContainerResources;
  probes?: {
    readiness?: MockProbe;
    liveness?: MockProbe;
    startup?: MockProbe;
  };
}

/** 探针配置 */
export interface MockProbe {
  type: 'httpGet' | 'tcpSocket' | 'exec';
  httpGet?: {
    path: string;
    port: number;
    host?: string;
  };
  tcpSocket?: {
    port: number;
    host?: string;
  };
  exec?: {
    command: string[];
  };
  initialDelaySeconds: number;
  timeoutSeconds: number;
  periodSeconds: number;
  successThreshold: number;
  failureThreshold: number;
}

/** Deployment 条件 */
export interface MockDeploymentCondition {
  type: 'Available' | 'Progressing' | 'ReplicaFailure' | 'ReplicaSetUpdated';
  status: 'True' | 'False' | 'Unknown';
  message: string;
  reason: string;
  lastTransitionTime: Date;
  lastUpdateTime: Date;
}

/** K8S 事件 */
export interface MockK8sEvent {
  id: string;
  type: 'Normal' | 'Warning';
  reason: string;
  message: string;
  count: number;
  firstTimestamp: Date;
  lastTimestamp: Date;
  involvedObject: {
    kind: string;
    name: string;
    namespace: string;
    uid: string;
  };
  source: {
    component: string;
    host?: string;
  };
}

/** Service */
export interface MockService {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  type: 'ClusterIP' | 'NodePort' | 'LoadBalancer' | 'ExternalName';
  clusterIP: string;
  externalIPs: string[];
  loadBalancerIP?: string;
  loadBalancerHostname?: string;
  ports: MockServicePort[];
  selector: Record<string, string>;
  endpoints: MockEndpoint[];
  sessionAffinity: 'None' | 'ClientIP';
  age: number; // seconds
}

/** Service 端口 */
export interface MockServicePort {
  name?: string;
  protocol: 'TCP' | 'UDP' | 'SCTP';
  port: number;
  targetPort: number | string;
  nodePort?: number;
}

/** Endpoint */
export interface MockEndpoint {
  ip: string;
  nodeName?: string;
  ready: boolean;
  ports: {
    name?: string;
    port: number;
    protocol: string;
  }[];
}

/** Persistent Volume */
export interface MockPV {
  id: string;
  name: string;
  clusterId: string;
  capacity: string; // "100Gi"
  accessModes: ('ReadWriteOnce' | 'ReadWriteMany' | 'ReadOnlyMany')[];
  reclaimPolicy: 'Retain' | 'Delete' | 'Recycle';
  status: 'Available' | 'Bound' | 'Released' | 'Failed';
  storageClass: string;
  volumeMode: 'Filesystem' | 'Block';
  claimRef?: {
    namespace: string;
    name: string;
    uid: string;
  };
  source: MockPVSource;
  createdAt: Date;
}

/** PV 源 */
export interface MockPVSource {
  type: 'nfs' | 'hostPath' | 'csi' | 'gcePersistentDisk' | 'awsElasticBlockStore';
  nfs?: {
    server: string;
    path: string;
  };
  hostPath?: {
    path: string;
    type: 'Directory' | 'DirectoryOrCreate' | 'File' | 'FileOrCreate';
  };
  csi?: {
    driver: string;
    volumeHandle: string;
    fsType?: string;
  };
}

/** Persistent Volume Claim */
export interface MockPVC {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  status: 'Bound' | 'Pending' | 'Lost';
  capacity: string;
  accessModes: string[];
  storageClass: string;
  volumeName: string;
  volumeMode: 'Filesystem' | 'Block';
  usagePercent: number;
  mountPods: string[];
  createdAt: Date;
}

/** Storage Class */
export interface MockStorageClass {
  id: string;
  name: string;
  clusterId: string;
  provisioner: string;
  parameters: Record<string, string>;
  reclaimPolicy: 'Retain' | 'Delete' | 'Recycle';
  allowVolumeExpansion: boolean;
  volumeBindingMode: 'Immediate' | 'WaitForFirstConsumer';
  allowedTopologies: Record<string, string[]>;
  isDefault: boolean;
}

/** Ingress */
export interface MockIngress {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  ingressClassName: string;
  rules: MockIngressRule[];
  tls: MockIngressTLS[];
  status: {
    loadBalancer: {
      ingress: MockIngressLoadBalancer[];
    };
  };
  age: number;
}

/** Ingress 规则 */
export interface MockIngressRule {
  host: string;
  paths: MockIngressPath[];
}

/** Ingress 路径 */
export interface MockIngressPath {
  path: string;
  pathType: 'Prefix' | 'Exact' | 'ImplementationSpecific';
  serviceName: string;
  servicePort: number | string;
}

/** Ingress TLS */
export interface MockIngressTLS {
  hosts: string[];
  secretName: string;
}

/** Ingress LoadBalancer */
export interface MockIngressLoadBalancer {
  ip?: string;
  hostname?: string;
  ports?: {
    port: number;
    protocol: string;
  }[];
}

/** Network Policy */
export interface MockNetworkPolicy {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  podSelector: Record<string, string>;
  ingressRules: MockNetworkPolicyRule[];
  egressRules: MockNetworkPolicyRule[];
  policyTypes: ('Ingress' | 'Egress')[];
  createdAt: Date;
}

/** Network Policy 规则 */
export interface MockNetworkPolicyRule {
  from?: MockNetworkPolicyPeer[];
  to?: MockNetworkPolicyPeer[];
  ports?: {
    port: number | string;
    protocol: 'TCP' | 'UDP' | 'SCTP';
  }[];
}

/** Network Policy Peer */
export interface MockNetworkPolicyPeer {
  podSelector?: Record<string, string>;
  namespaceSelector?: Record<string, string>;
  ipBlock?: {
    cidr: string;
    except?: string[];
  };
}

/** RBAC Role */
export interface MockRole {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  type: 'Role' | 'ClusterRole';
  rules: MockRoleRule[];
  createdAt: Date;
}

/** Role 规则 */
export interface MockRoleRule {
  apiGroups: string[];
  resources: string[];
  verbs: ('get' | 'list' | 'watch' | 'create' | 'update' | 'patch' | 'delete')[];
  resourceNames?: string[];
}

/** Service Account */
export interface MockServiceAccount {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  secrets: string[];
  imagePullSecrets: string[];
  automountServiceAccountToken: boolean;
  createdAt: Date;
}

/** Secret */
export interface MockSecret {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  type: 'Opaque' | 'kubernetes.io/dockerconfigjson' | 'kubernetes.io/tls' | 'kubernetes.io/basic-auth';
  dataKeys: string[];
  immutable: boolean;
  createdAt: Date;
}

// ==================== 监控相关类型 ====================

/** GPU 指标 */
export interface MockGpuMetric {
  instanceId: string;
  timestamp: Date;
  gpuUtilization: number;
  memoryUtilization: number;
  memoryUsed: number;
  temperature: number;
  powerConsumption: number;
  clockSpeed: number;
  throughput: number;
}

/** Pod 指标 */
export interface MockPodMetric {
  podId: string;
  podName: string;
  namespace: string;
  timestamp: Date;
  cpuUsage: number;
  memoryUsage: number;
  gpuUsage: number;
  networkIn: number;
  networkOut: number;
  diskRead: number;
  diskWrite: number;
}

/** 告警 */
export interface MockAlert {
  id: string;
  name: string;
  severity: 'critical' | 'warning' | 'info';
  status: 'firing' | 'resolved';
  message: string;
  summary: string;
  source: 'gpu' | 'pod' | 'node' | 'service' | 'system';
  sourceId: string;
  sourceName: string;
  startedAt: Date;
  resolvedAt?: Date;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  labels: Record<string, string>;
  annotations: Record<string, string>;
  runbookUrl?: string;
}

/** 日志条目 */
export interface MockLogEntry {
  id: string;
  podId: string;
  podName: string;
  namespace: string;
  containerName: string;
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'TRACE';
  message: string;
  raw: string;
  metadata?: Record<string, string>;
}

// ==================== 计费相关类型 ====================

/** Invoice */
export interface MockInvoice {
  id: string;
  invoiceNumber: string;
  userId: string;
  period: string;
  items: MockInvoiceItem[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  currency: 'USD' | 'CNY';
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  createdAt: Date;
  dueDate: Date;
  paidAt?: Date;
  paymentMethod?: string;
}

/** Invoice Item */
export interface MockInvoiceItem {
  id: string;
  invoiceId: string;
  description: string;
  serviceType: 'gpu' | 'serverless' | 'model' | 'storage' | 'network';
  resourceId: string;
  resourceName: string;
  quantity: number;
  unit: 'hours' | 'requests' | 'gb' | 'gb-transfer';
  unitPrice: number;
  amount: number;
  startTime: Date;
  endTime: Date;
}

/** Payment */
export interface MockPayment {
  id: string;
  userId: string;
  invoiceId?: string;
  amount: number;
  currency: 'USD' | 'CNY';
  paymentMethod: 'credit_card' | 'alipay' | 'paypal' | 'wechat_pay';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  transactionId: string;
  createdAt: Date;
  completedAt?: Date;
  failureReason?: string;
}

/** Usage Record */
export interface MockUsageRecord {
  id: string;
  userId: string;
  serviceId: string;
  serviceName: string;
  serviceType: 'gpu' | 'serverless' | 'model' | 'storage';
  startTime: Date;
  endTime: Date;
  duration: number; // seconds
  cost: number;
  billed: boolean;
  metadata: Record<string, number | string>;
}

/** Balance Change */
export interface MockBalanceChange {
  id: string;
  userId: string;
  amount: number;
  type: 'recharge' | 'deduction' | 'refund' | 'bonus' | 'adjustment';
  description: string;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: Date;
  relatedPaymentId?: string;
  relatedInvoiceId?: string;
  relatedUsageId?: string;
}

/** Payment Method */
export interface MockPaymentMethod {
  id: string;
  userId: string;
  type: 'credit_card' | 'alipay' | 'paypal' | 'wechat_pay';
  lastFour?: string;
  expiryDate?: string;
  cardholderName?: string;
  isDefault: boolean;
  createdAt: Date;
}

// ==================== 用户相关类型 ====================

/** Mock 用户 */
export interface MockUser {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: 'admin' | 'user' | 'viewer';
  balance: number;
  currency: 'USD' | 'CNY';
  status: 'active' | 'suspended' | 'pending';
  createdAt: Date;
  lastLoginAt?: Date;
  mfaEnabled: boolean;
  ssoEnabled: boolean;
  apiKeys: MockApiKey[];
}

/** API Key */
export interface MockApiKey {
  id: string;
  userId: string;
  name: string;
  key: string;
  prefix: string;
  permissions: string[];
  createdAt: Date;
  expiresAt?: Date;
  lastUsedAt?: Date;
  status: 'active' | 'revoked' | 'expired';
}

// ==================== 配置类型 ====================

/** Mock 配置 */
export interface MockConfig {
  demoMode: boolean;
  updateInterval: {
    gpuMetrics: number; // ms
    podMetrics: number; // ms
    alerts: number; // ms
    logs: number; // ms
  };
  alertProbability: number; // 0-1
  logGenerationRate: number; // entries per second
}