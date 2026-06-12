import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../../hooks/redux';
import type { UserRole } from '../../types';
import { ROUTES } from '../../constants/config';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    const roleRoutes: Record<UserRole, string> = {
      patient: ROUTES.PATIENT_DASHBOARD,
      doctor: ROUTES.DOCTOR_DASHBOARD,
      admin: ROUTES.ADMIN_DASHBOARD,
      reception: ROUTES.RECEPTION_DASHBOARD,
    };
    return <Navigate to={roleRoutes[user.role]} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
