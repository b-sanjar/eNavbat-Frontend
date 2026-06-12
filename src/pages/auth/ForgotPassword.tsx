import React, { useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Box, Alert } from '@mui/material';
import authService from '../../services/auth.service';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const response = await authService.forgotPassword(email);
      setMessage(response.message);
      notifySuccess(response.message || 'Tiklash havolasi yuborildi');
      if (response.token) {
        setResetToken(response.token);
      }
    } catch (err) {
      const message = getErrorMessage(err, "So'rov yuborishda xatolik yuz berdi");
      setError(message);
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      await authService.resetPassword(resetToken, newPassword);
      setMessage('Parol muvaffaqiyatli yangilandi');
      notifySuccess('Parol muvaffaqiyatli yangilandi');
      setNewPassword('');
    } catch (err) {
      const message = getErrorMessage(err, "Parolni yangilashda xatolik yuz berdi");
      setError(message);
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Parolni tiklash
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Email manzilingizni kiriting, biz sizga tiklash havolasini yuboramiz.
        </Typography>
        {message && <Alert severity="success" sx={{ mt: 2 }}>{message}</Alert>}
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2, mt: 2 }}>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
          />
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            Tiklash havolasini yuborish
          </Button>
        </Box>
        <Box component="form" onSubmit={handleResetSubmit} sx={{ display: 'grid', gap: 2, mt: 3 }}>
          <TextField
            label="Reset token"
            value={resetToken}
            onChange={(e) => setResetToken(e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Yangi parol"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            fullWidth
          />
          <Button type="submit" variant="outlined" size="large" disabled={loading}>
            Parolni yangilash
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default ForgotPassword;
