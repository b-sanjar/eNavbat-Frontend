import React from 'react';
import { Box, Card, CardContent, TextField, Button, Alert } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import settingsService from '../../services/settings.service';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const AdminSettings: React.FC = () => {
  const [formData, setFormData] = React.useState({
    clinicName: '',
    phone: '',
    email: '',
    address: '',
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await settingsService.getSettings();
        setFormData({
          clinicName: data.clinicName,
          phone: data.phone,
          email: data.email,
          address: data.address,
        });
      } catch {
        setFormData({ clinicName: '', phone: '', email: '', address: '' });
      }
    };
    loadSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      await settingsService.updateSettings(formData);
      notifySuccess('Sozlamalar saqlandi');
    } catch (err) {
      const message = getErrorMessage(err, 'Sozlamalarni saqlashda xatolik yuz berdi');
      setError(message);
      notifyError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout title="Sozlamalar" subtitle="Klinika va tizim sozlamalari."
      action={<Button variant="contained" onClick={handleSave} disabled={saving}>{saving ? 'Saqlanmoqda...' : 'Saqlash'}</Button>}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card>
        <CardContent>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <TextField label="Klinika nomi" name="clinicName" value={formData.clinicName} onChange={handleChange} />
            <TextField label="Telefon" name="phone" value={formData.phone} onChange={handleChange} />
            <TextField label="Email" name="email" value={formData.email} onChange={handleChange} />
            <TextField label="Manzil" name="address" value={formData.address} onChange={handleChange} />
          </Box>
        </CardContent>
      </Card>
    </PageLayout>
  );
};

export default AdminSettings;
