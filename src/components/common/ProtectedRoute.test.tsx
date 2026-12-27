import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProtectedRoute from './ProtectedRoute';
import { ROUTES } from '../../constants/config';
import { renderPage, testUser } from '../../test/render';

const routes = [
  { path: ROUTES.LOGIN, element: <p>Kirish sahifasi</p> },
  { path: ROUTES.DOCTOR_DASHBOARD, element: <p>Shifokor paneli</p> },
];

const guarded = (
  <ProtectedRoute allowedRoles={['patient']}>
    <p>Bemor sahifasi</p>
  </ProtectedRoute>
);

describe('ProtectedRoute', () => {
  it('sends a signed-out visitor to the login page', () => {
    renderPage(guarded, { path: '/patient', routes });
    expect(screen.getByText('Kirish sahifasi')).toBeInTheDocument();
  });

  it("sends a user with another role to their own dashboard", () => {
    renderPage(guarded, { path: '/patient', routes, user: testUser('doctor') });
    expect(screen.getByText('Shifokor paneli')).toBeInTheDocument();
    expect(screen.queryByText('Bemor sahifasi')).not.toBeInTheDocument();
  });

  it('shows the page to a user with the right role', () => {
    renderPage(guarded, { path: '/patient', routes, user: testUser('patient') });
    expect(screen.getByText('Bemor sahifasi')).toBeInTheDocument();
  });
});
