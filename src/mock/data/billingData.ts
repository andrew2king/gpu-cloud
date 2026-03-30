/**
 * 计费 Mock 数据
 */

import type {
  MockInvoice,
  MockInvoiceItem,
  MockPayment,
  MockUsageRecord,
  MockBalanceChange,
  MockPaymentMethod,
} from '../types';

// ==================== 账单生成 ====================

function generateInvoiceNumber(): string {
  return `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 100000)).padStart(6, '0')}`;
}

function generateInvoiceItems(): MockInvoiceItem[] {
  const items: MockInvoiceItem[] = [];
  const serviceTypes: MockInvoiceItem['serviceType'][] = ['gpu', 'serverless', 'model', 'storage', 'network'];
  const serviceNames: Record<string, string[]> = {
    gpu: ['A100 Training Instance', 'V100 Inference Instance', 'T4 Dev Instance'],
    serverless: ['GPU Function Calls', 'Model Inference API'],
    model: ['LLaMA-2 API', 'Stable Diffusion API', 'BERT NER API'],
    storage: ['Object Storage', 'Block Storage', 'File Storage'],
    network: ['Data Transfer', 'Load Balancer'],
  };

  const itemCount = Math.floor(Math.random() * 5) + 2;
  for (let i = 0; i < itemCount; i++) {
    const serviceType = serviceTypes[Math.floor(Math.random() * serviceTypes.length)];
    const names = serviceNames[serviceType];
    const name = names[Math.floor(Math.random() * names.length)];
    const quantity = Math.floor(Math.random() * 200) + 10;
    const unitPrice = serviceType === 'gpu' ? 2.5 + Math.random() * 2 : 0.01 + Math.random() * 0.5;

    items.push({
      id: `item-${Date.now()}-${i}`,
      invoiceId: '',
      description: name,
      serviceType,
      resourceId: `res-${Math.random().toString(36).substr(2, 8)}`,
      resourceName: name,
      quantity,
      unit: 'hours',
      unitPrice: Math.round(unitPrice * 100) / 100,
      amount: Math.round(quantity * unitPrice * 100) / 100,
      startTime: new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000),
      endTime: new Date(),
    });
  }

  return items;
}

export function generateInvoices(userId: string): MockInvoice[] {
  const invoices: MockInvoice[] = [];
  const statuses: MockInvoice['status'][] = ['paid', 'paid', 'pending', 'overdue'];

  for (let i = 0; i < 6; i++) {
    const items = generateInvoiceItems();
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const createdAt = new Date(Date.now() - i * 30 * 24 * 3600 * 1000);

    const invoice: MockInvoice = {
      id: `invoice-${Date.now()}-${i}`,
      invoiceNumber: generateInvoiceNumber(),
      userId,
      period: `${new Date(createdAt.getFullYear(), createdAt.getMonth(), 1).toISOString().split('T')[0]} - ${new Date(createdAt.getFullYear(), createdAt.getMonth() + 1, 0).toISOString().split('T')[0]}`,
      items,
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      totalAmount: Math.round(total * 100) / 100,
      currency: 'USD',
      status,
      createdAt,
      dueDate: new Date(createdAt.getTime() + 15 * 24 * 3600 * 1000),
      paidAt: status === 'paid' ? new Date(createdAt.getTime() + Math.random() * 10 * 24 * 3600 * 1000) : undefined,
      paymentMethod: status === 'paid' ? 'credit_card' : undefined,
    };

    // 更新 items 的 invoiceId
    items.forEach(item => item.invoiceId = invoice.id);

    invoices.push(invoice);
  }

  return invoices;
}

// ==================== 支付生成 ====================

