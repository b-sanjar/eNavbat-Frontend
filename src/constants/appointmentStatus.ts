import type { AppointmentStatus } from '../types';

type ChipColor = 'default' | 'success' | 'warning' | 'error' | 'info';
type ButtonColor = 'primary' | 'success' | 'warning' | 'error';

export const STATUS_META: Record<AppointmentStatus, { label: string; color: ChipColor }> = {
  pending: { label: 'Kutilmoqda', color: 'warning' },
  confirmed: { label: 'Tasdiqlangan', color: 'success' },
  completed: { label: 'Bajarildi', color: 'success' },
  cancelled: { label: 'Bekor qilindi', color: 'error' },
  no_show: { label: 'Kelmagan', color: 'info' },
};

export const getStatusMeta = (status: string) =>
  STATUS_META[status as AppointmentStatus] ?? { label: status, color: 'default' as ChipColor };

/** Same rules as the API: completed, cancelled and no-show visits are final. */
export const STATUS_TRANSITIONS: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  pending: ['confirmed', 'cancelled', 'no_show'],
  confirmed: ['completed', 'cancelled', 'no_show'],
  completed: [],
  cancelled: [],
  no_show: [],
};

/** Button text for moving an appointment to each status. */
export const STATUS_ACTIONS: Partial<Record<AppointmentStatus, { label: string; color: ButtonColor }>> = {
  confirmed: { label: 'Tasdiqlash', color: 'primary' },
  completed: { label: 'Qabul tugadi', color: 'success' },
  no_show: { label: 'Kelmadi', color: 'warning' },
  cancelled: { label: 'Bekor qilish', color: 'error' },
};

export const isActiveStatus = (status: string) => status === 'pending' || status === 'confirmed';
