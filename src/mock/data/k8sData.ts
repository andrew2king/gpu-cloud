/**
 * K8S Mock 数据
 */

import type {
  MockK8sCluster,
  MockGpuNodePool,
  MockGpuNode,
  MockPod,
  MockContainer,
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
  MockK8sEvent,
  MockNodeCondition,
} from '../types';

// ==================== 集群定义 ====================

export const CLUSTERS: MockK8sCluster[] = [
  {
    id: 'cluster-01',
    name: 'gpu-cluster-01',
    region: {
      id: 'region-us-east-1',
      code: 'us-east-1',
      displayName: '美东（弗吉尼亚）',
      displayNameEn: 'US East (Virginia)',
      country: 'United States',
      timezone: 'America/New_York',
      status: 'active',
      datacenters: [],
    },
    status: 'running',
    version: 'v1.28.4',
    nodeCount: 12,
    gpuNodeCount: 8,
    totalGpuCapacity: 32,
    cpuCapacity: 192,
    memoryCapacity: 768,
    namespaces: ['default', 'gpu-workloads', 'monitoring', 'kube-system', 'model-serving'],
    networking: {
      podCidr: '10.244.0.0/16',
      serviceCidr: '10.96.0.0/12',
      networkPlugin: 'Calico',
    },
    features: {
      gpuSupport: true,
      autoScaling: true,
      monitoring: true,
      logCollection: true,
    },
  },
  {
    id: 'cluster-02',
    name: 'gpu-cluster-02',
    region: {
      id: 'region-ap-southeast-1',
      code: 'ap-southeast-1',
      displayName: '亚太（新加坡）',
      displayNameEn: 'Asia Pacific (Singapore)',
      country: 'Singapore',
      timezone: 'Asia/Singapore',
      status: 'active',
      datacenters: [],
    },
    status: 'running',
    version: 'v1.28.4',
    nodeCount: 6,
    gpuNodeCount: 4,
    totalGpuCapacity: 16,
    cpuCapacity: 96,
    memoryCapacity: 384,
    namespaces: ['default', 'gpu-workloads', 'monitoring', 'kube-system'],
    networking: {
      podCidr: '10.245.0.0/16',
      serviceCidr: '10.97.0.0/12',
      networkPlugin: 'Calico',
    },
    features: {
      gpuSupport: true,
      autoScaling: true,
      monitoring: true,
      logCollection: true,
    },
  },
];

// ==================== GPU 节点池定义 ====================

function generateNodeConditions(): MockNodeCondition[] {
  return [
    { type: 'Ready', status: 'True', message: 'Node is ready', lastTransitionTime: new Date(Date.now() - 3600000) },
    { type: 'MemoryPressure', status: 'False', message: 'Node has sufficient memory', lastTransitionTime: new Date(Date.now() - 3600000) },
    { type: 'DiskPressure', status: 'False', message: 'Node has sufficient disk space', lastTransitionTime: new Date(Date.now() - 3600000) },
  ];
}