export function generatePayments(userId: string, invoices: MockInvoice[]): MockPayment[] {
  const payments: MockPayment[] = [];
  const methods: MockPayment['paymentMethod'][] = ['credit_card', 'alipay', 'paypal'];

  invoices.filter(inv => inv.status === 'paid').forEach((invoice, i) => {
    payments.push({
      id: `payment-${Date.now()}-${i}`,
      userId,
      invoiceId: invoice.id,
      amount: invoice.totalAmount,
      currency: 'USD',
      paymentMethod: methods[Math.floor(Math.random() * methods.length)],
      status: 'completed',
      transactionId: `TXN-${Math.random().toString(36).substr(2, 12).toUpperCase()}`,
      createdAt: invoice.paidAt || invoice.createdAt,
      completedAt: invoice.paidAt,
    });
  });

  // 添加一些充值记录
  for (let i = 0; i < 3; i++) {
    const amount = [100, 500, 1000][i];
    payments.push({
      id: `recharge-${Date.now()}-${i}`,
      userId,
      amount,
      currency: 'USD',
      paymentMethod: 'credit_card',
      status: 'completed',
      transactionId: `TXN-${Math.random().toString(36).substr(2, 12).toUpperCase()}`,
      createdAt: new Date(Date.now() - i * 60 * 24 * 3600 * 1000),
      completedAt: new Date(Date.now() - i * 60 * 24 * 3600 * 1000),
    });
  }

  return payments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ==================== 使用记录生成 ====================

export function generateUsageRecords(userId: string): MockUsageRecord[] {
  const records: MockUsageRecord[] = [];
  const serviceTypes: MockUsageRecord['serviceType'][] = ['gpu', 'serverless', 'model', 'storage'];

  for (let i = 0; i < 20; i++) {
    const serviceType = serviceTypes[Math.floor(Math.random() * serviceTypes.length)];
    const startTime = new Date(Date.now() - Math.random() * 7 * 24 * 3600 * 1000);
    const duration = Math.floor(Math.random() * 48 * 3600);
    const hourlyRate = serviceType === 'gpu' ? 2.5 + Math.random() * 2 : 0.01 + Math.random() * 0.5;

    records.push({
      id: `usage-${Date.now()}-${i}`,
      userId,
      serviceId: `svc-${Math.random().toString(36).substr(2, 8)}`,
      serviceName: `${serviceType.toUpperCase()}-${['Training', 'Inference', 'Processing'][Math.floor(Math.random() * 3)]}`,
      serviceType,
      startTime,
      endTime: new Date(startTime.getTime() + duration * 1000),
      duration,
      cost: Math.round(duration / 3600 * hourlyRate * 100) / 100,
      billed: Math.random() > 0.3,
      metadata: {},
    });
  }

  return records.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
}

// ==================== 余额变化生成 ====================

export function generateBalanceChanges(userId: string, payments: MockPayment[]): MockBalanceChange[] {
  const changes: MockBalanceChange[] = [];
  let balance = 1000;

  payments.forEach(payment => {
    const type: MockBalanceChange['type'] = payment.invoiceId ? 'deduction' : 'recharge';
    balance = type === 'recharge' ? balance + payment.amount : balance - payment.amount;

    changes.push({
      id: `change-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      amount: payment.amount,
      type,
      description: type === 'recharge' ? 'Account recharge' : `Payment for invoice`,
      balanceBefore: type === 'recharge' ? balance - payment.amount : balance + payment.amount,
      balanceAfter: balance,
      createdAt: payment.createdAt,
      relatedPaymentId: payment.id,
      relatedInvoiceId: payment.invoiceId,
    });
  });

  return changes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ==================== 支付方式生成 ====================

export function generatePaymentMethods(userId: string): MockPaymentMethod[] {
  return [
    {
      id: `pm-${userId}-01`,
      userId,
      type: 'credit_card',
      lastFour: '4242',
      expiryDate: '12/25',
      cardholderName: 'Demo User',
      isDefault: true,
      createdAt: new Date(Date.now() - 90 * 24 * 3600 * 1000),
    },
    {
      id: `pm-${userId}-02`,
      userId,
      type: 'credit_card',
      lastFour: '1234',
      expiryDate: '06/26',
      cardholderName: 'Demo User',
      isDefault: false,
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
    },
    {
      id: `pm-${userId}-03`,
      userId,
      type: 'alipay',
      isDefault: false,
      createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000),
    },
  ];
}

// ==================== 初始化函数 ====================

export function initializeBillingData() {
  const userId = 'user-demo-001';
  const invoices = generateInvoices(userId);
  const payments = generatePayments(userId, invoices);
  const usageRecords = generateUsageRecords(userId);
  const balanceChanges = generateBalanceChanges(userId, payments);
  const paymentMethods = generatePaymentMethods(userId);

  return {
    invoices,
    payments,
    usageRecords,
    balanceChanges,
    paymentMethods,
  };
}