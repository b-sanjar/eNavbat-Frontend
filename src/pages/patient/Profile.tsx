import React from 'react';
import { Box, Card, CardContent, TextField, Button, Alert } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import authService from '../../services/auth.service';
import userService from '../../services/user.service';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const PatientProfile: React.FC = () => {
  const [formData, setFormData] = React.useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const loadProfile = async () => {
      const user = authService.getUser();
      if (!user?.id) return;
      const data = await userService.getUserById(user.id);
      setFormData({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth ?? '',
      });
    };
    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    setError('');
    const user = authService.getUser();
    if (!user?.id) return;
    setSaving(true);
    try {
      await userService.updateUser(user.id, formData);
      notifySuccess('Profil yangilandi');
    } catch (err) {
      const message = getErrorMessage(err, "Maʼlumotlarni saqlashda xatolik yuz berdi");
      setError(message);
      notifyError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout
      title="Profil"
      subtitle="Shaxsiy ma'lumotlaringizni yangilang."
      action={<Button variant="contained" onClick={handleSave} disabled={saving}>{saving ? 'Saqlanmoqda...' : 'Saqlash'}</Button>}
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card>
        <CardContent>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <TextField label="Ism" name="firstName" value={formData.firstName} onChange={handleChange} />
            <TextField label="Familiya" name="lastName" value={formData.lastName} onChange={handleChange} />
            <TextField label="Email" name="email" value={formData.email} onChange={handleChange} />
            <TextField label="Telefon" name="phone" value={formData.phone} onChange={handleChange} />
            <TextField label="Tug'ilgan sana" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} InputLabelProps={{ shrink: true }} />
          </Box>
        </CardContent>
      </Card>
    </PageLayout>
  );
};

export default PatientProfile;
