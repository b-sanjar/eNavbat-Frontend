import React, { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Link, Alert, InputAdornment, IconButton, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Visibility, VisibilityOff, LocalHospital, AutoAwesome, Login as LoginIcon } from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '../../hooks/redux';
import { setCredentials, setLoading } from '../../store/authSlice';
import authService from '../../services/auth.service';
import { ROUTES } from '../../constants/config';
import { USER_ROLES } from '../../types';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';
import { loginSchema, type LoginForm } from '../../validation/forms';

const Login: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), mode: 'onTouched', defaultValues: { email: '', password: '' } });

  /** Props that connect a text field to the form and show its error under it. */
  const field = (name: keyof LoginForm) => {
    const { ref, ...rest } = register(name);
    return { ...rest, inputRef: ref, error: Boolean(errors[name]), helperText: errors[name]?.message };
  };

  const onSubmit = async (credentials: LoginForm) => {
    setError('');
    dispatch(setLoading(true));
    try {
      const response = await authService.login(credentials);
      dispatch(setCredentials({ user: response.user, token: response.token }));
      notifySuccess('Tizimga muvaffaqiyatli kirdingiz');
      const roleRoutes: Record<string, string> = {
        [USER_ROLES.PATIENT]: ROUTES.PATIENT_DASHBOARD,
        [USER_ROLES.DOCTOR]: ROUTES.DOCTOR_DASHBOARD,
        [USER_ROLES.ADMIN]: ROUTES.ADMIN_DASHBOARD,
        [USER_ROLES.RECEPTION]: ROUTES.RECEPTION_DASHBOARD,
      };
      navigate(roleRoutes[response.user.role] ?? ROUTES.LOGIN);
    } catch (err) {
      const message = getErrorMessage(err, 'Email yoki parol notogri');
      setError(message);
      notifyError(message);
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', background: theme.palette.mode === 'dark' ? 'linear-gradient(135deg, #0b1220 0%, #1a1f35 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)', '&::before': { content: '""', position: 'absolute', top: '-10%', right: '-10%', width: '50%', height: '50%', borderRadius: '50%', background: alpha(theme.palette.primary.main, 0.15), filter: 'blur(80px)', animation: 'softFloat 8s ease-in-out infinite' }, '&::after': { content: '""', position: 'absolute', bottom: '-15%', left: '-10%', width: '60%', height: '60%', borderRadius: '50%', background: alpha(theme.palette.secondary.main, 0.12), filter: 'blur(90px)', animation: 'softFloat 10s ease-in-out infinite reverse' } }}>
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper elevation={0} className="scale-in" sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, background: theme.palette.mode === 'dark' ? alpha('#0b1220', 0.85) : alpha('#ffffff', 0.95), backdropFilter: 'blur(20px)', border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`, boxShadow: theme.palette.mode === 'dark' ? '0 30px 60px rgba(0, 0, 0, 0.5)' : '0 30px 60px rgba(0, 0, 0, 0.12)' }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{ width: 80, height: 80, borderRadius: '20px', background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`, display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3, boxShadow: `0 15px 35px ${alpha(theme.palette.primary.main, 0.35)}`, animation: 'softFloat 4s ease-in-out infinite' }}>
              <LocalHospital sx={{ fontSize: 48, color: '#fff' }} />
            </Box>
            <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 900, background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', mb: 1 }}>eNavbat-Puls</Typography>
            <Typography variant="h6" sx={{ color: theme.palette.text.secondary, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}><AutoAwesome sx={{ fontSize: 20, color: theme.palette.primary.main }} />Tizimga xush kelibsiz</Typography>
          </Box>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2, animation: 'scaleIn 0.3s ease' }}>{error}</Alert>}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField fullWidth label="Email" {...field('email')} type="email" autoComplete="email" required sx={{ mb: 2.5, '& .MuiOutlinedInput-root': { borderRadius: 2, transition: 'all 0.3s ease', '&:hover': { transform: 'translateY(-2px)' }, '&.Mui-focused': { transform: 'translateY(-2px)', boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.2)}` } } }} />
            <TextField fullWidth label="Parol" {...field('password')} type={showPassword ? 'text' : 'password'} autoComplete="current-password" required InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end" aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}>{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>) }} sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 2, transition: 'all 0.3s ease', '&:hover': { transform: 'translateY(-2px)' }, '&.Mui-focused': { transform: 'translateY(-2px)', boxShadow: `0 8px 20px ${alpha(theme.palette.primary.main, 0.2)}` } } }} />
            <Button type="submit" fullWidth variant="contained" size="large" startIcon={<LoginIcon />} disabled={isSubmitting} sx={{ py: 1.8, borderRadius: 2, fontSize: '1.05rem', fontWeight: 700, textTransform: 'none', background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`, boxShadow: `0 12px 30px ${alpha(theme.palette.primary.main, 0.35)}`, transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)', '&:hover': { transform: 'translateY(-3px) scale(1.02)', boxShadow: `0 16px 40px ${alpha(theme.palette.primary.main, 0.45)}` } }}>{isSubmitting ? 'Kirilmoqda...' : 'Tizimga kirish'}</Button>
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Parolni unutdingizmi? Klinika administratoriga murojaat qiling, u yangi parol o'rnatib beradi.
              </Typography>
            </Box>
            <Box sx={{ mt: 2.5, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Hisobingiz yo'qmi?{' '}
                <Link
                  component={RouterLink}
                  to={ROUTES.REGISTER}
                  sx={{
                    color: theme.palette.primary.main,
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Ro'yxatdan o'tish
                </Link>
              </Typography>
            </Box>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
