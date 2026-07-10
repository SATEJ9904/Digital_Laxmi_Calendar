import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

export default function PublicOnlyRoute() {
  const { isAuthenticated, isLoading, authChecked } = useAuth();

  if (!authChecked || isLoading) {
    return <LoadingSpinner fullPage />;
  }
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
