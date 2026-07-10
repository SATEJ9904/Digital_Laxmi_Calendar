import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading, authChecked, sessionExpired } = useAuth();
  const location = useLocation();

  if (!authChecked || isLoading) {
    return <LoadingSpinner fullPage />;
  }
  if (sessionExpired) {
    return <Navigate to="/session-expired" replace />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
