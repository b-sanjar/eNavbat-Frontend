import React from 'react';
import { Stack, Card, CardContent, Typography, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import appointmentService from '../../services/appointment.service';
import doctorService from '../../services/doctor.service';
import authService from '../../services/auth.service';

const DoctorPatients: React.FC = () => {
  const [patients, setPatients] = React.useState<Array<{ id: string; name: string; status: string; color: 'success' | 'info'; phone?: string; email?: string; gender?: string; dateOfBirth?: string }>>([]);
  const [selected, setSelected] = React.useState<typeof patients[number] | null>(null);

  React.useEffect(() => {
    const loadPatients = async () => {
      const user = authService.getUser();
      if (!user?.id) {
        setPatients([]);
        return;
      }
      try {
        const doctorProfile = await doctorService.getDoctorByUser(user.id);
        const data = await appointmentService.getDoctorAppointments(doctorProfile.id);
        const counts = new Map<string, { name: string; total: number; phone?: string; email?: string; gender?: string; dateOfBirth?: string }>();
        data.forEach((item) => {
          const patientId = item.patientId;
          const name = `${item.patient?.firstName ?? 'Bemor'} ${item.patient?.lastName ?? ''}`.trim();
          const current = counts.get(patientId) ?? {
            name,
            total: 0,
            phone: item.patient?.phone,
            email: item.patient?.email,
            gender: item.patient?.gender,
            dateOfBirth: item.patient?.dateOfBirth,
          };
          counts.set(patientId, {
            ...current,
            total: current.total + 1,
          });
        });
        setPatients(
          Array.from(counts.entries()).map(([id, info]) => ({
            id,
            name: info.name,
            status: info.total > 1 ? 'Doimiy' : 'Yangi',
            color: info.total > 1 ? 'success' : 'info',
            phone: info.phone,
            email: info.email,
            gender: info.gender,
            dateOfBirth: info.dateOfBirth,
          }))
        );
      } catch {
        setPatients([]);
      }
    };
    loadPatients();
  }, []);

  return (
    <PageLayout title="Bemorlar" subtitle="Sizning bemorlaringiz ro'yxati.">
      <Stack spacing={2}>
        {patients.map((patient) => (
          <Card key={patient.id} variant="outlined" onClick={() => setSelected(patient)} sx={{ cursor: 'pointer' }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Typography variant="h6">{patient.name}</Typography>
              <Chip label={patient.status} color={patient.color} />
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Bemor tafsilotlari</DialogTitle>
        {selected && (
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 1.5 }}>
              <Typography variant="subtitle2">Ism: <strong>{selected.name}</strong></Typography>
              <Typography variant="subtitle2">Telefon: <strong>{selected.phone ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Email: <strong>{selected.email ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Tug‘ilgan sana: <strong>{selected.dateOfBirth ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Jins: <strong>{selected.gender ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Holat: <strong>{selected.status}</strong></Typography>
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

export default DoctorPatients;
