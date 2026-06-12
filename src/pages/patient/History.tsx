import React from 'react';
import { Stack, Card, CardContent, Typography, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, IconButton } from '@mui/material';
import { Delete } from '@mui/icons-material';
import PageLayout from '../../components/common/PageLayout';
import appointmentService from '../../services/appointment.service';
import authService from '../../services/auth.service';
import type { Appointment } from '../../types';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const PatientHistory: React.FC = () => {
  const [history, setHistory] = React.useState<Appointment[]>([]);
  const [selected, setSelected] = React.useState<Appointment | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadHistory = async () => {
      const user = authService.getUser();
      if (!user?.id) {
        setHistory([]);
        return;
      }
      try {
        const data = await appointmentService.getPatientAppointments(user.id);
        setHistory(data.filter((item) => ['completed', 'cancelled', 'no_show'].includes(item.status)));
      } catch {
        setHistory([]);
      }
    };
    loadHistory();
  }, []);

  const deleteAppointmentById = async (appointmentId: string) => {
    setDeletingId(appointmentId);
    try {
      await appointmentService.deleteAppointment(appointmentId);
      setHistory((prev) => prev.filter((item) => item.id !== appointmentId));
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
    <PageLayout
      title="Navbatlar tarixi"
      subtitle="O'tgan navbatlaringiz va holatlari."
    >
      <Stack spacing={2}>
        {history.map((item) => {
          const statusMap: Record<string, { label: string; color: 'success' | 'error' | 'info' }> = {
            completed: { label: 'Bajarildi', color: 'success' },
            cancelled: { label: 'Bekor qilindi', color: 'error' },
            no_show: { label: 'Kelmagan', color: 'info' },
          };
          const status = statusMap[item.status] ?? { label: item.status, color: 'info' };
          return (
            <Card key={item.id} variant="outlined" onClick={() => setSelected(item)} sx={{ cursor: 'pointer' }}>
              <CardContent sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h6">{`Dr. ${item.doctor?.firstName ?? ''} ${item.doctor?.lastName ?? ''}`.trim()}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Chip label={`${item.date} • ${status.label}`} color={status.color} />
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
              <Typography variant="subtitle2">Shifokor: <strong>{selected.doctor?.firstName} {selected.doctor?.lastName}</strong></Typography>
              <Typography variant="subtitle2">Mutaxassislik: <strong>{selected.doctor?.specialization ?? '—'}</strong></Typography>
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

export default PatientHistory;
