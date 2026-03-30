import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Collapse,
  Avatar,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Memory as GpuIcon,
  Cloud as ServerlessIcon,
  SmartToy as ModelIcon,
  AccountBalance as BillingIcon,
  Security as SecurityIcon,
  Link as LinkIcon,
  History as HistoryIcon,
  Key as KeyIcon,
  ExpandLess,
  ExpandMore,
  Schedule as ScheduleIcon,
  Dns as K8sIcon,
  Storage as PodIcon,
  Apps as DeploymentIcon,
  Memory as NodeIcon,
  MonitorHeart as MonitorIcon,
  Speed as DashboardMonitorIcon,
  Warning as AlertIcon,
  Description as LogIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../utils/locales';

interface SidebarProps {
  open: boolean;
  drawerWidth?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  drawerWidth = 240,
}) => {
  const location = useLocation();
  const [openGpuSubmenu, setOpenGpuSubmenu] = useState(false);
  const [openServerlessSubmenu, setOpenServerlessSubmenu] = useState(false);
  const [openModelSubmenu, setOpenModelSubmenu] = useState(false);
  const [openSecuritySubmenu, setOpenSecuritySubmenu] = useState(false);
  const [openK8sSubmenu, setOpenK8sSubmenu] = useState(false);
  const [openMonitoringSubmenu, setOpenMonitoringSubmenu] = useState(false);
  const { t } = useLanguage();

  const handleGpuSubmenuClick = () => {
    setOpenGpuSubmenu(!openGpuSubmenu);
  };

  const handleServerlessSubmenuClick = () => {
    setOpenServerlessSubmenu(!openServerlessSubmenu);
  };

  const handleModelSubmenuClick = () => {
    setOpenModelSubmenu(!openModelSubmenu);
  };

  const handleSecuritySubmenuClick = () => {
    setOpenSecuritySubmenu(!openSecuritySubmenu);
  };

  const handleK8sSubmenuClick = () => {
    setOpenK8sSubmenu(!openK8sSubmenu);
  };

  const handleMonitoringSubmenuClick = () => {
    setOpenMonitoringSubmenu(!openMonitoringSubmenu);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const menuItems = [
    {
      text: '仪表盘',
      icon: <DashboardIcon />,
      path: '/',
    },
    {
      text: 'GPU租赁',
      icon: <GpuIcon />,
      submenu: [
        { text: 'GPU实例', path: '/gpu-rental/instances' },
        { text: '创建实例', path: '/gpu-rental/create' },
        { text: '市场', path: '/gpu-rental/marketplace' },
        { text: 'GPU调度', path: '/gpu-rental/scheduling' },
      ],
      onClick: handleGpuSubmenuClick,
    },
    {
      text: 'Serverless GPU',
      icon: <ServerlessIcon />,
      submenu: [
        { text: '函数', path: '/serverless-gpu/functions' },
        { text: '创建函数', path: '/serverless-gpu/create' },
        { text: '部署', path: '/serverless-gpu/deployments' },
      ],
      onClick: handleServerlessSubmenuClick,
    },
    {
      text: '模型服务',
      icon: <ModelIcon />,
      submenu: [
        { text: '我的模型', path: '/model-services/my-models' },
        { text: '部署模型', path: '/model-services/deploy-model' },
        { text: '模型中心', path: '/model-services/model-hub' },
      ],
      onClick: handleModelSubmenuClick,
    },
    {
      text: 'K8S 管理',
      icon: <K8sIcon />,
      submenu: [
        { text: '集群概览', icon: <K8sIcon />, path: '/k8s/overview' },
        { text: 'Pods', icon: <PodIcon />, path: '/k8s/pods' },
        { text: 'Deployments', icon: <DeploymentIcon />, path: '/k8s/deployments' },
        { text: '节点池', icon: <NodeIcon />, path: '/k8s/node-pools' },
      ],
      onClick: handleK8sSubmenuClick,
    },
    {
      text: '监控中心',
      icon: <MonitorIcon />,
      submenu: [
        { text: '实时仪表板', icon: <DashboardMonitorIcon />, path: '/monitoring/dashboard' },
        { text: '告警中心', icon: <AlertIcon />, path: '/monitoring/alerts' },
        { text: '日志流', icon: <LogIcon />, path: '/monitoring/logs' },
      ],
      onClick: handleMonitoringSubmenuClick,
    },
    {
            text: '安全设置',
            icon: <SecurityIcon />,
            submenu: [
              { text: '多因素认证', icon: <SecurityIcon />, path: '/security/mfa' },
              { text: '登录历史', icon: <HistoryIcon />, path: '/security/login-history' },
              { text: 'API密钥', icon: <KeyIcon />, path: '/security/api-keys' },
              { text: '单点登录', icon: <LinkIcon />, path: '/security/sso' },
            ],
            onClick: handleSecuritySubmenuClick,
          },
    {
      text: '计费',
      icon: <BillingIcon />,
      path: '/billing',
    },
  ];

  return (
    <Drawer
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        zIndex: (theme) => theme.zIndex.drawer,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          overflowX: 'hidden',
        },
      }}
      variant="permanent"
      anchor="left"
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 1 }}>
        <Avatar
          src="/logo.jpeg"
          alt="亿喆*算力云"
          sx={{ width: 40, height: 40, mr: 1 }}
        />
        <Typography variant="h6" sx={{ flexGrow: 1, textAlign: 'center' }}>
          亿喆*算力云
        </Typography>
      </Box>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <React.Fragment key={item.text}>
            <ListItem disablePadding>
              <ListItemButton
                component={item.path ? Link : 'div'}
                to={item.path}
                onClick={item.onClick}
                selected={!!(item.path && isActive(item.path))}
                sx={{
                  minHeight: 48,
                  justifyContent: 'initial',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: 3,
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                />
                {item.submenu && (
                  <>
                    {item.submenu.some((subItem) => isActive(subItem.path)) ? (
                      <ExpandLess />
                    ) : (
                      <ExpandMore />
                    )}
                  </>
                )}
              </ListItemButton>
            </ListItem>
            {item.submenu && (
              <Collapse
                in={
                  (item.text === 'GPU租赁' && openGpuSubmenu) ||
                  (item.text === 'Serverless GPU' && openServerlessSubmenu) ||
                  (item.text === '模型服务' && openModelSubmenu) ||
                  (item.text === 'K8S 管理' && openK8sSubmenu) ||
                  (item.text === '监控中心' && openMonitoringSubmenu) ||
                  (item.text === '安全设置' && openSecuritySubmenu)
                }
                timeout="auto"
                unmountOnExit
              >
                <List component="div" disablePadding>
                  {item.submenu.map((subItem) => (
                    <ListItem key={subItem.text} disablePadding>
                      <ListItemButton
                        component={Link}
                        to={subItem.path}
                        onClick={() => {}}
                        selected={isActive(subItem.path)}
                        sx={{
                          minHeight: 48,
                          justifyContent: 'initial',
                          px: 4,
                        }}
                      >
                        {'icon' in subItem && subItem.icon && (
                          <ListItemIcon
                            sx={{
                              minWidth: 0,
                              mr: 3,
                              justifyContent: 'center',
                            }}
                          >
                            {subItem.icon}
                          </ListItemIcon>
                        )}
                        <ListItemText primary={subItem.text} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            )}
          </React.Fragment>
        ))}
      </List>
    </Drawer>
  );
};