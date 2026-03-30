import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Tooltip,
  Badge,
  Button,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../utils/locales';

export const Navbar: React.FC = () => {
  const [anchorElNav, setAnchorElNav] = useState<null | HTMLElement>(null);
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { t } = useLanguage();

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    handleCloseUserMenu();
  };

  const handleProfile = () => {
    navigate('/profile');
    handleCloseUserMenu();
  };

  const handleSettings = () => {
    navigate('/settings');
    handleCloseUserMenu();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, height: '64px' }}>
      <Toolbar sx={{ minHeight: '64px' }}>
        <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleOpenNavMenu}
            color="inherit"
          >
            <MenuIcon />
          </IconButton>
          <Menu
            id="menu-appbar"
            anchorEl={anchorElNav}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'left',
            }}
            open={Boolean(anchorElNav)}
            onClose={handleCloseNavMenu}
            sx={{
              display: { xs: 'block', md: 'none' },
            }}
          >
            <MenuItem onClick={handleCloseNavMenu}>
                <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Typography textAlign="center">{t.nav.dashboard}</Typography>
                </Link>
              </MenuItem>
              <MenuItem onClick={handleCloseNavMenu}>
                <Link to="/gpu-rental" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Typography textAlign="center">{t.nav.gpuRental}</Typography>
                </Link>
              </MenuItem>
              <MenuItem onClick={handleCloseNavMenu}>
                <Link to="/serverless-gpu" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Typography textAlign="center">{t.nav.serverlessGpu}</Typography>
                </Link>
              </MenuItem>
              <MenuItem onClick={handleCloseNavMenu}>
                <Link to="/model-services" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Typography textAlign="center">{t.nav.modelServices}</Typography>
                </Link>
              </MenuItem>
              <MenuItem onClick={handleCloseNavMenu}>
                <Link to="/billing" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <Typography textAlign="center">{t.nav.billing}</Typography>
                </Link>
              </MenuItem>
          </Menu>
        </Box>
        
        <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{ mr: 2, display: { xs: 'flex', md: 'flex' } }}
          >
            {t.app.title}
          </Typography>
        
        <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Button sx={{ my: 2, color: 'white', display: 'block' }}>
                {t.nav.dashboard}
              </Button>
            </Link>
            <Link to="/gpu-rental" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Button sx={{ my: 2, color: 'white', display: 'block' }}>
                {t.nav.gpuRental}
              </Button>
            </Link>
            <Link to="/serverless-gpu" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Button sx={{ my: 2, color: 'white', display: 'block' }}>
                {t.nav.serverlessGpu}
              </Button>
            </Link>
            <Link to="/model-services" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Button sx={{ my: 2, color: 'white', display: 'block' }}>
                {t.nav.modelServices}
              </Button>
            </Link>
            <Link to="/billing" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Button sx={{ my: 2, color: 'white', display: 'block' }}>
                {t.nav.billing}
              </Button>
            </Link>
          </Box>
        
        <Box sx={{ flexGrow: 0 }}>
          <IconButton sx={{ mr: 1 }} color="inherit">
            <Badge badgeContent={4} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
          
          <Tooltip title={t.nav.openSettings}>
            <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
              <Avatar alt={user?.username || 'User'}>
                {'U'}
              </Avatar>
            </IconButton>
          </Tooltip>
          
          <Menu
            sx={{ mt: '45px' }}
            id="menu-appbar"
            anchorEl={anchorElUser}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorElUser)}
            onClose={handleCloseUserMenu}
          >
            <MenuItem onClick={handleProfile}>
              <IconButton>
                <AccountCircle />
              </IconButton>
              <Typography textAlign="center">{t.nav.profile}</Typography>
            </MenuItem>
            <MenuItem onClick={handleSettings}>
              <IconButton>
                <SettingsIcon />
              </IconButton>
              <Typography textAlign="center">{t.nav.settings}</Typography>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <IconButton>
                <LogoutIcon />
              </IconButton>
              <Typography textAlign="center">{t.nav.logout}</Typography>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};