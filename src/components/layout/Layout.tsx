import React from 'react';
import { Box, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { Notification } from '../common/Notification';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const theme = createTheme({
    palette: {
      primary: {
        main: '#1976d2',
      },
      secondary: {
        main: '#dc004e',
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <Navbar />
        <Sidebar open={true} />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            mt: '64px', // 设置为AppBar的典型高度
            marginLeft: '240px', // 固定为侧边栏展开时的宽度
            minHeight: 'calc(100vh - 64px)', // 确保内容区域至少占满剩余高度
            overflow: 'auto', // 添加滚动条以防内容过多
          }}
        >
          {children}
        </Box>
        <Notification />
      </Box>
    </ThemeProvider>
  );
};