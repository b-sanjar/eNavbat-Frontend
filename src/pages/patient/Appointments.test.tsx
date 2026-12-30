import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PatientAppointments from './Appointments';
import appointmentService from '../../services/appointment.service';
import authService from '../../services/auth.service';
import { renderPage, testUser } from '../../test/render';
import type { Appointment } from '../../types';

const visit = (overrides: Partial<Appointment>): Appointment =>
  ({
    id: 'a1',
    patientId: testUser('patient').id,
    doctorId: 'd1',
    departmentId: 'unassigned',
    date: '2030-12-23',
    time: '10:00',
    duration: 30,
    status: 'confirmed',
    doctor: { firstName: 'Karim', lastName: 'Karimov', specialization: 'Kardiolog' },
    ...overrides,
  }) as Appointment;

const serverError = () => {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, {
    status: 500,
    statusText: 'Server Error',
    headers: {},
    config,
    data: { success: false, data: null, message: 'Server error' },
  });
};

beforeEach(() => {
  vi.spyOn(authService, 'getUser').mockReturnValue(testUser('patient'));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Patient appointments page', () => {
  it('lists upcoming visits only', async () => {
    vi.spyOn(appointmentService, 'getPatientAppointments').mockResolvedValue([
      visit({ id: 'a1', status: 'confirmed' }),
      visit({ id: 'a2', status: 'completed', doctor: { firstName: 'Old', lastName: 'Visit' } as Appointment['doctor'] }),
    ]);

    renderPage(<PatientAppointments />, { user: testUser('patient') });

    expect(await screen.findByText('Dr. Karim Karimov')).toBeInTheDocument();
    expect(screen.queryByText('Dr. Old Visit')).not.toBeInTheDocument();
  });

  it('says so when there is nothing upcoming', async () => {
    vi.spyOn(appointmentService, 'getPatientAppointments').mockResolvedValue([]);

    renderPage(<PatientAppointments />, { user: testUser('patient') });

    expect(await screen.findByText(/kelgusi navbatlar yo‘q/)).toBeInTheDocument();
  });

  it('shows a failed load with a retry instead of an empty list', async () => {
    const load = vi
      .spyOn(appointmentService, 'getPatientAppointments')
      .mockRejectedValueOnce(serverError())
      .mockResolvedValue([visit({})]);

    renderPage(<PatientAppointments />, { user: testUser('patient') });

    expect(await screen.findByRole('alert')).toHaveTextContent('Serverda xatolik yuz berdi');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Qayta urinish' }));

    expect(await screen.findByText('Dr. Karim Karimov')).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('removes a visit from the list once the patient cancels it', async () => {
    // The server answers with the cancelled visit when the list reloads.
    vi.spyOn(appointmentService, 'getPatientAppointments')
      .mockResolvedValueOnce([visit({})])
      .mockResolvedValue([visit({ status: 'cancelled' })]);
    vi.spyOn(appointmentService, 'cancelAppointment').mockResolvedValue(visit({ status: 'cancelled' }));
    const user = userEvent.setup();

    renderPage(<PatientAppointments />, { user: testUser('patient') });
    await user.click(await screen.findByText('Dr. Karim Karimov'));
    await user.click(screen.getByRole('button', { name: 'Navbatni bekor qilish' }));

    expect(appointmentService.cancelAppointment).toHaveBeenCalledWith('a1');
    expect(await screen.findByText(/kelgusi navbatlar yo‘q/)).toBeInTheDocument();
  });
});
