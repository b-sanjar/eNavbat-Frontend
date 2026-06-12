import React from 'react';
import { Stack, Card, CardContent, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import userService from '../../services/user.service';

const AdminPatients: React.FC = () => {
  const [patients, setPatients] = React.useState<Array<{ id: string; name: string; phone: string; email: string; gender?: string; dateOfBirth?: string }>>([]);
  const [selected, setSelected] = React.useState<typeof patients[number] | null>(null);

  React.useEffect(() => {
    const loadPatients = async () => {
      try {
        const data = await userService.getUsers('patient');
        setPatients(
          data.map((patient) => ({
            id: patient.id,
            name: `${patient.firstName} ${patient.lastName}`,
            phone: patient.phone,
            email: patient.email,
            gender: patient.gender,
            dateOfBirth: patient.dateOfBirth,
          }))
        );
      } catch {
        setPatients([]);
      }
    };
    loadPatients();
  }, []);

  return (
    <PageLayout title="Bemorlar" subtitle="Barcha ro'yxatdan o'tgan bemorlar.">
      <Stack spacing={2}>
        {patients.map((patient) => (
          <Card key={patient.id} variant="outlined" onClick={() => setSelected(patient)} sx={{ cursor: 'pointer' }}>
            <CardContent>
              <Typography variant="h6">{patient.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {patient.phone}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Bemor ma'lumotlari</DialogTitle>
        {selected && (
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 1.5 }}>
              <Typography variant="subtitle2">Ism: <strong>{selected.name}</strong></Typography>
              <Typography variant="subtitle2">Telefon: <strong>{selected.phone}</strong></Typography>
              <Typography variant="subtitle2">Email: <strong>{selected.email}</strong></Typography>
              <Typography variant="subtitle2">Tug‘ilgan sana: <strong>{selected.dateOfBirth ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Jins: <strong>{selected.gender ?? '—'}</strong></Typography>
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

export default AdminPatients;
