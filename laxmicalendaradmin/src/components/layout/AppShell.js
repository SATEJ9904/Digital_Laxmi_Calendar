import React from 'react';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import { useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Calendar Management', path: '/calendar' },
  { label: 'Manage Subscriptions', path: '/subscriptions' },
];

export default function AppShell({ children }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const activeTab = location.pathname.startsWith('/subscriptions')
    ? 2
    : location.pathname.startsWith('/calendar')
    ? 1
    : 0;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'primary.main' }}>
        <Toolbar sx={{ gap: 1.5 }}>
          <BrandLogo size={36} ringColor="#E7C275" coreColor="#54142A" glyphColor="#FFF8F0" />
          <Typography
            variant="subtitle1"
            component="div"
            sx={{ mr: 3, color: 'common.white', fontFamily: '"Playfair Display", serif' }}
          >
            Digital Laxmi Calendar
          </Typography>

          <Tabs
            value={activeTab}
            textColor="inherit"
            sx={{
              flexGrow: 1,
              '& .MuiTabs-indicator': { bgcolor: 'secondary.main' },
            }}
          >
            {NAV_ITEMS.map((item) => (
              <Tab key={item.path} label={item.label} onClick={() => navigate(item.path)} sx={{ color: 'common.white' }} />
            ))}
          </Tabs>

          <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32, fontSize: 14 }}>
            {admin?.fullName?.[0]?.toUpperCase() || 'A'}
          </Avatar>
          <Typography variant="body2" sx={{ color: 'common.white', display: { xs: 'none', sm: 'block' }, mx: 1.5 }}>
            {admin?.fullName}
          </Typography>
          <Button variant="outlined" onClick={handleLogout} sx={{ color: 'common.white', borderColor: 'rgba(255,255,255,0.6)' }}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {children}
    </Box>
  );
}
