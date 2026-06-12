import React from 'react';
import { Box, Card, CardContent, Typography, Chip, useTheme, alpha, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import appointmentService from '../../services/appointment.service';
import type { Appointment } from '../../types';

const ReceptionDisplay: React.FC = () => {
  const theme = useTheme();
  const [queue, setQueue] = React.useState<Appointment[]>([]);
  const [selected, setSelected] = React.useState<Appointment | null>(null);

  React.useEffect(() => {
    const loadQueue = async () => {
      try {
        const data = await appointmentService.getTodayAppointments();
        setQueue(data);
      } catch {
        setQueue([]);
      }
    };
    loadQueue();
  }, []);
  return (
    <PageLayout title="Elektron tablon" subtitle="Ekranda ko'rsatiladigan navbatlar.">
      <Card>
        <CardContent>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
            {queue.map((item, index) => (
              <Box
                key={item.id}
                onClick={() => setSelected(item)}
                sx={{
                  p: 3,
                  textAlign: 'center',
                  borderRadius: 2,
                  backgroundColor: theme.palette.mode === 'dark'
                    ? alpha('#1f2937', 0.7)
                    : alpha('#e6f0ff', 0.9),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
                  cursor: 'pointer',
                }}
              >
                <Typography variant="h3" fontWeight={700}>
                  A-{index + 1}
                </Typography>
                {(() => {
                  const statusMap: Record<string, { label: string; color: 'warning' | 'success' | 'error' | 'info' }> = {
                    pending: { label: 'Kutilmoqda', color: 'warning' },
                    confirmed: { label: 'Qabulga kiring', color: 'success' },
                    completed: { label: 'Bajarildi', color: 'success' },
                    cancelled: { label: 'Bekor qilindi', color: 'error' },
                    no_show: { label: 'Kelmagan', color: 'info' },
                  };
                  const status = statusMap[item.status] ?? { label: item.status, color: 'info' };
                  return <Chip label={status.label} color={status.color} sx={{ mt: 1 }} />;
                })()}
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Navbat tafsilotlari</DialogTitle>
        {selected && (
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 1.5 }}>
              <Typography variant="subtitle2">Bemor: <strong>{selected.patient?.firstName} {selected.patient?.lastName}</strong></Typography>
              <Typography variant="subtitle2">Telefon: <strong>{selected.patient?.phone ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Shifokor: <strong>{selected.doctor?.firstName} {selected.doctor?.lastName}</strong></Typography>
              <Typography variant="subtitle2">Bo'lim: <strong>{selected.department?.name ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Sana: <strong>{selected.date}</strong></Typography>
              <Typography variant="subtitle2">Vaqt: <strong>{selected.time}</strong></Typography>
              <Typography variant="subtitle2">Status: <strong>{selected.status}</strong></Typography>
            </Box>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setSelected(null)} variant="outlined">Yopish</Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default ReceptionDisplay;
