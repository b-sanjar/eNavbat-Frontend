import React, { useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Box, Alert, Link } from '@mui/material';
import { MarkEmailRead } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import authService from '../../services/auth.service';
import { ROUTES } from '../../constants/config';
import { notifyError } from '../../utils/toast';

const describeError = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    if (err.response?.status === 503) {
      return "Parolni email orqali tiklash hozircha ishlamayapti. Iltimos, klinika bilan bog'laning.";
    }
    if (err.response?.status === 400) {
      return "Email manzilini to'g'ri kiriting.";
    }
  }
  return "So'rov yuborilmadi. Internetni tekshirib, qayta urinib ko'ring.";
};

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      setSentTo(email.trim());
    } catch (err) {
      const message = describeError(err);
      setError(message);
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" component="h1" fontWeight={700} gutterBottom>
          Parolni tiklash
        </Typography>

        {sentTo ? (
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <MarkEmailRead color="primary" sx={{ fontSize: 56, mb: 1 }} />
            <Typography gutterBottom>
              Agar <strong>{sentTo}</strong> bilan hisob ochilgan bo'lsa, unga parolni tiklash havolasi yuborildi.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Havola 30 daqiqa amal qiladi. Xat kelmasa, "Spam" papkasini ham tekshiring.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button variant="outlined" onClick={() => setSentTo('')}>
                Boshqa email kiritish
              </Button>
              <Button variant="contained" component={RouterLink} to={ROUTES.LOGIN}>
                Kirish sahifasiga qaytish
              </Button>
            </Box>
          </Box>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Hisobingiz emailini kiriting. Biz unga yangi parol o'rnatish havolasini yuboramiz.
            </Typography>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2, mt: 2 }}>
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
                autoFocus
              />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? 'Yuborilmoqda...' : 'Havolani yuborish'}
              </Button>
            </Box>
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover">
                Kirish sahifasiga qaytish
              </Link>
            </Box>
          </>
        )}
      </Paper>
    </Container>
  );
};

export default ForgotPassword;
