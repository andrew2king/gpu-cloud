/**
 * 用户 Mock 数据
 */

import type { MockUser, MockApiKey } from '../types';

// ==================== 用户生成 ====================

export const DEMO_USERS: MockUser[] = [
  {
    id: 'user-demo-001',
    username: 'demo',
    email: 'demo@gpu-cloud.com',
    displayName: 'Demo User',
    role: 'admin',
    balance: 1250.50,
    currency: 'USD',
    status: 'active',
    createdAt: new Date(Date.now() - 90 * 24 * 3600 * 1000),
    lastLoginAt: new Date(Date.now() - 1 * 3600 * 1000),
    mfaEnabled: true,
    ssoEnabled: false,
    apiKeys: [],
  },
  {
    id: 'user-demo-002',
    username: 'researcher',
    email: 'researcher@university.edu',
    displayName: 'Research Team',
    role: 'user',
    balance: 450.00,
    currency: 'USD',
    status: 'active',
    createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000),
    lastLoginAt: new Date(Date.now() - 24 * 3600 * 1000),
    mfaEnabled: true,
    ssoEnabled: true,
    apiKeys: [],
  },
  {
    id: 'user-demo-003',
    username: 'viewer',
    email: 'viewer@company.com',
    displayName: 'Viewer Account',
    role: 'viewer',
    balance: 0,
    currency: 'USD',
    status: 'active',
    createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    lastLoginAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
    mfaEnabled: false,
    ssoEnabled: false,
    apiKeys: [],
  },
];

// ==================== API Key 生成 ====================

export function generateApiKeys(): MockApiKey[] {
  const keys: MockApiKey[] = [];
  const permissions: string[][] = [
    ['gpu:read', 'gpu:write'],
    ['gpu:read', 'serverless:read', 'serverless:write'],
    ['model:read', 'model:write', 'model:deploy'],
    ['billing:read'],
    ['*'],
  ];

  DEMO_USERS.forEach(user => {
    const keyCount = user.role === 'admin' ? 3 : user.role === 'user' ? 2 : 1;

    for (let i = 0; i < keyCount; i++) {
      const keyId = `key-${user.id}-${i}`;
      const prefix = `gpu-${Math.random().toString(36).substr(2, 8)}`;
      const fullKey = `gpu_live_${Math.random().toString(36).substr(2, 32)}`;

      keys.push({
        id: keyId,
        userId: user.id,
        name: ['Production Key', 'Development Key', 'Test Key'][i] || `Key ${i + 1}`,
        key: fullKey,
        prefix,
        permissions: permissions[Math.floor(Math.random() * permissions.length)],
        createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 3600 * 1000),
        expiresAt: Math.random() > 0.5 ? new Date(Date.now() + 365 * 24 * 3600 * 1000) : undefined,
        lastUsedAt: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 7 * 24 * 3600 * 1000) : undefined,
        status: 'active',
      });
    }
  });

  return keys;
}

// ==================== 初始化函数 ====================

export function initializeUserData() {
  const users = DEMO_USERS;
  const apiKeys = generateApiKeys();

  // 将 API Keys 关联到用户
  users.forEach(user => {
    user.apiKeys = apiKeys.filter(k => k.userId === user.id);
  });

  return {
    users,
    apiKeys,
  };
}