function generateGpuNodes(count: number, gpuPerNode: number, poolId: string, clusterId: string): MockGpuNode[] {
  const nodes: MockGpuNode[] = [];
  for (let i = 0; i < count; i++) {
    const gpuUtil = 20 + Math.random() * 60;
    const cpuUtil = 30 + Math.random() * 40;
    const memUtil = 40 + Math.random() * 30;

    nodes.push({
      id: `node-${clusterId}-${poolId}-${i}`,
      name: `gpu-node-${clusterId.slice(-2)}-${String(i + 1).padStart(2, '0')}`,
      nodePoolId: poolId,
      status: Math.random() > 0.1 ? 'Ready' : 'NotReady',
      ip: `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      gpuAllocated: Math.floor(gpuPerNode * (0.5 + Math.random() * 0.5)),
      gpuCapacity: gpuPerNode,
      gpuUtilization: gpuUtil,
      cpuAllocated: 24,
      cpuCapacity: 32,
      cpuUtilization: cpuUtil,
      memoryAllocated: 80,
      memoryCapacity: 128,
      memoryUtilization: memUtil,
      conditions: generateNodeConditions(),
      pods: 5 + Math.floor(Math.random() * 15),
      age: Math.floor(Math.random() * 30 * 24 * 3600),
    });
  }
  return nodes;
}

export const GPU_NODE_POOLS: MockGpuNodePool[] = [
  {
    id: 'nodepool-a100-01',
    name: 'a100-nodepool',
    clusterId: 'cluster-01',
    clusterName: 'gpu-cluster-01',
    gpuType: {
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
      description: '旗舰级GPU',
      specs: { architecture: 'Ampere', computeCapability: '8.0', fp32Performance: 19.5, fp16Performance: 312, interconnect: 'NVLink' },
    },
    nodeCount: 4,
    gpuPerNode: 4,
    totalGpuCount: 16,
    status: 'healthy',
    autoscaling: { enabled: true, minNodes: 2, maxNodes: 8, targetUtilization: 70 },
    nodes: [],
    createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
  },
  {
    id: 'nodepool-v100-01',
    name: 'v100-nodepool',
    clusterId: 'cluster-01',
    clusterName: 'gpu-cluster-01',
    gpuType: {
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
      description: '专业级GPU',
      specs: { architecture: 'Volta', computeCapability: '7.0', fp32Performance: 15.7, fp16Performance: 125, interconnect: 'NVLink' },
    },
    nodeCount: 4,
    gpuPerNode: 2,
    totalGpuCount: 8,
    status: 'healthy',
    autoscaling: { enabled: true, minNodes: 1, maxNodes: 6, targetUtilization: 75 },
    nodes: [],
    createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000),
  },
  {
    id: 'nodepool-a100-02',
    name: 'a100-nodepool',
    clusterId: 'cluster-02',
    clusterName: 'gpu-cluster-02',
    gpuType: {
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
      description: '旗舰级GPU',
      specs: { architecture: 'Ampere', computeCapability: '8.0', fp32Performance: 19.5, fp16Performance: 312, interconnect: 'NVLink' },
    },
    nodeCount: 4,
    gpuPerNode: 4,
    totalGpuCount: 16,
    status: 'healthy',
    autoscaling: { enabled: true, minNodes: 2, maxNodes: 6, targetUtilization: 65 },
    nodes: [],
    createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000),
  },
];

// 为每个节点池生成节点
GPU_NODE_POOLS.forEach(pool => {
  pool.nodes = generateGpuNodes(pool.nodeCount, pool.gpuPerNode, pool.id, pool.clusterId);
});

// ==================== Pod 生成 ====================

const POD_IMAGES = [
  'pytorch/pytorch:2.1.0-cuda11.8-cudnn8-runtime',
  'tensorflow/tensorflow:2.14.0-gpu',
  'nvcr.io/nvidia/pytorch:23.10-py3',
  'huggingface/transformers-pytorch-gpu:latest',
  'nginx:1.25',
  'redis:7.2',
  'postgres:16',
];

function generateContainers(podName: string, gpuRequired: boolean): MockContainer[] {
  const containers: MockContainer[] = [];
  const containerCount = Math.floor(Math.random() * 3) + 1;

  for (let i = 0; i < containerCount; i++) {
    const image = POD_IMAGES[Math.floor(Math.random() * POD_IMAGES.length)];
    containers.push({
      id: `container-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: i === 0 ? 'main' : `sidecar-${i}`,
      image,
      imagePullPolicy: 'IfNotPresent',
      status: 'running',
      ready: true,
      restartCount: Math.floor(Math.random() * 3),
      startedAt: new Date(Date.now() - Math.random() * 3600000),
      ports: [],
      env: {},
      resources: {
        requests: {
          cpu: gpuRequired ? '4' : '100m',
          memory: gpuRequired ? '16Gi' : '128Mi',
          gpu: gpuRequired ? 1 : undefined,
        },
        limits: {
          cpu: gpuRequired ? '8' : '500m',
          memory: gpuRequired ? '32Gi' : '512Mi',
          gpu: gpuRequired ? 1 : undefined,
        },
      },
      volumeMounts: [],
    });
  }

  return containers;
}

const POD_STATUSES: MockPod['status'][] = ['Running', 'Running', 'Running', 'Running', 'Pending', 'Succeeded', 'Failed'];

