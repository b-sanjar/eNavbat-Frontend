import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Register from './Register';
import authService from '../../services/auth.service';
import { ROUTES } from '../../constants/config';
import { renderPage, testUser } from '../../test/render';

const routes = [{ path: ROUTES.PATIENT_DASHBOARD, element: <p>Bemor paneli</p> }];
const input = (label: RegExp) => screen.getByLabelText(label, { selector: 'input' });

const fillForm = async (confirmPassword: string) => {
  const user = userEvent.setup();
  await user.type(input(/^Ism/), 'Ali');
  await user.type(input(/^Familiya/), 'Valiyev');
  await user.type(input(/^Email/), 'ali@example.com');
  await user.type(input(/^Telefon/), '+998 90 123 45 67');
  await user.type(input(/^Parol \*/), 'secret1');
  await user.type(input(/^Parolni tasdiqlash/), confirmPassword);
  await user.click(screen.getByRole('button', { name: "Ro'yxatdan o'tish" }));
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Register page', () => {
  it('stops when the passwords differ', async () => {
    const register = vi.spyOn(authService, 'register');
    renderPage(<Register />, { path: ROUTES.REGISTER, routes });

    await fillForm('secret2');

    expect(await screen.findByText('Parollar bir xil emas')).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it('signs up a patient without sending an empty birth date', async () => {
    const register = vi
      .spyOn(authService, 'register')
      .mockResolvedValue({ user: testUser('patient'), token: 'token', refreshToken: 'refresh' });
    renderPage(<Register />, { path: ROUTES.REGISTER, routes });

    await fillForm('secret1');

    expect(await screen.findByText('Bemor paneli')).toBeInTheDocument();
    expect(register).toHaveBeenCalledWith({
      firstName: 'Ali',
      lastName: 'Valiyev',
      email: 'ali@example.com',
      phone: '+998 90 123 45 67',
      gender: 'male',
      password: 'secret1',
      role: 'patient',
    });
  });
});
