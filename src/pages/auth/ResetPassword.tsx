import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Link,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { CheckCircle, Visibility, VisibilityOff } from '@mui/icons-material';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import authService from '../../services/auth.service';
import { ROUTES } from '../../constants/config';
import { notifyError, notifySuccess } from '../../utils/toast';

const MIN_PASSWORD_LENGTH = 6;
const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [linkInvalid, setLinkInvalid] = useState(!TOKEN_PATTERN.test(token));
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const tooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirmPassword.length > 0 && confirmPassword !== password;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH || password !== confirmPassword) {
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      setDone(true);
      notifySuccess('Parol yangilandi');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        setLinkInvalid(true);
      } else {
        const message = "Parol saqlanmadi. Internetni tekshirib, qayta urinib ko'ring.";
        setError(message);
        notifyError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (done) {
      return (
        <Box sx={{ textAlign: 'center', mt: 2 }}>
          <CheckCircle color="success" sx={{ fontSize: 56, mb: 1 }} />
          <Typography sx={{ mb: 3 }}>Yangi parolingiz saqlandi. Endi u bilan tizimga kiring.</Typography>
          <Button variant="contained" component={RouterLink} to={ROUTES.LOGIN}>
            Tizimga kirish
          </Button>
        </Box>
      );
    }

    if (linkInvalid) {
      return (
        <Box sx={{ mt: 2 }}>
          <Alert severity="warning" sx={{ mb: 3 }}>
            Bu havola yaroqsiz yoki muddati o'tgan. Havola 30 daqiqa amal qiladi va faqat bir marta ishlaydi.
          </Alert>
          <Button variant="contained" component={RouterLink} to={ROUTES.FORGOT_PASSWORD}>
            Yangi havola so'rash
          </Button>
        </Box>
      );
    }

    return (
      <>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Kamida {MIN_PASSWORD_LENGTH} belgidan iborat yangi parol kiriting.
        </Typography>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2, mt: 2 }}>
          <TextField
            label="Yangi parol"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={tooShort}
            helperText={tooShort ? `Kamida ${MIN_PASSWORD_LENGTH} belgi kerak` : ' '}
            required
            fullWidth
            autoFocus
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                    onClick={() => setShowPassword((value) => !value)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Parolni takrorlang"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={mismatch}
            helperText={mismatch ? 'Parollar bir xil emas' : ' '}
            required
            fullWidth
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading || password.length < MIN_PASSWORD_LENGTH || password !== confirmPassword}
          >
            {loading ? 'Saqlanmoqda...' : 'Parolni saqlash'}
          </Button>
        </Box>
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover">
            Kirish sahifasiga qaytish
          </Link>
        </Box>
      </>
    );
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" component="h1" fontWeight={700} gutterBottom>
          Yangi parol o'rnatish
        </Typography>
        {renderContent()}
      </Paper>
    </Container>
  );
};

export default ResetPassword;
