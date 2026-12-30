import { useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import appointmentService from '../services/appointment.service';
import doctorService from '../services/doctor.service';
import type { Appointment } from '../types';

export const appointmentKeys = {
  all: ['appointments'] as const,
  patient: (patientId: string) => [...appointmentKeys.all, 'patient', patientId] as const,
  doctor: (userId: string) => [...appointmentKeys.all, 'doctor', userId] as const,
  today: () => [...appointmentKeys.all, 'today'] as const,
  list: (pageSize: number) => [...appointmentKeys.all, 'list', pageSize] as const,
};

/** A patient's own appointments. */
export const usePatientAppointments = (patientId: string | undefined) =>
  useQuery({
    queryKey: appointmentKeys.patient(patientId ?? ''),
    queryFn: () => appointmentService.getPatientAppointments(patientId!),
    enabled: Boolean(patientId),
  });

/** Appointments booked with the signed-in doctor, found through their profile. */
export const useDoctorAppointments = (userId: string | undefined) =>
  useQuery({
    queryKey: appointmentKeys.doctor(userId ?? ''),
    queryFn: async () => {
      const profile = await doctorService.getDoctorByUser(userId!);
      return appointmentService.getDoctorAppointments(profile.id);
    },
    enabled: Boolean(userId),
  });

/** Today's queue for reception. It reloads every minute so new bookings show up. */
export const useTodayAppointments = () =>
  useQuery({
    queryKey: appointmentKeys.today(),
    queryFn: () => appointmentService.getTodayAppointments(),
    refetchInterval: 60_000,
  });

/** The newest appointments for admins. */
export const useAllAppointments = (pageSize = 50) =>
  useQuery({
    queryKey: appointmentKeys.list(pageSize),
    queryFn: async () => (await appointmentService.getAppointments({ pageSize })).items,
  });

/**
 * Updates one cached list right away after a change, then marks every
 * appointment list as stale so other pages reload it too.
 */
export const useAppointmentCache = (queryKey: QueryKey) => {
  const queryClient = useQueryClient();
  const change = (update: (items: Appointment[]) => Appointment[]) => {
    queryClient.setQueryData<Appointment[]>(queryKey, (items) => (items ? update(items) : items));
    void queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
  };
  return {
    replace: (updated: Appointment) => change((items) => items.map((item) => (item.id === updated.id ? updated : item))),
    remove: (id: string) => change((items) => items.filter((item) => item.id !== id)),
  };
};
