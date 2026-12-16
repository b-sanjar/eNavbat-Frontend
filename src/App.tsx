import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { store } from './store';
import { ROUTES } from './constants/config';
import { USER_ROLES } from './types';
import { ColorModeContext } from './theme/colorMode';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Patient Pages
import PatientDashboard from './pages/patient/Dashboard';
import PatientAppointments from './pages/patient/Appointments';
import PatientNewAppointment from './pages/patient/NewAppointment';
import PatientHistory from './pages/patient/History';
import PatientProfile from './pages/patient/Profile';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorAppointments from './pages/doctor/Appointments';
import DoctorSchedule from './pages/doctor/Schedule';
import DoctorPatients from './pages/doctor/Patients';
import DoctorProfile from './pages/doctor/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminDoctors from './pages/admin/Doctors';
import AdminPatients from './pages/admin/Patients';
import AdminDepartments from './pages/admin/Departments';
import AdminAppointments from './pages/admin/Appointments';
import AdminStatistics from './pages/admin/Statistics';
import AdminSettings from './pages/admin/Settings';

// Reception Pages
import ReceptionDashboard from './pages/reception/Dashboard';
import ReceptionQueue from './pages/reception/Queue';
import ReceptionNewAppointment from './pages/reception/NewAppointment';
import ReceptionDisplay from './pages/reception/Display';

// Components
import ProtectedRoute from './components/common/ProtectedRoute';

const App: React.FC = () => {
  const [mode, setMode] = React.useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('enavbat_theme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  const colorMode = React.useMemo(
    () => ({
      mode,
      toggleColorMode: () =>
        setMode((prev) => (prev === 'light' ? 'dark' : 'light')),
    }),
    [mode]
  );

  React.useEffect(() => {
    localStorage.setItem('enavbat_theme', mode);
    document.body.dataset.theme = mode;
  }, [mode]);

  const theme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: '#2563eb',
          },
          secondary: {
            main: '#f97316',
          },
          success: {
            main: '#22c55e',
          },
          warning: {
            main: '#f59e0b',
          },
          info: {
            main: '#38bdf8',
          },
          background: {
            default: mode === 'light' ? '#f5f7fb' : '#0b1220',
            paper: mode === 'light' ? '#ffffff' : '#111827',
          },
        },
        typography: {
          fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
          button: {
            fontWeight: 700,
          },
          subtitle1: {
            fontWeight: 600,
          },
          h4: {
            fontWeight: 700,
          },
          h6: {
            fontWeight: 600,
          },
        },
        shape: {
          borderRadius: 14,
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              '::selection': {
                background: alpha('#2563eb', 0.25),
              },
              '*::-webkit-scrollbar': {
                width: 10,
                height: 10,
              },
              '*::-webkit-scrollbar-thumb': {
                backgroundColor:
                  mode === 'dark'
                    ? alpha('#e2e8f0', 0.16)
                    : alpha('#0f172a', 0.18),
                borderRadius: 999,
              },
              '*::-webkit-scrollbar-track': {
                backgroundColor: 'transparent',
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 16,
                boxShadow:
                  mode === 'light'
                    ? '0 12px 30px rgba(15, 23, 42, 0.08)'
                    : '0 14px 34px rgba(0, 0, 0, 0.35)',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow:
                    mode === 'light'
                      ? '0 18px 36px rgba(15, 23, 42, 0.12)'
                      : '0 18px 36px rgba(0, 0, 0, 0.45)',
                },
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 12,
                textTransform: 'none',
                fontWeight: 600,
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                },
              },
              contained: {
                boxShadow:
                  mode === 'light'
                    ? '0 10px 24px rgba(37, 99, 235, 0.25)'
                    : '0 10px 24px rgba(0, 0, 0, 0.35)',
              },
            },
          },
          MuiListItemButton: {
            styleOverrides: {
              root: {
                borderRadius: 12,
                margin: '4px 8px',
                transition: 'background-color 0.2s ease, transform 0.2s ease',
                '&.Mui-selected': {
                  backgroundColor:
                    mode === 'dark'
                      ? alpha('#2563eb', 0.2)
                      : alpha('#2563eb', 0.12),
                },
                '&:hover': {
                  transform: 'translateX(4px)',
                },
              },
            },
          },
          MuiDrawer: {
            styleOverrides: {
              paper: {
                borderRight: 0,
                backgroundColor:
                  mode === 'dark'
                    ? alpha('#0b1220', 0.72)
                    : alpha('#ffffff', 0.72),
                backdropFilter: 'blur(14px)',
              },
            },
          },
          MuiAppBar: {
            styleOverrides: {
              root: {
                backgroundColor:
                  mode === 'light'
                    ? alpha('#0f172a', 0.85)
                    : alpha('#0b1220', 0.9),
                backdropFilter: 'blur(12px)',
              },
            },
          },
        },
      }),
    [mode]
  );

  return (
    <Provider store={store}>
      <ColorModeContext.Provider value={colorMode}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <BrowserRouter>
            <Routes>
            {/* Public Routes */}
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.REGISTER} element={<Register />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

            {/* Patient Routes */}
            <Route
              path={ROUTES.PATIENT_DASHBOARD}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.PATIENT]}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.PATIENT_APPOINTMENTS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.PATIENT]}>
                  <PatientAppointments />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.PATIENT_NEW_APPOINTMENT}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.PATIENT]}>
                  <PatientNewAppointment />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.PATIENT_HISTORY}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.PATIENT]}>
                  <PatientHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.PATIENT_PROFILE}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.PATIENT]}>
                  <PatientProfile />
                </ProtectedRoute>
              }
            />

            {/* Doctor Routes */}
            <Route
              path={ROUTES.DOCTOR_DASHBOARD}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.DOCTOR]}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.DOCTOR_APPOINTMENTS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.DOCTOR]}>
                  <DoctorAppointments />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.DOCTOR_SCHEDULE}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.DOCTOR]}>
                  <DoctorSchedule />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.DOCTOR_PATIENTS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.DOCTOR]}>
                  <DoctorPatients />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.DOCTOR_PROFILE}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.DOCTOR]}>
                  <DoctorProfile />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path={ROUTES.ADMIN_DASHBOARD}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_DOCTORS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminDoctors />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_PATIENTS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminPatients />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_DEPARTMENTS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminDepartments />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_APPOINTMENTS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminAppointments />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_STATISTICS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminStatistics />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_SETTINGS}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminSettings />
                </ProtectedRoute>
              }
            />

            {/* Reception Routes */}
            <Route
              path={ROUTES.RECEPTION_DASHBOARD}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.RECEPTION]}>
                  <ReceptionDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.RECEPTION_QUEUE}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.RECEPTION]}>
                  <ReceptionQueue />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.RECEPTION_NEW_APPOINTMENT}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.RECEPTION]}>
                  <ReceptionNewAppointment />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.RECEPTION_DISPLAY}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.RECEPTION]}>
                  <ReceptionDisplay />
                </ProtectedRoute>
              }
            />

            {/* Default Route */}
            <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />
            <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
            </Routes>
          </BrowserRouter>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme={mode === 'dark' ? 'dark' : 'light'}
            toastStyle={{
              background: theme.palette.background.paper,
              color: theme.palette.text.primary,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
              borderRadius: 14,
              boxShadow:
                mode === 'dark'
                  ? '0 16px 40px rgba(0, 0, 0, 0.45)'
                  : '0 16px 40px rgba(15, 23, 42, 0.12)',
            }}
          />
        </ThemeProvider>
      </ColorModeContext.Provider>
    </Provider>
  );
};

export default App;
