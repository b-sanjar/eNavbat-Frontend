// User Types
export const USER_ROLES = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
  ADMIN: 'admin',
  RECEPTION: 'reception',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female';
  createdAt: string;
}

export interface Patient extends User {
  dateOfBirth: string;
  gender: 'male' | 'female';
  address?: string;
  medicalHistory?: string[];
}

export interface Doctor extends User {
  specialization: string;
  departmentId: string;
  experience: number;
  education: string[];
  rating: number;
  workingHours: WorkingHours[];
  price: number;
}

export interface Admin extends User {
  permissions: string[];
}

// Department Types
export interface Department {
  id: string;
  name: string;
  description: string;
  icon?: string;
  isActive: boolean;
}

// Appointment Types
export const APPOINTMENT_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
} as const;

export type AppointmentStatus =
  (typeof APPOINTMENT_STATUSES)[keyof typeof APPOINTMENT_STATUSES];

export interface Appointment {
  id: string;
  patientId: string;
  patient?: Patient;
  doctorId: string;
  doctor?: Doctor;
  departmentId: string;
  department?: Department;
  date: string;
  time: string;
  duration: number; // in minutes
  status: AppointmentStatus;
  symptoms?: string;
  diagnosis?: string;
  prescription?: string;
  notes?: string;
  rating?: number;
  review?: string;
  price: number;
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

// Working Hours Types
export interface WorkingHours {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // "09:00"
  endTime: string; // "17:00"
  breakStart?: string;
  breakEnd?: string;
}

// Schedule Types
export interface TimeSlot {
  time: string;
  isAvailable: boolean;
  appointmentId?: string;
}

export interface DaySchedule {
  date: string;
  slots: TimeSlot[];
}

// Notification Types
export const NOTIFICATION_TYPES = {
  APPOINTMENT_CREATED: 'appointment_created',
  APPOINTMENT_CONFIRMED: 'appointment_confirmed',
  APPOINTMENT_CANCELLED: 'appointment_cancelled',
  APPOINTMENT_REMINDER: 'appointment_reminder',
  APPOINTMENT_COMPLETED: 'appointment_completed',
} as const;

export type NotificationType =
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

export interface Notification {
  id: string;
  userId?: string;
  type?: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data?: unknown;
}

// Statistics Types
export interface Statistics {
  totalAppointments: number;
  todayAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageRating: number;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  dateOfBirth?: string;
  gender?: 'male' | 'female';
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Filter Types
export interface AppointmentFilters {
  status?: AppointmentStatus;
  doctorId?: string;
  patientId?: string;
  departmentId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}
