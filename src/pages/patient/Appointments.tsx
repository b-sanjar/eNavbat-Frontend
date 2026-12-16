import React from 'react';
import { Box, Button, Chip, Stack, Card, CardContent, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button as MuiButton } from '@mui/material';
import { CalendarMonth, Add } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../components/common/PageLayout';
import { ROUTES } from '../../constants/config';
import appointmentService from '../../services/appointment.service';
import authService from '../../services/auth.service';
import AppointmentStatusActions from '../../components/appointments/AppointmentStatusActions';
import { getStatusMeta } from '../../constants/appointmentStatus';
import type { Appointment } from '../../types';

const PatientAppointments: React.FC = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [selected, setSelected] = React.useState<Appointment | null>(null);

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
          const status = getStatusMeta(appointment.status);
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
              <Typography variant="subtitle2">Holat: <strong>{getStatusMeta(selected.status).label}</strong></Typography>
              <Typography variant="subtitle2">Izoh: <strong>{selected.notes ?? '—'}</strong></Typography>
            </Box>
            <AppointmentStatusActions
              appointment={selected}
              mode="patient"
              onChanged={(updated) => {
                // Cancelled visits move to the history page.
                setAppointments((prev) => prev.filter((item) => item.id !== updated.id));
                setSelected(null);
              }}
            />
          </DialogContent>
        )}
        <DialogActions>
          <MuiButton onClick={() => setSelected(null)} variant="outlined">Yopish</MuiButton>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default PatientAppointments;