export function generatePods(clusterId: string): MockPod[] {
  const pods: MockPod[] = [];
  const namespaces = CLUSTERS.find(c => c.id === clusterId)?.namespaces || ['default'];
  const nodePool = GPU_NODE_POOLS.find(p => p.clusterId === clusterId);
  const nodes = nodePool?.nodes || [];

  const podNames = [
    'llama-training', 'bert-finetune', 'stable-diffusion', 'whisper-inference',
    'image-classifier', 'object-detector', 'nlp-pipeline', 'recommendation-engine',
    'data-processor', 'batch-inference', 'model-server', 'api-gateway',
    'redis-master', 'postgres-primary', 'nginx-proxy', 'monitoring-agent',
  ];

  podNames.forEach((baseName, index) => {
    const namespace = namespaces[Math.floor(Math.random() * namespaces.length)];
    const node = nodes[Math.floor(Math.random() * nodes.length)];
    const status = POD_STATUSES[Math.floor(Math.random() * POD_STATUSES.length)];
    const gpuRequired = Math.random() > 0.5;
    const podName = `${baseName}-${Math.random().toString(36).substr(2, 5)}`;

    const containers = generateContainers(podName, gpuRequired && status === 'Running');

    pods.push({
      id: `pod-${clusterId}-${Date.now()}-${index}`,
      name: podName,
      namespace,
      clusterId,
      nodeName: node?.name || 'pending-node',
      nodeIp: node?.ip || '',
      podIp: status === 'Running' ? `10.244.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}` : '',
      status,
      phase: status,
      gpuAllocated: gpuRequired ? 1 : 0,
      gpuUsage: gpuRequired && status === 'Running' ? 20 + Math.random() * 60 : 0,
      cpuUsage: status === 'Running' ? 100 + Math.random() * 400 : 0,
      memoryUsage: status === 'Running' ? 256 + Math.random() * 1024 : 0,
      containers,
      age: Math.floor(Math.random() * 24 * 3600),
      restarts: Math.floor(Math.random() * 5),
      labels: {
        app: baseName,
        'gpu-workload': gpuRequired ? 'true' : 'false',
        environment: ['production', 'development', 'staging'][Math.floor(Math.random() * 3)],
      },
      annotations: {},
      events: [],
    });
  });

  return pods;
}

// ==================== Deployment 生成 ====================

const DEPLOYMENT_NAMES = [
  'llama-7b-server', 'bert-ner-service', 'stable-diffusion-api',
  'whisper-asr', 'yolo-detector', 'image-embedder',
  'text-classifier', 'translation-service', 'qa-system',
  'redis-cache', 'postgres-db', 'nginx-ingress',
];

export function generateDeployments(clusterId: string, pods: MockPod[]): MockDeployment[] {
  const deployments: MockDeployment[] = [];
  const namespaces = CLUSTERS.find(c => c.id === clusterId)?.namespaces || ['default'];

  DEPLOYMENT_NAMES.forEach((name, index) => {
    const namespace = namespaces[Math.floor(Math.random() * namespaces.length)];
    const replicas = Math.floor(Math.random() * 3) + 1;
    const readyReplicas = Math.floor(Math.random() * (replicas + 1));
    const image = POD_IMAGES[Math.floor(Math.random() * POD_IMAGES.length)];

    deployments.push({
      id: `deploy-${clusterId}-${Date.now()}-${index}`,
      name,
      namespace,
      clusterId,
      replicas,
      readyReplicas: Math.min(readyReplicas, replicas),
      availableReplicas: Math.min(readyReplicas, replicas),
      updatedReplicas: Math.min(readyReplicas, replicas),
      unavailableReplicas: Math.max(0, replicas - readyReplicas),
      strategy: 'RollingUpdate',
      rollingUpdate: { maxSurge: 1, maxUnavailable: 0 },
      revisionHistoryLimit: 10,
      paused: false,
      revision: Math.floor(Math.random() * 10) + 1,
      containers: [
        {
          name: 'main',
          image,
          ports: [8080],
          env: { MODEL_NAME: name },
          resources: {
            requests: { cpu: '2', memory: '8Gi', gpu: 1 },
            limits: { cpu: '4', memory: '16Gi', gpu: 1 },
          },
          probes: {
            readiness: { type: 'httpGet', httpGet: { path: '/health', port: 8080 }, initialDelaySeconds: 10, timeoutSeconds: 5, periodSeconds: 10, successThreshold: 1, failureThreshold: 3 },
            liveness: { type: 'httpGet', httpGet: { path: '/health', port: 8080 }, initialDelaySeconds: 30, timeoutSeconds: 5, periodSeconds: 30, successThreshold: 1, failureThreshold: 3 },
          },
        },
      ],
      conditions: [
        { type: 'Available', status: 'True', message: 'Deployment has minimum availability', reason: 'MinimumReplicasAvailable', lastTransitionTime: new Date(), lastUpdateTime: new Date() },
        { type: 'Progressing', status: 'True', message: 'ReplicaSet is progressing', reason: 'ReplicaSetUpdated', lastTransitionTime: new Date(), lastUpdateTime: new Date() },
      ],
      events: [],
      age: Math.floor(Math.random() * 30 * 24 * 3600),
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000),
    });
  });

  return deployments;
}

