import React from 'react';
import { alpha, Box, Typography, Paper, Card, CardContent, Button, useTheme } from '@mui/material';
import { CalendarMonth, People, CheckCircle, Cancel } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { ROUTES } from '../../constants/config';
import statsService from '../../services/stats.service';
import authService from '../../services/auth.service';

const DoctorDashboard: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const [statsData, setStatsData] = React.useState({
    todayAppointments: 0,
    totalPatients: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadStats = async () => {
      const user = authService.getUser();
      if (!user?.id) {
        setLoading(false);
        return;
      }
      try {
        const data = await statsService.getDoctorStats(user.id);
        setStatsData({
          todayAppointments: data.todayAppointments ?? 0,
          totalPatients: data.totalPatients ?? 0,
          completedAppointments: data.completedAppointments ?? 0,
          cancelledAppointments: data.cancelledAppointments ?? 0,
        });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const stats = [
    {
      title: 'Bugungi bemorlar',
      value: loading ? '...' : statsData.todayAppointments,
      icon: <CalendarMonth />,
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
      bgGradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(96, 165, 250, 0.05))',
    },
    {
      title: 'Jami bemorlar',
      value: loading ? '...' : statsData.totalPatients,
      icon: <People />,
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981, #34d399)',
      bgGradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(52, 211, 153, 0.05))',
    },
    {
      title: 'Bajarilgan',
      value: loading ? '...' : statsData.completedAppointments,
      icon: <CheckCircle />,
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
      bgGradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(167, 139, 250, 0.05))',
    },
    {
      title: 'Bekor qilingan',
      value: loading ? '...' : statsData.cancelledAppointments,
      icon: <Cancel />,
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, #ef4444, #f87171)',
      bgGradient: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(248, 113, 113, 0.05))',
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
          Shifokor Paneli
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3,
            mb: 3,
          }}
        >
          {stats.map((stat, index) => (
            <Card
              key={stat.title}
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
              Bugungi navbatlar
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(ROUTES.DOCTOR_APPOINTMENTS)}
              sx={{
                px: 4,
                py: 1.4,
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
              Barchasini ko'rish
            </Button>
          </Box>
        </Paper>
      </Box>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
