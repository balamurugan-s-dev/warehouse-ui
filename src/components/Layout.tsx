import React, { useState } from 'react';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import MapIcon from '@mui/icons-material/Map';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const BrandMark: React.FC = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
    <Box
      sx={{
        width: 34,
        height: 34,
        borderRadius: '8px',
        bgcolor: 'primary.main',
        color: '#fff',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <WarehouseIcon fontSize="small" />
    </Box>
    <Typography variant="subtitle1" fontWeight={700} noWrap>
      Warehouse Manager
    </Typography>
  </Box>
);

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Map', path: '/', icon: <MapIcon fontSize="small" />, roles: ['admin', 'technician', 'auditor'] },
    { label: 'Shuttle', path: '/shuttle', icon: <DirectionsBusIcon fontSize="small" />, roles: ['admin', 'technician', 'auditor'] },
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon fontSize="small" />, roles: ['admin', 'auditor'] },
    { label: 'Users', path: '/users', icon: <PeopleIcon fontSize="small" />, roles: ['admin'] },
  ];
  const filteredNavItems = navItems.filter((item) => user && item.roles.includes(user.role));

  const roleLabel = user ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : '';
  const initials = user ? user.username.slice(0, 2).toUpperCase() : '';

  const UserBlock = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Avatar
        sx={{
          width: 34,
          height: 34,
          fontSize: '0.8125rem',
          fontWeight: 600,
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          color: 'primary.main',
        }}
      >
        {initials}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" fontWeight={600} noWrap sx={{ lineHeight: 1.25 }}>
          {user?.username}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {roleLabel}
        </Typography>
      </Box>
    </Box>
  );

  const drawerContent = (
    <Box sx={{ width: 280, height: '100%', display: 'flex', flexDirection: 'column' }} role="presentation">
      <Box sx={{ p: 2.5 }}>
        <BrandMark />
      </Box>
      <Divider />
      <List sx={{ p: 1.5, flexGrow: 1 }}>
        {filteredNavItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={RouterLink}
              to={item.path}
              selected={location.pathname === item.path}
              onClick={() => setDrawerOpen(false)}
              sx={{
                borderRadius: '8px',
                '&.Mui-selected': {
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: 'primary.main',
                  '& .MuiListItemIcon-root': { color: 'primary.main' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        {UserBlock}
        <Tooltip title="Log out">
          <IconButton onClick={handleLogout} aria-label="Log out">
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}
      >
        <Toolbar sx={{ maxWidth: 1200, width: '100%', mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, gap: 1 }}>
          {isMobile && (
            <IconButton edge="start" aria-label="Open navigation menu" onClick={() => setDrawerOpen(true)}>
              <MenuIcon />
            </IconButton>
          )}
          <BrandMark />
          {!isMobile && (
            <Box sx={{ flexGrow: 1, display: 'flex', gap: 0.5, ml: 4 }}>
              {filteredNavItems.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Button
                    key={item.path}
                    component={RouterLink}
                    to={item.path}
                    color="inherit"
                    startIcon={item.icon}
                    sx={{
                      px: 1.75,
                      color: active ? 'primary.main' : 'text.secondary',
                      bgcolor: active ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                      '&:hover': { bgcolor: active ? alpha(theme.palette.primary.main, 0.12) : 'action.hover' },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>
          )}
          {isMobile && <Box sx={{ flexGrow: 1 }} />}
          {!isMobile && user && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {UserBlock}
              <Tooltip title="Log out">
                <IconButton onClick={handleLogout} aria-label="Log out">
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        {drawerContent}
      </Drawer>

      <Box
        component="main"
        sx={{ flexGrow: 1, width: '100%', maxWidth: 1200, mx: 'auto', p: { xs: 2, sm: 3, md: 4 } }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
