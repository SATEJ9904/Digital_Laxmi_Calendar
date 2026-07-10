import React from 'react';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout title="Page Not Found" subtitle="The page you're looking for doesn't exist.">
      <Button variant="contained" fullWidth size="large" onClick={() => navigate('/')}>
        Go Home
      </Button>
    </AuthLayout>
  );
}
