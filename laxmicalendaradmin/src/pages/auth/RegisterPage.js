import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import RegisterForm from '../../components/auth/RegisterForm';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import authApi from '../../api/authApi';

export default function RegisterPage() {
  const [status, setStatus] = useState('checking'); // 'checking' | 'open' | 'closed'

  useEffect(() => {
    let active = true;
    authApi
      .getSetupStatus()
      .then(({ data }) => {
        if (active) setStatus(data.data.initialized ? 'closed' : 'open');
      })
      .catch(() => {
        if (active) setStatus('closed');
      });
    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') {
    return <LoadingSpinner fullPage />;
  }
  if (status === 'closed') {
    return <Navigate to="/login" replace />;
  }

  return (
    <AuthLayout title="Initial Admin Setup" subtitle="Create the first administrator account to get started.">
      <RegisterForm />
    </AuthLayout>
  );
}
