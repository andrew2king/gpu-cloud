export interface GPUInstance {
  id: string;
  userId: string;
  gpuId: string;
  gpuName?: string;
  name: string;
  description?: string;
  status: 'creating' | 'running' | 'stopped' | 'stopping' | 'starting' | 'error' | 'deleting';
  instanceType: 'standard' | 'premium' | 'custom';
  region: 'us-east-1' | 'us-west-1' | 'eu-west-1' | 'ap-southeast-1';
  ipAddress?: string;
  port?: number;
  sshKey?: string;
  gpuCount: number;
  memory: number; // in GB
  storage: number; // in GB
  costPerHour: number;
  startTime?: string;
  endTime?: string;
  estimatedCost?: number;
  actualCost?: number;
  tags?: Record<string, any>;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface GPU {
  id: string;
  name: string;
  model: string;
  memory: number; // in GB
  pricePerHour: number;
  description?: string;
  specifications?: Record<string, any>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInstanceRequest {
  name: string;
  gpuId: string;
  instanceType: 'standard' | 'premium' | 'custom';
  region: 'us-east-1' | 'us-west-1' | 'eu-west-1' | 'ap-southeast-1';
  gpuCount: number;
  memory: number; // in GB
  storage: number; // in GB
  sshKey?: string;
  tags?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface UpdateInstanceRequest {
  name?: string;
  description?: string;
  sshKey?: string;
  tags?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface GPUType {
  id: string;
  name: string;
  description: string;
  memory: number;
  price: number;
  gpuModel: string;
  maxCount: number;
  available: boolean;
}

export interface Region {
  id: string;
  name: string;
  description: string;
}

export interface OS {
  id: string;
  name: string;
  version: string;
}