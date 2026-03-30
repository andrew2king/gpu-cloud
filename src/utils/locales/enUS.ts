export const enUS = {
  // 通用
  common: {
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    submit: 'Submit',
    search: 'Search',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    close: 'Close',
    open: 'Open',
    view: 'View',
    confirm: 'Confirm',
    error: 'Error',
    success: 'Success',
    warning: 'Warning',
    info: 'Info',
  },

  // 应用标题
  app: {
    title: 'GPU Cloud Platform',
    name: 'GPU Cloud Platform',
  },

  // 认证相关
  auth: {
    login: {
      title: 'Sign In',
      username: 'Username',
      password: 'Password',
      signIn: 'Sign In',
      forgotPassword: 'Forgot password?',
      noAccount: "Don't have an account?",
      signUp: 'Sign Up',
    },
    register: {
      title: 'Sign Up',
      username: 'Username',
      email: 'Email Address',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      firstName: 'First Name',
      lastName: 'Last Name',
      company: 'Company',
      signUp: 'Sign Up',
      haveAccount: 'Already have an account?',
      signIn: 'Sign In',
      errors: {
        usernameRequired: 'Username is required',
        usernameMinLength: 'Username must be at least 3 characters',
        emailRequired: 'Email is required',
        emailInvalid: 'Email is invalid',
        passwordRequired: 'Password is required',
        passwordMinLength: 'Password must be at least 8 characters',
        confirmPasswordRequired: 'Please confirm your password',
        passwordMismatch: 'Passwords do not match',
      },
    },
  },

  // 导航
  nav: {
    dashboard: 'Dashboard',
    gpuRental: 'GPU Rental',
    serverlessGpu: 'Serverless GPU',
    modelServices: 'Model Services',
    billing: 'Billing',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
    notifications: 'Notifications',
    openSettings: 'Open settings',
  },

  // 侧边栏
  sidebar: {
    gpuInstances: 'GPU Instances',
    createInstance: 'Create Instance',
    marketplace: 'Marketplace',
    functions: 'Functions',
    createFunction: 'Create Function',
    deployments: 'Deployments',
    myModels: 'My Models',
    deployModel: 'Deploy Model',
    modelHub: 'Model Hub',
  },

  // 仪表盘
  dashboard: {
    title: 'Dashboard',
    gpuInstances: 'GPU Instances',
    serverlessFunctions: 'Serverless GPU',
    deployedModels: 'Deployed Models',
    currentBill: 'Current Bill',
    create: 'Create',
    deploy: 'Deploy',
    recentActivity: 'Recent Activity',
    usageStatistics: 'Usage Statistics',
    viewAll: 'View All',
  },

  // GPU 租赁
  gpuRental: {
    title: 'GPU Rental',
    instances: {
      title: 'GPU Instances',
      createNew: 'Create New Instance',
      viewDetails: 'View Details',
      status: {
        running: 'Running',
        stopped: 'Stopped',
        pending: 'Pending',
        error: 'Error',
      },
    },
    create: {
      title: 'Create GPU Instance',
      gpuType: 'GPU Type',
      region: 'Region',
      duration: 'Duration',
      price: 'Price',
      createInstance: 'Create Instance',
      backToInstances: 'Back to Instances',
      instanceName: 'Instance Name',
      gpuCount: 'GPU Count',
      storageSize: 'Storage Size',
      tags: 'Tags',
      storageConfiguration: 'Storage Configuration',
      additionalServices: 'Additional Services',
      monitoring: 'Monitoring',
      automatedBackups: 'Automated Backups',
      instanceConfigurationSummary: 'Instance Configuration Summary',
      operatingSystem: 'Operating System',
      securityGroups: 'Security Groups',
      costEstimate: 'Cost Estimate',
      gpuCost: 'GPU Cost',
      storageCost: 'Storage Cost',
      totalEstimatedCost: 'Total Estimated Cost',
      creating: 'Creating...',
      successMessage: 'GPU instance created successfully!',
      failedMessage: 'Failed to create GPU instance',
      steps: {
        configuration: 'Configuration',
        storageNetwork: 'Storage & Network',
        reviewCreate: 'Review & Create',
      },
      formErrors: {
        instanceNameRequired: 'Instance name is required',
        gpuTypeRequired: 'GPU type is required',
        regionRequired: 'Region is required',
      },
    },
    marketplace: {
      title: 'GPU Marketplace',
      availableInstances: 'Available Instances',
      rent: 'Rent',
      filters: 'Filters',
    },
  },

  // Serverless GPU
  serverlessGpu: {
    title: 'Serverless GPU',
    functions: {
      title: 'Functions',
      createNew: 'Create New Function',
      execute: 'Execute',
      status: {
        running: 'Running',
        completed: 'Completed',
        failed: 'Failed',
      },
    },
    create: {
      title: 'Create Function',
      functionName: 'Function Name',
      runtime: 'Runtime',
      memory: 'Memory',
      timeout: 'Timeout',
      createFunction: 'Create Function',
    },
    deployments: {
      title: 'Deployments',
      activeDeployments: 'Active Deployments',
      viewLogs: 'View Logs',
      redeploy: 'Redeploy',
    },
  },

  // 模型服务
  modelServices: {
    title: 'Model Services',
    myModels: {
      title: 'My Models',
      uploadNew: 'Upload New Model',
      train: 'Train',
      status: {
        training: 'Training',
        ready: 'Ready',
        error: 'Error',
      },
    },
    deploy: {
      title: 'Deploy Model',
      selectModel: 'Select Model',
      endpoint: 'Endpoint',
      deployModel: 'Deploy Model',
    },
    modelHub: {
      title: 'Model Hub',
      availableModels: 'Available Models',
      download: 'Download',
      useTemplate: 'Use Template',
    },
  },

  // 账单
  billing: {
    title: 'Billing',
    currentBill: 'Current Bill',
    paymentHistory: 'Payment History',
    paymentMethod: 'Payment Method',
    makePayment: 'Make Payment',
    downloadInvoice: 'Download Invoice',
    status: {
      paid: 'Paid',
      pending: 'Pending',
      overdue: 'Overdue',
    },
  },

  // 设置
  settings: {
    title: 'Settings',
    profile: 'Profile',
    account: 'Account',
    notifications: 'Notifications',
    security: 'Security',
    preferences: 'Preferences',
    language: 'Language',
    theme: 'Theme',
  },

  // 个人资料
  profile: {
    title: 'Profile',
    personalInfo: 'Personal Information',
    accountInfo: 'Account Information',
    updateProfile: 'Update Profile',
    changePassword: 'Change Password',
    twoFactorAuth: 'Two-Factor Authentication',
  },
};