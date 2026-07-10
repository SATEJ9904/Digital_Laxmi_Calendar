import React, { useEffect, useState } from 'react';
import AuthLayout from '../../components/auth/AuthLayout';
import LoginForm from '../../components/auth/LoginForm';
import authApi from '../../api/authApi';

export default function LoginPage() {
  const [registrationOpen, setRegistrationOpen] = useState(false);

  useEffect(() => {
    let active = true;
    authApi
      .getSetupStatus()
      .then(({ data }) => {
        if (active) setRegistrationOpen(!data.data.initialized);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthLayout title="Admin Login" subtitle="Sign in to manage the Digital Laxmi Calendar platform.">
      <LoginForm registrationOpen={registrationOpen} />
    </AuthLayout>
  );
}
