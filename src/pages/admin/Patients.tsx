import React from 'react';
import { Stack, Card, CardContent, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Divider, TextField } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import userService from '../../services/user.service';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const MIN_PASSWORD_LENGTH = 6;

const AdminPatients: React.FC = () => {
  const [patients, setPatients] = React.useState<Array<{ id: string; name: string; phone: string; email: string; gender?: string; dateOfBirth?: string }>>([]);
  const [selected, setSelected] = React.useState<typeof patients[number] | null>(null);
  const [newPassword, setNewPassword] = React.useState('');
  const [savingPassword, setSavingPassword] = React.useState(false);

  const closeDialog = () => {
    setSelected(null);
    setNewPassword('');
  };

  const handleSetPassword = async () => {
    if (!selected || newPassword.length < MIN_PASSWORD_LENGTH) {
      return;
    }
    setSavingPassword(true);
    try {
      await userService.setPassword(selected.id, newPassword);
      notifySuccess(`${selected.name} uchun yangi parol saqlandi`);
      setNewPassword('');
    } catch (err) {
      notifyError(getErrorMessage(err, 'Parol saqlanmadi'));
    } finally {
      setSavingPassword(false);
    }
  };

  const passwordTooShort = newPassword.length > 0 && newPassword.length < MIN_PASSWORD_LENGTH;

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

      <Dialog open={Boolean(selected)} onClose={closeDialog} fullWidth maxWidth="sm">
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
            <Divider sx={{ my: 2.5 }} />
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Yangi parol o'rnatish
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Bemor parolini unutgan bo'lsa, yangisini kiriting va unga ayting.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <TextField
                label="Yangi parol"
                size="small"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                error={passwordTooShort}
                helperText={passwordTooShort ? `Kamida ${MIN_PASSWORD_LENGTH} belgi kerak` : ' '}
                fullWidth
              />
              <Button
                variant="contained"
                onClick={handleSetPassword}
                disabled={savingPassword || newPassword.length < MIN_PASSWORD_LENGTH}
                sx={{ whiteSpace: 'nowrap' }}
              >
                {savingPassword ? 'Saqlanmoqda...' : 'Saqlash'}
              </Button>
            </Box>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={closeDialog} variant="outlined">Yopish</Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default AdminPatients;
