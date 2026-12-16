// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// Auth Configuration
export const TOKEN_KEY = 'enavbat_token';
export const REFRESH_TOKEN_KEY = 'enavbat_refresh_token';
export const USER_KEY = 'enavbat_user';

// Time Configuration
export const APPOINTMENT_DURATION = 30; // minutes
export const WORKING_HOURS_START = '09:00';
export const WORKING_HOURS_END = '18:00';
export const BREAK_TIME_START = '13:00';
export const BREAK_TIME_END = '14:00';

// Pagination
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// Date Format
export const DATE_FORMAT = 'dd.MM.yyyy';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'dd.MM.yyyy HH:mm';

// Routes
export const ROUTES = {
  HOME: '/',
  
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  
  // Patient
  PATIENT_DASHBOARD: '/patient',
  PATIENT_APPOINTMENTS: '/patient/appointments',
  PATIENT_NEW_APPOINTMENT: '/patient/appointments/new',
  PATIENT_HISTORY: '/patient/history',
  PATIENT_PROFILE: '/patient/profile',
  
  // Doctor
  DOCTOR_DASHBOARD: '/doctor',
  DOCTOR_APPOINTMENTS: '/doctor/appointments',
  DOCTOR_SCHEDULE: '/doctor/schedule',
  DOCTOR_PATIENTS: '/doctor/patients',
  DOCTOR_PROFILE: '/doctor/profile',
  
  // Admin
  ADMIN_DASHBOARD: '/admin',
  ADMIN_DOCTORS: '/admin/doctors',
  ADMIN_PATIENTS: '/admin/patients',
  ADMIN_DEPARTMENTS: '/admin/departments',
  ADMIN_APPOINTMENTS: '/admin/appointments',
  ADMIN_STATISTICS: '/admin/statistics',
  ADMIN_SETTINGS: '/admin/settings',
  
  // Reception
  RECEPTION_DASHBOARD: '/reception',
  RECEPTION_QUEUE: '/reception/queue',
  RECEPTION_NEW_APPOINTMENT: '/reception/new-appointment',
  RECEPTION_DISPLAY: '/reception/display',
};

// Theme Colors
export const THEME_COLORS = {
  primary: '#1976d2',
  secondary: '#dc004e',
  success: '#2e7d32',
  warning: '#ed6c02',
  error: '#d32f2f',
  info: '#0288d1',
};
