import React from 'react';
import { Stack, Card, CardContent, Typography, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, IconButton } from '@mui/material';
import { Delete } from '@mui/icons-material';
import PageLayout from '../../components/common/PageLayout';
import appointmentService from '../../services/appointment.service';
import type { Appointment } from '../../types';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const ReceptionQueue: React.FC = () => {
  const [queue, setQueue] = React.useState<Appointment[]>([]);
  const [selected, setSelected] = React.useState<Appointment | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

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

  const deleteAppointmentById = async (appointmentId: string) => {
    setDeletingId(appointmentId);
    try {
      await appointmentService.deleteAppointment(appointmentId);
      setQueue((prev) => prev.filter((item) => item.id !== appointmentId));
      if (selected?.id === appointmentId) {
        setSelected(null);
      }
      notifySuccess('Navbat o‘chirildi');
    } catch (err) {
      notifyError(getErrorMessage(err, 'Navbatni o‘chirishda xatolik yuz berdi'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    await deleteAppointmentById(selected.id);
  };

  return (
    <PageLayout title="Navbatlar" subtitle="Registratura navbatlari real-time holatda.">
      <Stack spacing={2}>
        {queue.map((item, index) => {
          const statusMap: Record<string, { label: string; color: 'warning' | 'success' | 'error' | 'info' }> = {
            pending: { label: 'Kutilmoqda', color: 'warning' },
            confirmed: { label: 'Qabulda', color: 'success' },
            completed: { label: 'Bajarildi', color: 'success' },
            cancelled: { label: 'Bekor qilindi', color: 'error' },
            no_show: { label: 'Kelmagan', color: 'info' },
          };
          const status = statusMap[item.status] ?? { label: item.status, color: 'info' };
          return (
            <Card key={item.id} variant="outlined" onClick={() => setSelected(item)} sx={{ cursor: 'pointer' }}>
              <CardContent sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <Typography variant="h6">A-{index + 1} • {`${item.patient?.firstName ?? 'Bemor'} ${item.patient?.lastName ?? ''}`.trim()}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip label={status.label} color={status.color} />
                  <IconButton
                    color="error"
                    size="small"
                    onClick={(event) => {
                      event.stopPropagation();
                      void deleteAppointmentById(item.id);
                    }}
                    disabled={deletingId === item.id}
                    aria-label="Navbatni o‘chirish"
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Stack>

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
              <Typography variant="subtitle2">Izoh: <strong>{selected.notes ?? '—'}</strong></Typography>
            </Box>
          </DialogContent>
        )}
        <DialogActions>
          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={!selected || deletingId === selected?.id}
          >
            O‘chirish
          </Button>
          <Button onClick={() => setSelected(null)} variant="outlined">Yopish</Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default ReceptionQueue;