// ==================== Service 生成 ====================

export function generateServices(clusterId: string): MockService[] {
  const services: MockService[] = [];
  const namespaces = CLUSTERS.find(c => c.id === clusterId)?.namespaces || ['default'];

  const serviceConfigs = [
    { name: 'llama-service', type: 'LoadBalancer' as const, port: 80 },
    { name: 'bert-ner-service', type: 'ClusterIP' as const, port: 8080 },
    { name: 'stable-diffusion-api', type: 'LoadBalancer' as const, port: 443 },
    { name: 'whisper-asr', type: 'ClusterIP' as const, port: 9000 },
    { name: 'redis-master', type: 'ClusterIP' as const, port: 6379 },
    { name: 'postgres-primary', type: 'ClusterIP' as const, port: 5432 },
    { name: 'nginx-ingress', type: 'NodePort' as const, port: 80 },
    { name: 'prometheus', type: 'ClusterIP' as const, port: 9090 },
    { name: 'grafana', type: 'LoadBalancer' as const, port: 3000 },
  ];

  serviceConfigs.forEach((config, index) => {
    const namespace = namespaces[Math.floor(Math.random() * namespaces.length)];
    const clusterIP = config.type === 'ClusterIP' ? `10.96.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}` : '';

    services.push({
      id: `svc-${clusterId}-${Date.now()}-${index}`,
      name: config.name,
      namespace,
      clusterId,
      type: config.type,
      clusterIP,
      externalIPs: config.type === 'LoadBalancer' ? [`34.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`] : [],
      loadBalancerIP: config.type === 'LoadBalancer' ? `34.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}` : undefined,
      ports: [{ protocol: 'TCP', port: config.port, targetPort: config.port }],
      selector: { app: config.name.split('-')[0] },
      endpoints: [],
      sessionAffinity: 'None',
      age: Math.floor(Math.random() * 30 * 24 * 3600),
    });
  });

  return services;
}

// ==================== 存储相关生成 ====================

export const STORAGE_CLASSES: MockStorageClass[] = [
  { id: 'sc-01', name: 'fast-ssd', clusterId: 'cluster-01', provisioner: 'kubernetes.io/gce-pd', parameters: { type: 'pd-ssd' }, reclaimPolicy: 'Delete', allowVolumeExpansion: true, volumeBindingMode: 'WaitForFirstConsumer', allowedTopologies: {}, isDefault: true },
  { id: 'sc-02', name: 'standard-hdd', clusterId: 'cluster-01', provisioner: 'kubernetes.io/gce-pd', parameters: { type: 'pd-standard' }, reclaimPolicy: 'Delete', allowVolumeExpansion: true, volumeBindingMode: 'Immediate', allowedTopologies: {}, isDefault: false },
  { id: 'sc-03', name: 'nfs-storage', clusterId: 'cluster-01', provisioner: 'nfs-client', parameters: {}, reclaimPolicy: 'Retain', allowVolumeExpansion: false, volumeBindingMode: 'Immediate', allowedTopologies: {}, isDefault: false },
];

