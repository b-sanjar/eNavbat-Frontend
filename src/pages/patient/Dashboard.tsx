import React from 'react';
import {
  alpha,
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Button,
  useTheme,
} from '@mui/material';
import {
  CalendarMonth,
  History,
  LocalHospital,
  Add,
  TrendingUp,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { ROUTES } from '../../constants/config';
import statsService from '../../services/stats.service';
import authService from '../../services/auth.service';
import appointmentService from '../../services/appointment.service';

const PatientDashboard: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const [statsData, setStatsData] = React.useState({
    todayAppointments: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
  });
  const [loading, setLoading] = React.useState(true);
  const [nextAppointment, setNextAppointment] = React.useState<null | { date: string; time: string; doctor: string }>(null);

  React.useEffect(() => {
    const loadStats = async () => {
      const user = authService.getUser();
      if (!user?.id) {
        setLoading(false);
        return;
      }
      try {
        const data = await statsService.getPatientStats(user.id);
        setStatsData({
          todayAppointments: data.todayAppointments ?? 0,
          totalAppointments: data.totalAppointments ?? 0,
          pendingAppointments: data.pendingAppointments ?? 0,
        });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  React.useEffect(() => {
    const loadNextAppointment = async () => {
      const user = authService.getUser();
      if (!user?.id) {
        setNextAppointment(null);
        return;
      }
      try {
        const data = await appointmentService.getPatientAppointments(user.id);
        const upcoming = data
          .filter((item) => ['pending', 'confirmed'].includes(item.status))
          .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];
        if (upcoming) {
          setNextAppointment({
            date: upcoming.date,
            time: upcoming.time,
            doctor: `Dr. ${upcoming.doctor?.firstName ?? ''} ${upcoming.doctor?.lastName ?? ''}`.trim(),
          });
        } else {
          setNextAppointment(null);
        }
      } catch {
        setNextAppointment(null);
      }
    };
    loadNextAppointment();
  }, []);

  const stats = [
    { 
      title: 'Bugungi navbatlar', 
      value: loading ? '...' : statsData.todayAppointments, 
      icon: <CalendarMonth />, 
      color: '#3b82f6', 
      gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
      bgGradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(96, 165, 250, 0.05))'
    },
    { 
      title: 'Jami navbatlar', 
      value: loading ? '...' : statsData.totalAppointments, 
      icon: <History />, 
      color: '#10b981', 
      gradient: 'linear-gradient(135deg, #10b981, #34d399)',
      bgGradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(52, 211, 153, 0.05))'
    },
    { 
      title: 'Kutilayotgan', 
      value: loading ? '...' : statsData.pendingAppointments, 
      icon: <LocalHospital />, 
      color: '#f59e0b', 
      gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
      bgGradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08), rgba(251, 191, 36, 0.05))'
    },
  ];

  return (
    <DashboardLayout>
      <Box className="page-fade">
        <Typography 
          variant="h4" 
          gutterBottom
          sx={{
            fontWeight: 800,
            mb: 3,
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Bosh sahifa
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3, mb: 3 }}>
          {stats.map((stat, index) => (
            <Card
                key={index}
                className="hover-lift scale-in"
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  background: stat.bgGradient,
                  backdropFilter: 'blur(10px)',
                  border: `2px solid ${alpha(stat.color, 0.3)}`,
                  borderRadius: 3,
                  animationDelay: `${index * 0.1}s`,
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: '40%',
                    height: '100%',
                    background: `radial-gradient(circle, ${alpha(stat.color, 0.12)} 0%, transparent 70%)`,
                    filter: 'blur(30px)',
                  },
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1, p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        background: stat.gradient,
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 2.5,
                        mr: 2,
                        boxShadow: `0 8px 24px ${alpha(stat.color, 0.35)}`,
                        animation: 'softFloat 3s ease-in-out infinite',
                      }}
                    >
                      {React.cloneElement(stat.icon, { fontSize: 'large' })}
                    </Box>
                    <Box>
                      <Typography 
                        variant="h3" 
                        sx={{ 
                          fontWeight: 900,
                          color: stat.color,
                          lineHeight: 1,
                        }}
                      >
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ mt: 0.5 }}>
                        {stat.title}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: stat.color }}>
                    <TrendingUp fontSize="small" />
                    <Typography variant="caption" fontWeight={600}>
                      +12% bu oyda
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
          ))}
        </Box>

        <Paper 
          className="scale-in hover-lift"
          sx={{ 
            mt: 3, 
            p: 4,
            borderRadius: 3,
            background: theme.palette.mode === 'dark'
              ? alpha('#111827', 0.6)
              : alpha('#ffffff', 0.9),
            border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: '-50%',
              left: '-20%',
              width: '60%',
              height: '200%',
              background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.1)} 0%, transparent 70%)`,
              filter: 'blur(60px)',
              animation: 'softFloat 8s ease-in-out infinite',
            },
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 3,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              Tezkor harakatlar
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate(ROUTES.PATIENT_NEW_APPOINTMENT)}
                size="large"
                sx={{
                  px: 4,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 700,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  boxShadow: `0 10px 30px ${alpha(theme.palette.primary.main, 0.35)}`,
                  transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  '&:hover': {
                    transform: 'translateY(-3px) scale(1.02)',
                    boxShadow: `0 14px 40px ${alpha(theme.palette.primary.main, 0.45)}`,
                  },
                }}
              >
                Yangi navbat olish
              </Button>

              <Button
                variant="outlined"
                startIcon={<CalendarMonth />}
                onClick={() => navigate(ROUTES.PATIENT_APPOINTMENTS)}
                size="large"
                sx={{
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 700,
                  borderWidth: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderWidth: 2,
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.2)}`,
                  },
                }}
              >
                Navbatlarimni ko'rish
              </Button>

              <Button
                variant="outlined"
                startIcon={<LocalHospital />}
                onClick={() => navigate(ROUTES.PATIENT_NEW_APPOINTMENT)}
                size="large"
                sx={{
                  px: 3,
                  py: 1.5,
                  borderRadius: 2,
                  fontWeight: 700,
                  borderWidth: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderWidth: 2,
                    transform: 'translateY(-2px)',
                    boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.2)}`,
                  },
                }}
              >
                Shifokor tanlash
              </Button>
            </Box>
          </Box>
        </Paper>

        <Paper 
          className="scale-in hover-lift"
          sx={{ 
            mt: 3, 
            p: 4,
            borderRadius: 3,
            background: theme.palette.mode === 'dark'
              ? alpha('#111827', 0.6)
              : alpha('#ffffff', 0.9),
            border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
            animationDelay: '0.3s',
          }}
        >
          <Typography variant="h6" gutterBottom fontWeight={700}>
            Yaqin navbatlar
          </Typography>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>
            {nextAppointment
              ? `${nextAppointment.date} ${nextAppointment.time} • ${nextAppointment.doctor}`
              : "Hozircha navbatlar yo'q. Yangi navbat olish uchun yuqoridagi tugmani bosing."}
          </Typography>
        </Paper>
      </Box>
    </DashboardLayout>
  );
};

export default PatientDashboard;
