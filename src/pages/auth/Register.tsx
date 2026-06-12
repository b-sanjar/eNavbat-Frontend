import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link,
  Alert,
  MenuItem,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials, setLoading } from '../../store/authSlice';
import authService from '../../services/auth.service';
import { USER_ROLES } from '../../types';
import type { RegisterData } from '../../types';
import { ROUTES } from '../../constants/config';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [formData, setFormData] = useState<RegisterData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: USER_ROLES.PATIENT,
    dateOfBirth: '',
    gender: 'male',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== confirmPassword) {
      const message = 'Parollar bir xil emas';
      setError(message);
      notifyError(message);
      return;
    }

    dispatch(setLoading(true));

    try {
      const response = await authService.register(formData);
      dispatch(setCredentials({ user: response.user, token: response.token }));
      notifySuccess('Ro‘yxatdan o‘tish muvaffaqiyatli');
      const roleRoutes: Record<string, string> = {
        [USER_ROLES.PATIENT]: ROUTES.PATIENT_DASHBOARD,
        [USER_ROLES.DOCTOR]: ROUTES.DOCTOR_DASHBOARD,
        [USER_ROLES.ADMIN]: ROUTES.ADMIN_DASHBOARD,
        [USER_ROLES.RECEPTION]: ROUTES.RECEPTION_DASHBOARD,
      };
      navigate(roleRoutes[response.user.role] ?? ROUTES.LOGIN);
    } catch (err) {
      const message = getErrorMessage(err, "Ro'yxatdan o'tishda xatolik yuz berdi");
      setError(message);
      notifyError(message);
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Ro'yxatdan o'tish
          </Typography>
          <Typography variant="body2" color="text.secondary">
            eNavbat-Puls tizimiga qo'shiling
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Ism"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <TextField
                fullWidth
                label="Familiya"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <TextField
                fullWidth
                label="Telefon"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="+998 90 123 45 67"
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Tug'ilgan sana"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth
                select
                label="Jins"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <MenuItem value="male">Erkak</MenuItem>
                <MenuItem value="female">Ayol</MenuItem>
              </TextField>
            </Box>

            <TextField
              fullWidth
              label="Parol"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Parolni tasdiqlash"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            sx={{ mt: 3, mb: 2 }}
          >
            Ro'yxatdan o'tish
          </Button>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2">
              Akkauntingiz bormi?{' '}
              <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover">
                Kirish
              </Link>
            </Typography>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default Register;