export function generatePVs(clusterId: string): MockPV[] {
  const pvs: MockPV[] = [];
  const sizes = ['100Gi', '200Gi', '500Gi', '1Ti'];
  const statuses: MockPV['status'][] = ['Available', 'Bound', 'Bound', 'Bound'];

  for (let i = 0; i < 8; i++) {
    const size = sizes[Math.floor(Math.random() * sizes.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    pvs.push({
      id: `pv-${clusterId}-${i}`,
      name: `pv-${['data', 'model', 'logs', 'cache'][i % 4]}-${i}`,
      clusterId,
      capacity: size,
      accessModes: ['ReadWriteOnce'],
      reclaimPolicy: 'Delete',
      status,
      storageClass: STORAGE_CLASSES[Math.floor(Math.random() * STORAGE_CLASSES.length)].name,
      volumeMode: 'Filesystem',
      claimRef: status === 'Bound' ? { namespace: 'default', name: `pvc-${i}`, uid: `uid-${i}` } : undefined,
      source: { type: 'csi', csi: { driver: 'pd.csi.storage.gke.io', volumeHandle: `vol-${i}`, fsType: 'ext4' } },
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000),
    });
  }

  return pvs;
}

export function generatePVCs(clusterId: string, pvs: MockPV[]): MockPVC[] {
  return pvs.filter(pv => pv.claimRef).map((pv, i) => ({
    id: `pvc-${clusterId}-${i}`,
    name: pv.claimRef?.name || `pvc-${i}`,
    namespace: pv.claimRef?.namespace || 'default',
    clusterId,
    status: 'Bound',
    capacity: pv.capacity,
    accessModes: pv.accessModes,
    storageClass: pv.storageClass,
    volumeName: pv.name,
    volumeMode: 'Filesystem',
    usagePercent: Math.floor(Math.random() * 80),
    mountPods: [`pod-${i}`],
    createdAt: pv.createdAt,
  }));
}

// ==================== Ingress 生成 ====================

export function generateIngresses(clusterId: string): MockIngress[] {
  return [
    {
      id: `ingress-${clusterId}-01`,
      name: 'gpu-api-ingress',
      namespace: 'default',
      clusterId,
      ingressClassName: 'nginx',
      rules: [
        {
          host: 'api.gpu-cloud-demo.com',
          paths: [
            { path: '/llama', pathType: 'Prefix', serviceName: 'llama-service', servicePort: 80 },
            { path: '/bert', pathType: 'Prefix', serviceName: 'bert-ner-service', servicePort: 8080 },
            { path: '/sd', pathType: 'Prefix', serviceName: 'stable-diffusion-api', servicePort: 443 },
          ],
        },
      ],
      tls: [{ hosts: ['api.gpu-cloud-demo.com'], secretName: 'gpu-cloud-tls' }],
      status: { loadBalancer: { ingress: [{ ip: '34.120.1.100' }] } },
      age: Math.floor(Math.random() * 30 * 24 * 3600),
    },
    {
      id: `ingress-${clusterId}-02`,
      name: 'monitoring-ingress',
      namespace: 'monitoring',
      clusterId,
      ingressClassName: 'nginx',
      rules: [
        {
          host: 'monitoring.gpu-cloud-demo.com',
          paths: [
            { path: '/grafana', pathType: 'Prefix', serviceName: 'grafana', servicePort: 3000 },
            { path: '/prometheus', pathType: 'Prefix', serviceName: 'prometheus', servicePort: 9090 },
          ],
        },
      ],
      tls: [{ hosts: ['monitoring.gpu-cloud-demo.com'], secretName: 'monitoring-tls' }],
      status: { loadBalancer: { ingress: [{ ip: '34.120.1.100' }] } },
      age: Math.floor(Math.random() * 30 * 24 * 3600),
    },
  ];
}

// ==================== Network Policy 生成 ====================

export function generateNetworkPolicies(clusterId: string): MockNetworkPolicy[] {
  return [
    {
      id: `np-${clusterId}-01`,
      name: 'deny-all-ingress',
      namespace: 'default',
      clusterId,
      podSelector: {},
      ingressRules: [],
      egressRules: [],
      policyTypes: ['Ingress'],
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    },
    {
      id: `np-${clusterId}-02`,
      name: 'allow-api-access',
      namespace: 'default',
      clusterId,
      podSelector: { app: 'llama-service' },
      ingressRules: [
        {
          from: [{ podSelector: { app: 'api-gateway' } }],
          ports: [{ port: 80, protocol: 'TCP' }],
        },
      ],
      egressRules: [],
      policyTypes: ['Ingress'],
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    },
  ];
}

// ==================== RBAC 相关生成 ====================

export function generateRoles(clusterId: string): MockRole[] {
  return [
    {
      id: `role-${clusterId}-01`,
      name: 'gpu-admin',
      namespace: 'default',
      clusterId,
      type: 'Role',
      rules: [
        { apiGroups: ['*'], resources: ['*'], verbs: ['get', 'list', 'watch', 'create', 'update', 'delete'] },
      ],
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    },
    {
      id: `role-${clusterId}-02`,
      name: 'gpu-viewer',
      namespace: 'default',
      clusterId,
      type: 'Role',
      rules: [
        { apiGroups: [''], resources: ['pods', 'services', 'deployments'], verbs: ['get', 'list', 'watch'] },
      ],
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    },
    {
      id: `role-${clusterId}-03`,
      name: 'cluster-admin',
      namespace: '',
      clusterId,
      type: 'ClusterRole',
      rules: [
        { apiGroups: ['*'], resources: ['*'], verbs: ['get', 'list', 'watch', 'create', 'update', 'delete'] },
      ],
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    },
  ];
}

export function generateServiceAccounts(clusterId: string): MockServiceAccount[] {
  return [
    { id: `sa-${clusterId}-01`, name: 'default', namespace: 'default', clusterId, secrets: ['default-token-xyz'], imagePullSecrets: [], automountServiceAccountToken: true, createdAt: new Date() },
    { id: `sa-${clusterId}-02`, name: 'gpu-workload-sa', namespace: 'gpu-workloads', clusterId, secrets: ['gpu-workload-token'], imagePullSecrets: ['docker-secret'], automountServiceAccountToken: true, createdAt: new Date() },
    { id: `sa-${clusterId}-03`, name: 'monitoring-sa', namespace: 'monitoring', clusterId, secrets: ['monitoring-token'], imagePullSecrets: [], automountServiceAccountToken: true, createdAt: new Date() },
  ];
}

export function generateSecrets(clusterId: string): MockSecret[] {
  return [
    { id: `secret-${clusterId}-01`, name: 'gpu-cloud-tls', namespace: 'default', clusterId, type: 'kubernetes.io/tls', dataKeys: ['tls.crt', 'tls.key'], immutable: false, createdAt: new Date() },
    { id: `secret-${clusterId}-02`, name: 'docker-secret', namespace: 'default', clusterId, type: 'kubernetes.io/dockerconfigjson', dataKeys: ['.dockerconfigjson'], immutable: false, createdAt: new Date() },
    { id: `secret-${clusterId}-03`, name: 'db-credentials', namespace: 'default', clusterId, type: 'Opaque', dataKeys: ['username', 'password', 'host'], immutable: false, createdAt: new Date() },
    { id: `secret-${clusterId}-04`, name: 'api-keys', namespace: 'default', clusterId, type: 'Opaque', dataKeys: ['openai-key', 'anthropic-key'], immutable: false, createdAt: new Date() },
  ];
}

// ==================== 初始化函数 ====================

export function initializeK8sData() {
  const clusters = CLUSTERS;
  const nodePools = GPU_NODE_POOLS;

  const podsCluster1 = generatePods('cluster-01');
  const podsCluster2 = generatePods('cluster-02');
  const pods = [...podsCluster1, ...podsCluster2];

  const deployments = [
    ...generateDeployments('cluster-01', podsCluster1),
    ...generateDeployments('cluster-02', podsCluster2),
  ];

  const services = [
    ...generateServices('cluster-01'),
    ...generateServices('cluster-02'),
  ];

  const pvs = [
    ...generatePVs('cluster-01'),
    ...generatePVs('cluster-02'),
  ];

  const pvcs = [
    ...generatePVCs('cluster-01', pvs.filter(p => p.clusterId === 'cluster-01')),
    ...generatePVCs('cluster-02', pvs.filter(p => p.clusterId === 'cluster-02')),
  ];

  const storageClasses = [...STORAGE_CLASSES];

  const ingresses = [
    ...generateIngresses('cluster-01'),
    ...generateIngresses('cluster-02'),
  ];

  const networkPolicies = [
    ...generateNetworkPolicies('cluster-01'),
    ...generateNetworkPolicies('cluster-02'),
  ];

  const roles = [
    ...generateRoles('cluster-01'),
    ...generateRoles('cluster-02'),
  ];

  const serviceAccounts = [
    ...generateServiceAccounts('cluster-01'),
    ...generateServiceAccounts('cluster-02'),
  ];

  const secrets = [
    ...generateSecrets('cluster-01'),
    ...generateSecrets('cluster-02'),
  ];

  return {
    clusters,
    nodePools,
    pods,
    deployments,
    services,
    pvs,
    pvcs,
    storageClasses,
    ingresses,
    networkPolicies,
    roles,
    serviceAccounts,
    secrets,
  };
}