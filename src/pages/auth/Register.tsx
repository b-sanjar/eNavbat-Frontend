import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { ROUTES } from '../../constants/config';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';
import { registerSchema, type RegisterForm } from '../../validation/forms';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: 'male',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterForm) => {
    const { firstName, lastName, email, phone, gender, password, dateOfBirth } = values;
    setError('');
    dispatch(setLoading(true));

    try {
      const response = await authService.register({
        firstName,
        lastName,
        email,
        phone,
        gender,
        password,
        role: USER_ROLES.PATIENT,
        ...(dateOfBirth ? { dateOfBirth } : {}),
      });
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

  /** Props that connect a text field to the form and show its error under it. */
  const field = (name: keyof RegisterForm) => {
    // MUI wants the input's ref on inputRef, not on the outer element.
    const { ref, ...rest } = register(name);
    return { ...rest, inputRef: ref, error: Boolean(errors[name]), helperText: errors[name]?.message ?? ' ' };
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

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Ism"
                {...field('firstName')}
                required
              />
              <TextField
                fullWidth
                label="Familiya"
                {...field('lastName')}
                required
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Email"
                {...field('email')}
                type="email"
                autoComplete="email"
                required
              />
              <TextField
                fullWidth
                label="Telefon"
                {...field('phone')}
                required
                placeholder="+998 90 123 45 67"
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Tug'ilgan sana"
                {...field('dateOfBirth')}
                type="date"
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth
                select
                label="Jins"
                defaultValue="male"
                {...field('gender')}
              >
                <MenuItem value="male">Erkak</MenuItem>
                <MenuItem value="female">Ayol</MenuItem>
              </TextField>
            </Box>

            <TextField
              fullWidth
              label="Parol"
              {...field('password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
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
              autoComplete="new-password"
              {...field('confirmPassword')}
              required
            />
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={isSubmitting}
            sx={{ mt: 3, mb: 2 }}
          >
            {isSubmitting ? 'Yuborilmoqda...' : "Ro'yxatdan o'tish"}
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
