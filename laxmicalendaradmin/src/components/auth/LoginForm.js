import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import TextInputField from '../common/TextInputField';
import PasswordInputField from '../common/PasswordInputField';
import SubmitButton from '../common/SubmitButton';
import ErrorCard from '../common/ErrorCard';
import { useAuth } from '../../hooks/useAuth';
import { loginSchema } from '../../utils/validationSchemas';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

export default function LoginForm({ registrationOpen }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(loginSchema), defaultValues: { usernameOrEmail: '', password: '' } });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Login failed. Please try again.'));
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextInputField
        label="Username or Email"
        error={errors.usernameOrEmail}
        registration={register('usernameOrEmail')}
        autoComplete="username"
        autoFocus
      />
      <PasswordInputField
        label="Password"
        error={errors.password}
        registration={register('password')}
        autoComplete="current-password"
      />

      <Stack direction="row" justifyContent="flex-end">
        <Link component={RouterLink} to="/forgot-password" variant="body2">
          Forgot password?
        </Link>
      </Stack>

      <ErrorCard message={serverError} />

      <SubmitButton loading={isSubmitting}>Login</SubmitButton>

      {registrationOpen && (
        <Stack direction="row" justifyContent="center" sx={{ mt: 2 }}>
          <Link component={RouterLink} to="/register" variant="body2">
            First time setup? Create the admin account
          </Link>
        </Stack>
      )}
    </Box>
  );
}
