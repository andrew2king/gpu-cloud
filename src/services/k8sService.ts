import axios from 'axios';
import { mockDataService } from '../mock';

// DEMO 模式开关
const DEMO_MODE = process.env.REACT_APP_DEMO_MODE === 'true' || true;

// API URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Types
export interface K8sCluster {
  id: string;
  name: string;
  region: any;
  status: string;
  version: string;
  nodeCount: number;
  gpuNodeCount: number;
  totalGpuCapacity: number;
  cpuCapacity: number;
  memoryCapacity: number;
  namespaces: string[];
  features: {
    gpuSupport: boolean;
    autoScaling: boolean;
    monitoring: boolean;
    logCollection: boolean;
  };
}

export interface K8sNodePool {
  id: string;
  name: string;
  clusterId: string;
  clusterName: string;
  gpuType: any;
  nodeCount: number;
  gpuPerNode: number;
  totalGpuCount: number;
  status: string;
  autoscaling: {
    enabled: boolean;
    minNodes: number;
    maxNodes: number;
    targetUtilization: number;
  };
  nodes: any[];
}

export interface K8sPod {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  nodeName: string;
  nodeIp: string;
  podIp: string;
  status: string;
  phase: string;
  message?: string;
  gpuAllocated: number;
  gpuUsage: number;
  cpuUsage: number;
  memoryUsage: number;
  containers: any[];
  age: number;
  restarts: number;
  labels: Record<string, string>;
  events: any[];
}

export interface K8sDeployment {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  replicas: number;
  readyReplicas: number;
  availableReplicas: number;
  updatedReplicas: number;
  unavailableReplicas: number;
  strategy: string;
  containers: any[];
  conditions: any[];
  events: any[];
  age: number;
  createdAt: Date;
}

export interface K8sService {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  type: string;
  clusterIP: string;
  externalIPs: string[];
  loadBalancerIP?: string;
  ports: any[];
  selector: Record<string, string>;
  endpoints: any[];
  age: number;
}

export interface K8sPV {
  id: string;
  name: string;
  clusterId: string;
  capacity: string;
  accessModes: string[];
  reclaimPolicy: string;
  status: string;
  storageClass: string;
  volumeMode: string;
  claimRef?: any;
  source: any;
  createdAt: Date;
}

export interface K8sPVC {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  status: string;
  capacity: string;
  accessModes: string[];
  storageClass: string;
  volumeName: string;
  volumeMode: string;
  usagePercent: number;
  mountPods: string[];
  createdAt: Date;
}

