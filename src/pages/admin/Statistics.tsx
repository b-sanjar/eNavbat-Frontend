import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import statsService from '../../services/stats.service';

const AdminStatistics: React.FC = () => {
  const [statsData, setStatsData] = React.useState({
    totalAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    monthlyRevenue: 0,
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await statsService.getAdminStats();
        setStatsData({
          totalAppointments: data.totalAppointments ?? 0,
          completedAppointments: data.completedAppointments ?? 0,
          cancelledAppointments: data.cancelledAppointments ?? 0,
          monthlyRevenue: data.monthlyRevenue ?? 0,
        });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const stats = [
    { title: 'Jami navbatlar', value: loading ? '...' : statsData.totalAppointments },
    { title: 'Bajarilgan navbatlar', value: loading ? '...' : statsData.completedAppointments },
    { title: 'Bekor qilingan', value: loading ? '...' : statsData.cancelledAppointments },
    { title: 'Oylik daromad', value: loading ? '...' : `${new Intl.NumberFormat('uz-UZ').format(statsData.monthlyRevenue)} soʻm` },
  ];

  return (
    <PageLayout title="Statistika" subtitle="Tizim ko'rsatkichlari va hisobotlar.">
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' } }}>
        {stats.map((stat) => (
          <Card key={stat.title} variant="outlined">
            <CardContent>
              <Typography variant="h5" fontWeight={700}>
                {stat.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stat.title}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </PageLayout>
  );
};

export default AdminStatistics;
