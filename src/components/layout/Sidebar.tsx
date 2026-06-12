import React from 'react';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Toolbar, Divider, useTheme, alpha } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EventIcon from '@mui/icons-material/Event';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import HistoryIcon from '@mui/icons-material/History';
import PersonIcon from '@mui/icons-material/Person';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import ScheduleIcon from '@mui/icons-material/DateRange';
import PeopleIcon from '@mui/icons-material/People';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import QueueIcon from '@mui/icons-material/FormatListNumbered';
import DisplaySettingsIcon from '@mui/icons-material/DisplaySettings';
import { ROUTES } from '../../constants/config';
import { useAppSelector } from '../../hooks/redux';
import { USER_ROLES } from '../../types';
import type { UserRole } from '../../types';

const drawerWidth = 240;

interface SidebarProps {
  mobileOpen: boolean;
  onDrawerToggle: () => void;
}

type MenuItem = { text: string; icon: React.ReactNode; path: string; exact?: boolean };

const roleMenus: Record<UserRole, MenuItem[]> = {
  [USER_ROLES.PATIENT]: [
    { text: 'Asosiy', icon: <DashboardIcon />, path: ROUTES.PATIENT_DASHBOARD, exact: true },
    { text: 'Navbatlar', icon: <EventIcon />, path: ROUTES.PATIENT_APPOINTMENTS },
    { text: 'Yangi navbat', icon: <AddCircleOutlineIcon />, path: ROUTES.PATIENT_NEW_APPOINTMENT },
    { text: 'Tarix', icon: <HistoryIcon />, path: ROUTES.PATIENT_HISTORY },
    { text: 'Profil', icon: <PersonIcon />, path: ROUTES.PATIENT_PROFILE },
  ],
  [USER_ROLES.DOCTOR]: [
    { text: 'Asosiy', icon: <DashboardIcon />, path: ROUTES.DOCTOR_DASHBOARD, exact: true },
    { text: 'Navbatlar', icon: <EventIcon />, path: ROUTES.DOCTOR_APPOINTMENTS },
    { text: 'Jadval', icon: <ScheduleIcon />, path: ROUTES.DOCTOR_SCHEDULE },
    { text: 'Bemorlar', icon: <PeopleIcon />, path: ROUTES.DOCTOR_PATIENTS },
    { text: 'Profil', icon: <PersonIcon />, path: ROUTES.DOCTOR_PROFILE },
  ],
  [USER_ROLES.ADMIN]: [
    { text: 'Asosiy', icon: <DashboardIcon />, path: ROUTES.ADMIN_DASHBOARD, exact: true },
    { text: 'Shifokorlar', icon: <LocalHospitalIcon />, path: ROUTES.ADMIN_DOCTORS },
    { text: 'Bemorlar', icon: <PeopleIcon />, path: ROUTES.ADMIN_PATIENTS },
    { text: 'Bo\'limlar', icon: <HealthAndSafetyIcon />, path: ROUTES.ADMIN_DEPARTMENTS },
    { text: 'Navbatlar', icon: <EventIcon />, path: ROUTES.ADMIN_APPOINTMENTS },
    { text: 'Statistika', icon: <BarChartIcon />, path: ROUTES.ADMIN_STATISTICS },
    { text: 'Sozlamalar', icon: <SettingsIcon />, path: ROUTES.ADMIN_SETTINGS },
  ],
  [USER_ROLES.RECEPTION]: [
    { text: 'Asosiy', icon: <DashboardIcon />, path: ROUTES.RECEPTION_DASHBOARD, exact: true },
    { text: 'Yangi navbat', icon: <AddCircleOutlineIcon />, path: ROUTES.RECEPTION_NEW_APPOINTMENT },
    { text: 'Navbatlar', icon: <QueueIcon />, path: ROUTES.RECEPTION_QUEUE },
    { text: 'Elektron tablon', icon: <DisplaySettingsIcon />, path: ROUTES.RECEPTION_DISPLAY },
  ],
};

const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onDrawerToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const userRole = useAppSelector((state) => state.auth.user?.role) ?? USER_ROLES.PATIENT;
  const menuItems = roleMenus[userRole] ?? roleMenus[USER_ROLES.PATIENT];

  const drawer = (
    <div>
      <Toolbar sx={{ mt: { xs: 0, sm: 8 } }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            py: 1,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(59, 130, 246, 0.3)',
            }}
          >
            <HealthAndSafetyIcon sx={{ fontSize: 32, color: 'white' }} />
          </Box>
        </Box>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1.5, pt: 2 }}>
        {menuItems.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => {
                  navigate(item.path);
                  if (mobileOpen) {
                    onDrawerToggle();
                  }
                }}
                sx={{
                  borderRadius: 1.5,
                  position: 'relative',
                  mb: 0.5,
                  border: isActive ? '1px solid' : 'none',
                  borderColor: isActive ? alpha(theme.palette.primary.main, 0.3) : 'transparent',
                  backgroundColor: isActive
                    ? alpha(theme.palette.primary.main, 0.08)
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.12),
                  },
                  '&::before': isActive
                    ? {
                        content: '""',
                        position: 'absolute',
                        left: -6,
                        top: '25%',
                        height: '50%',
                        width: 4,
                        borderRadius: '0 2px 2px 0',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                      }
                    : {},
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive ? 'primary.main' : 'text.secondary',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? 'primary.main' : 'text.primary',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </div>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
          },
        }}
      >
        {drawer}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
