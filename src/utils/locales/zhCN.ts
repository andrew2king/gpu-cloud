export const zhCN = {
  // 通用
  common: {
    loading: '加载中...',
    save: '保存',
    cancel: '取消',
    delete: '删除',
    edit: '编辑',
    create: '创建',
    submit: '提交',
    search: '搜索',
    back: '返回',
    next: '下一步',
    previous: '上一步',
    close: '关闭',
    open: '打开',
    view: '查看',
    confirm: '确认',
    error: '错误',
    success: '成功',
    warning: '警告',
    info: '信息',
  },

  // 应用标题
  app: {
    title: 'GPU 云平台',
    name: 'GPU Cloud Platform',
  },

  // 认证相关
  auth: {
    login: {
      title: '登录',
      username: '用户名',
      password: '密码',
      signIn: '登录',
      forgotPassword: '忘记密码？',
      noAccount: '没有账户？',
      signUp: '注册',
    },
    register: {
      title: '注册',
      username: '用户名',
      email: '电子邮箱',
      password: '密码',
      confirmPassword: '确认密码',
      firstName: '名字',
      lastName: '姓氏',
      company: '公司',
      signUp: '注册',
      haveAccount: '已有账户？',
      signIn: '登录',
      errors: {
        usernameRequired: '用户名是必填项',
        usernameMinLength: '用户名至少需要3个字符',
        emailRequired: '电子邮箱是必填项',
        emailInvalid: '电子邮箱格式不正确',
        passwordRequired: '密码是必填项',
        passwordMinLength: '密码至少需要8个字符',
        confirmPasswordRequired: '请确认您的密码',
        passwordMismatch: '两次输入的密码不匹配',
      },
    },
  },

  // 导航
  nav: {
    dashboard: '仪表盘',
    gpuRental: 'GPU 租赁',
    serverlessGpu: 'Serverless GPU',
    modelServices: '模型服务',
    billing: '账单',
    profile: '个人资料',
    settings: '设置',
    logout: '退出登录',
    notifications: '通知',
    openSettings: '打开设置',
  },

  // 侧边栏
  sidebar: {
    gpuInstances: 'GPU 实例',
    createInstance: '创建实例',
    marketplace: '市场',
    functions: '函数',
    createFunction: '创建函数',
    deployments: '部署',
    myModels: '我的模型',
    deployModel: '部署模型',
    modelHub: '模型中心',
  },

  // 仪表盘
  dashboard: {
    title: '仪表盘',
    gpuInstances: 'GPU 实例',
    serverlessFunctions: 'Serverless GPU',
    deployedModels: '已部署模型',
    currentBill: '当前账单',
    create: '创建',
    deploy: '部署',
    recentActivity: '最近活动',
    usageStatistics: '使用统计',
    viewAll: '查看全部',
  },

  // GPU 租赁
  gpuRental: {
    title: 'GPU 租赁',
    instances: {
      title: 'GPU 实例',
      createNew: '创建新实例',
      viewDetails: '查看详情',
      status: {
        running: '运行中',
        stopped: '已停止',
        pending: '等待中',
        error: '错误',
      },
    },
    create: {
      title: '创建 GPU 实例',
      gpuType: 'GPU 类型',
      region: '地区',
      duration: '持续时间',
      price: '价格',
      createInstance: '创建实例',
      backToInstances: '返回实例列表',
      instanceName: '实例名称',
      gpuCount: 'GPU 数量',
      storageSize: '存储大小',
      tags: '标签',
      storageConfiguration: '存储配置',
      additionalServices: '附加服务',
      monitoring: '监控',
      automatedBackups: '自动备份',
      instanceConfigurationSummary: '实例配置摘要',
      operatingSystem: '操作系统',
      securityGroups: '安全组',
      costEstimate: '成本估算',
      gpuCost: 'GPU 成本',
      storageCost: '存储成本',
      totalEstimatedCost: '总预估成本',
      creating: '创建中...',
      successMessage: 'GPU 实例创建成功！',
      failedMessage: '创建 GPU 实例失败',
      steps: {
        configuration: '配置',
        storageNetwork: '存储与网络',
        reviewCreate: '审核与创建',
      },
      formErrors: {
        instanceNameRequired: '实例名称是必填项',
        gpuTypeRequired: 'GPU 类型是必填项',
        regionRequired: '地区是必填项',
      },
    },
    marketplace: {
      title: 'GPU 市场',
      availableInstances: '可用实例',
      rent: '租用',
      filters: '筛选',
    },
  },

  // Serverless GPU
  serverlessGpu: {
    title: 'Serverless GPU',
    functions: {
      title: '函数',
      createNew: '创建新函数',
      execute: '执行',
      status: {
        running: '运行中',
        completed: '已完成',
        failed: '失败',
      },
    },
    create: {
      title: '创建函数',
      functionName: '函数名称',
      runtime: '运行时',
      memory: '内存',
      timeout: '超时时间',
      createFunction: '创建函数',
    },
    deployments: {
      title: '部署',
      activeDeployments: '活动部署',
      viewLogs: '查看日志',
      redeploy: '重新部署',
    },
  },

  // 模型服务
  modelServices: {
    title: '模型服务',
    myModels: {
      title: '我的模型',
      uploadNew: '上传新模型',
      train: '训练',
      status: {
        training: '训练中',
        ready: '就绪',
        error: '错误',
      },
    },
    deploy: {
      title: '部署模型',
      selectModel: '选择模型',
      endpoint: '端点',
      deployModel: '部署模型',
    },
    modelHub: {
      title: '模型中心',
      availableModels: '可用模型',
      download: '下载',
      useTemplate: '使用模板',
    },
  },

  // 账单
  billing: {
    title: '账单',
    currentBill: '当前账单',
    paymentHistory: '支付历史',
    paymentMethod: '支付方式',
    makePayment: '支付',
    downloadInvoice: '下载发票',
    status: {
      paid: '已支付',
      pending: '待支付',
      overdue: '逾期',
    },
  },

  // 设置
  settings: {
    title: '设置',
    profile: '个人资料',
    account: '账户',
    notifications: '通知',
    security: '安全',
    preferences: '偏好设置',
    language: '语言',
    theme: '主题',
  },

  // 个人资料
  profile: {
    title: '个人资料',
    personalInfo: '个人信息',
    accountInfo: '账户信息',
    updateProfile: '更新个人资料',
    changePassword: '更改密码',
    twoFactorAuth: '双因素认证',
  },
};