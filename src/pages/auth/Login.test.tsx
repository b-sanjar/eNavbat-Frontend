import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';
import authService from '../../services/auth.service';
import { ROUTES } from '../../constants/config';
import { renderPage, testUser } from '../../test/render';

const routes = [{ path: ROUTES.PATIENT_DASHBOARD, element: <p>Bemor paneli</p> }];

const fill = async (email: string, password: string) => {
  const user = userEvent.setup();
  if (email) await user.type(screen.getByLabelText(/Email/, { selector: 'input' }), email);
  if (password) await user.type(screen.getByLabelText(/^Parol/, { selector: 'input' }), password);
  await user.click(screen.getByRole('button', { name: 'Tizimga kirish' }));
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Login page', () => {
  it('shows what is missing and sends nothing', async () => {
    const login = vi.spyOn(authService, 'login');
    renderPage(<Login />, { path: ROUTES.LOGIN, routes });

    await fill('', '');

    expect(await screen.findByText('Emailni kiriting')).toBeInTheDocument();
    expect(screen.getByText('Parolni kiriting')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('signs in and opens the dashboard for the role', async () => {
    const login = vi
      .spyOn(authService, 'login')
      .mockResolvedValue({ user: testUser('patient'), token: 'token', refreshToken: 'refresh' });
    renderPage(<Login />, { path: ROUTES.LOGIN, routes });

    await fill('ali@example.com', 'secret1');

    expect(await screen.findByText('Bemor paneli')).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith({ email: 'ali@example.com', password: 'secret1' });
  });

  it('explains a wrong password in Uzbek', async () => {
    const response = {
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { success: false, data: null, message: 'Invalid credentials' },
    };
    vi.spyOn(authService, 'login').mockRejectedValue(
      new AxiosError('Request failed', 'ERR_BAD_REQUEST', response.config, null, response)
    );
    renderPage(<Login />, { path: ROUTES.LOGIN, routes });

    await fill('ali@example.com', 'wrong-pass');

    expect(await screen.findByRole('alert')).toHaveTextContent("Email yoki parol noto'g'ri");
  });
});
