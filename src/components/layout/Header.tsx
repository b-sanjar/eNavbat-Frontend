import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Notifications as NotificationsIcon,
  Menu as MenuIcon,
  AccountCircle,
  DarkMode,
  LightMode,
  Logout,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { logout } from '../../store/authSlice';
import authService from '../../services/auth.service';
import notificationService from '../../services/notification.service';
import { useColorMode } from '../../theme/colorMode';
import { ROUTES } from '../../constants/config';
import { USER_ROLES, type Notification } from '../../types';
import { notifyError, notifyInfo } from '../../utils/toast';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const theme = useTheme();
  const { toggleColorMode } = useColorMode();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [notifAnchorEl, setNotifAnchorEl] = React.useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [notifLoading, setNotifLoading] = React.useState(false);

  React.useEffect(() => {
    const loadNotifications = async () => {
      if (!user) {
        setNotifications([]);
        return;
      }
      setNotifLoading(true);
      try {
        const params = user.role === USER_ROLES.ADMIN || user.role === USER_ROLES.RECEPTION
          ? { role: user.role }
          : { userId: user.id, role: user.role };
        const data = await notificationService.getNotifications(params);
        setNotifications(data);
      } catch {
        setNotifications([]);
      } finally {
        setNotifLoading(false);
      }
    };
    loadNotifications();
  }, [user]);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotifMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotifAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotifMenuClose = () => {
    setNotifAnchorEl(null);
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const handleLogout = async () => {
    handleMenuClose();
    try {
      await authService.logout();
      notifyInfo('Tizimdan chiqildi');
    } catch {
      notifyError("Chiqishda xatolik yuz berdi, sessiya yakunlandi");
    } finally {
      dispatch(logout());
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  const handleProfile = () => {
    handleMenuClose();
    if (user?.role) {
      const profileRoutes: Record<string, string> = {
        [USER_ROLES.PATIENT]: ROUTES.PATIENT_PROFILE,
        [USER_ROLES.DOCTOR]: ROUTES.DOCTOR_PROFILE,
        [USER_ROLES.ADMIN]: ROUTES.ADMIN_SETTINGS,
        [USER_ROLES.RECEPTION]: ROUTES.RECEPTION_DASHBOARD,
      };
      navigate(profileRoutes[user.role] ?? ROUTES.LOGIN);
    }
  };

  return (
    <AppBar 
      position="fixed" 
      elevation={0}
      sx={{ 
        zIndex: (theme) => theme.zIndex.drawer + 1,
        background: theme.palette.mode === 'dark'
          ? alpha('#0b1220', 0.85)
          : alpha('#ffffff', 0.92),
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        color: theme.palette.mode === 'dark' ? '#e2e8f0' : '#0f172a',
      }}
    >
      <Toolbar sx={{ py: 1 }}>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuClick}
          sx={{ 
            mr: 2, 
            display: { sm: 'none' },
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'rotate(90deg)',
            },
          }}
        >
          <MenuIcon />
        </IconButton>

        <Typography 
          variant="h6" 
          noWrap 
          component="div" 
          sx={{ 
            flexGrow: 0, 
            mr: 4,
            fontWeight: 800,
            background: 'linear-gradient(135deg, #2563eb, #f97316)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          eNavbat-Puls
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title={theme.palette.mode === 'dark' ? 'Kunduzgi rejim' : 'Tungi rejim'}>
            <IconButton 
              color="inherit" 
              onClick={toggleColorMode}
              sx={{
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'rotate(180deg)',
                  background: alpha(theme.palette.primary.main, 0.12),
                },
              }}
            >
              {theme.palette.mode === 'dark' ? <LightMode /> : <DarkMode />}
            </IconButton>
          </Tooltip>
          
          <IconButton 
            color="inherit" 
            onClick={handleNotifMenuOpen}
            sx={{
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'scale(1.1)',
                background: alpha(theme.palette.primary.main, 0.12),
              },
            }}
          >
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <IconButton 
            onClick={handleProfileMenuOpen} 
            sx={{ 
              p: 0.5,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'scale(1.1)',
              },
            }}
          >
            {user?.avatar ? (
              <Avatar 
                src={user.avatar} 
                alt={user.firstName}
                sx={{
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.25)}`,
                }}
              />
            ) : (
              <Avatar
                sx={{
                  background: 'linear-gradient(135deg, #2563eb, #f97316)',
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.25)}`,
                }}
              >
                <AccountCircle />
              </Avatar>
            )}
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          onClick={handleMenuClose}
          PaperProps={{
            sx: {
              mt: 1.5,
              borderRadius: 2,
              minWidth: 200,
              boxShadow: theme.palette.mode === 'dark'
                ? '0 20px 40px rgba(0, 0, 0, 0.5)'
                : '0 20px 40px rgba(0, 0, 0, 0.12)',
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            },
          }}
        >
          <MenuItem 
            onClick={handleProfile}
            sx={{
              borderRadius: 1,
              mx: 0.5,
              my: 0.25,
              transition: 'all 0.3s ease',
              '&:hover': {
                background: alpha(theme.palette.primary.main, 0.12),
                transform: 'translateX(4px)',
              },
            }}
          >
            <AccountCircle sx={{ mr: 1, color: 'primary.main' }} />
            Profil
          </MenuItem>
          <MenuItem 
            onClick={handleLogout}
            sx={{
              borderRadius: 1,
              mx: 0.5,
              my: 0.25,
              color: 'error.main',
              transition: 'all 0.3s ease',
              '&:hover': {
                background: alpha(theme.palette.error.main, 0.12),
                transform: 'translateX(4px)',
              },
            }}
          >
            <Logout sx={{ mr: 1 }} />
            Chiqish
          </MenuItem>
        </Menu>

        <Menu
          anchorEl={notifAnchorEl}
          open={Boolean(notifAnchorEl)}
          onClose={handleNotifMenuClose}
          PaperProps={{
            sx: {
              mt: 1.5,
              borderRadius: 2,
              minWidth: 280,
              maxHeight: 400,
              boxShadow: theme.palette.mode === 'dark'
                ? '0 20px 40px rgba(0, 0, 0, 0.5)'
                : '0 20px 40px rgba(0, 0, 0, 0.12)',
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            },
          }}
        >
          {notifLoading && (
            <MenuItem onClick={handleNotifMenuClose}>
              <Typography variant="body2" color="text.secondary">
                Yuklanmoqda...
              </Typography>
            </MenuItem>
          )}
          {!notifLoading && notifications.length === 0 && (
            <MenuItem onClick={handleNotifMenuClose}>
              <Typography variant="body2" color="text.secondary">
                Bildirishnomalar yo'q
              </Typography>
            </MenuItem>
          )}
          {!notifLoading && notifications.length > 0 &&
            notifications.slice(0, 6).map((item) => (
              <MenuItem
                key={item.id}
                onClick={async () => {
                  await notificationService.markRead(item.id);
                  setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
                  handleNotifMenuClose();
                }}
                sx={{
                  alignItems: 'flex-start',
                  whiteSpace: 'normal',
                  gap: 1.5,
                  opacity: item.isRead ? 0.7 : 1,
                }}
              >
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.message}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString('uz-UZ', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                      : ''}
                  </Typography>
                </Box>
              </MenuItem>
            ))
          }
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