export const k8sService = {
  // ==================== Cluster ====================

  async getClusters(): Promise<K8sCluster[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getK8sClusters();
    }
    const response = await api.get('/k8s/clusters');
    return response.data.data;
  },

  async getCluster(id: string): Promise<K8sCluster | undefined> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getK8sCluster(id);
    }
    const response = await api.get(`/k8s/clusters/${id}`);
    return response.data.data;
  },

  // ==================== Node Pools ====================

  async getNodePools(clusterId?: string): Promise<K8sNodePool[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getGpuNodePools(clusterId);
    }
    const url = clusterId ? `/k8s/clusters/${clusterId}/node-pools` : '/k8s/node-pools';
    const response = await api.get(url);
    return response.data.data;
  },

  async getNodePool(id: string): Promise<K8sNodePool | undefined> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getGpuNodePool(id);
    }
    const response = await api.get(`/k8s/node-pools/${id}`);
    return response.data.data;
  },

  // ==================== Pods ====================

  async getPods(filter?: { namespace?: string; clusterId?: string; status?: string }): Promise<K8sPod[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getPods(filter);
    }
    const response = await api.get('/k8s/pods', { params: filter });
    return response.data.data;
  },

  async getPod(id: string): Promise<K8sPod | undefined> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getPod(id);
    }
    const response = await api.get(`/k8s/pods/${id}`);
    return response.data.data;
  },

  async deletePod(id: string): Promise<void> {
    if (DEMO_MODE) {
      return;
    }
    await api.delete(`/k8s/pods/${id}`);
  },

  async getPodLogs(id: string, options?: { tailLines?: number; follow?: boolean }): Promise<string[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const logs = mockDataService.getLogs({ podId: id }, options?.tailLines || 100);
      return logs.map(l => l.raw);
    }
    const response = await api.get(`/k8s/pods/${id}/logs`, { params: options });
    return response.data.data;
  },

  // ==================== Deployments ====================

  async getDeployments(filter?: { namespace?: string; clusterId?: string }): Promise<K8sDeployment[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getDeployments(filter);
    }
    const response = await api.get('/k8s/deployments', { params: filter });
    return response.data.data;
  },

  async getDeployment(id: string): Promise<K8sDeployment | undefined> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getDeployment(id);
    }
    const response = await api.get(`/k8s/deployments/${id}`);
    return response.data.data;
  },

  async scaleDeployment(id: string, replicas: number): Promise<K8sDeployment> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      const deployment = mockDataService.getDeployment(id);
      if (deployment) {
        return {
          ...deployment,
          replicas,
          readyReplicas: Math.min(deployment.readyReplicas, replicas),
        };
      }
      throw new Error('Deployment not found');
    }
    const response = await api.post(`/k8s/deployments/${id}/scale`, { replicas });
    return response.data.data;
  },

  async restartDeployment(id: string): Promise<void> {
    if (DEMO_MODE) {
      return;
    }
    await api.post(`/k8s/deployments/${id}/restart`);
  },

  // ==================== Services ====================

  async getServices(filter?: { namespace?: string; clusterId?: string }): Promise<K8sService[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getServices(filter);
    }
    const response = await api.get('/k8s/services', { params: filter });
    return response.data.data;
  },

  // ==================== Storage ====================

  async getPVs(clusterId?: string): Promise<K8sPV[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getPVs(clusterId);
    }
    const response = await api.get('/k8s/pvs', { params: { clusterId } });
    return response.data.data;
  },

  async getPVCs(filter?: { namespace?: string; clusterId?: string }): Promise<K8sPVC[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getPVCs(filter);
    }
    const response = await api.get('/k8s/pvcs', { params: filter });
    return response.data.data;
  },

  async getStorageClasses(clusterId?: string): Promise<any[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getStorageClasses(clusterId);
    }
    const response = await api.get('/k8s/storage-classes', { params: { clusterId } });
    return response.data.data;
  },

  // ==================== Network ====================

  async getIngresses(filter?: { namespace?: string; clusterId?: string }): Promise<any[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getIngresses(filter);
    }
    const response = await api.get('/k8s/ingresses', { params: filter });
    return response.data.data;
  },

  async getNetworkPolicies(filter?: { namespace?: string; clusterId?: string }): Promise<any[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getNetworkPolicies(filter);
    }
    const response = await api.get('/k8s/network-policies', { params: filter });
    return response.data.data;
  },

  // ==================== Security ====================

  async getRoles(filter?: { namespace?: string; clusterId?: string }): Promise<any[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getRoles(filter);
    }
    const response = await api.get('/k8s/roles', { params: filter });
    return response.data.data;
  },

  async getServiceAccounts(filter?: { namespace?: string; clusterId?: string }): Promise<any[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getServiceAccounts(filter);
    }
    const response = await api.get('/k8s/service-accounts', { params: filter });
    return response.data.data;
  },

  async getSecrets(filter?: { namespace?: string; clusterId?: string }): Promise<any[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      return mockDataService.getSecrets(filter);
    }
    const response = await api.get('/k8s/secrets', { params: filter });
    return response.data.data;
  },

  // ==================== Metrics ====================

  async getPodMetrics(podId?: string): Promise<any[]> {
    if (DEMO_MODE) {
      await mockDataService.initialize();
      mockDataService.updatePodMetrics();
      return mockDataService.getPodMetrics(podId);
    }
    const response = await api.get('/k8s/metrics/pods', { params: { podId } });
    return response.data.data;
  },
};