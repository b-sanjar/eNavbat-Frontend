import React from 'react';
import { Box, Button, Chip, Stack, Card, CardContent, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button as MuiButton, IconButton } from '@mui/material';
import { CalendarMonth, Add, Delete } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../components/common/PageLayout';
import { ROUTES } from '../../constants/config';
import appointmentService from '../../services/appointment.service';
import authService from '../../services/auth.service';
import type { Appointment } from '../../types';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const PatientAppointments: React.FC = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [selected, setSelected] = React.useState<Appointment | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadAppointments = async () => {
      const user = authService.getUser();
      if (!user?.id) {
        setAppointments([]);
        return;
      }
      try {
        const data = await appointmentService.getPatientAppointments(user.id);
        setAppointments(data.filter((item) => ['pending', 'confirmed'].includes(item.status)));
      } catch {
        setAppointments([]);
      }
    };
    loadAppointments();
  }, []);

  const deleteAppointmentById = async (appointmentId: string) => {
    setDeletingId(appointmentId);
    try {
      await appointmentService.deleteAppointment(appointmentId);
      setAppointments((prev) => prev.filter((item) => item.id !== appointmentId));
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
      title="Navbatlarim"
      subtitle="Barcha yozilgan navbatlaringiz va ularning holati."
      action={
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate(ROUTES.PATIENT_NEW_APPOINTMENT)}
        >
          Yangi navbat olish
        </Button>
      }
    >
      <Stack spacing={2}>
        {appointments.map((appointment) => {
          const statusMap: Record<string, { label: string; color: 'success' | 'warning' | 'error' | 'info' }> = {
            confirmed: { label: 'Tasdiqlangan', color: 'success' },
            pending: { label: 'Kutilmoqda', color: 'warning' },
            cancelled: { label: 'Bekor qilindi', color: 'error' },
            completed: { label: 'Bajarildi', color: 'success' },
            no_show: { label: 'Kelmagan', color: 'info' },
          };
          const status = statusMap[appointment.status] ?? { label: appointment.status, color: 'info' };
          return (
            <Card key={appointment.id} variant="outlined" onClick={() => setSelected(appointment)} sx={{ cursor: 'pointer' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Typography variant="h6">{`Dr. ${appointment.doctor?.firstName ?? ''} ${appointment.doctor?.lastName ?? ''}`.trim()}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {appointment.doctor?.specialization ?? '—'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Chip icon={<CalendarMonth />} label={`${appointment.date} ${appointment.time}`} />
                    <Chip label={status.label} color={status.color} />
                    <IconButton
                      color="error"
                      size="small"
                      onClick={(event) => {
                        event.stopPropagation();
                        void deleteAppointmentById(appointment.id);
                      }}
                      disabled={deletingId === appointment.id}
                      aria-label="Navbatni o‘chirish"
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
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
          <MuiButton
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={!selected || deletingId === selected?.id}
          >
            O‘chirish
          </MuiButton>
          <MuiButton onClick={() => setSelected(null)} variant="outlined">Yopish</MuiButton>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default PatientAppointments;
