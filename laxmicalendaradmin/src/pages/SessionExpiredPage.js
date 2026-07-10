import React, { useEffect } from 'react';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../hooks/useAuth';

export default function SessionExpiredPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Defensively clear any stale client-side auth state, even though the server
  // already cleared the cookies when the refresh attempt failed.
  useEffect(() => {
    logout().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthLayout title="Session Expired" subtitle="Please Login Again">
      <Button variant="contained" fullWidth size="large" onClick={() => navigate('/login', { replace: true })}>
        Back to Login
      </Button>
    </AuthLayout>
  );
}
