import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import { useNavigate } from 'react-router-dom';
import TextInputField from '../common/TextInputField';
import PasswordInputField from '../common/PasswordInputField';
import SubmitButton from '../common/SubmitButton';
import ErrorCard from '../common/ErrorCard';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';
import { useAuth } from '../../hooks/useAuth';
import { registerSchema } from '../../utils/validationSchemas';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

export default function RegisterForm() {
  const { register: registerAdmin } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      fullName: '',
      username: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerAdmin(values);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Registration failed. Please try again.'));
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextInputField label="Full Name" error={errors.fullName} registration={register('fullName')} autoFocus />
      <TextInputField label="Username" error={errors.username} registration={register('username')} autoComplete="username" />
      <TextInputField label="Email" error={errors.email} registration={register('email')} autoComplete="email" />
      <TextInputField label="Mobile Number" error={errors.mobile} registration={register('mobile')} autoComplete="tel" />
      <PasswordInputField
        label="Password"
        error={errors.password}
        registration={register('password')}
        autoComplete="new-password"
      />
      <PasswordStrengthIndicator password={watch('password')} />
      <PasswordInputField
        label="Confirm Password"
        error={errors.confirmPassword}
        registration={register('confirmPassword')}
        autoComplete="new-password"
      />

      <FormControlLabel
        control={<Checkbox {...register('acceptTerms')} />}
        label="I accept the terms and conditions"
      />
      {errors.acceptTerms && <FormHelperText error>{errors.acceptTerms.message}</FormHelperText>}

      <ErrorCard message={serverError} />

      <SubmitButton loading={isSubmitting}>Create Administrator Account</SubmitButton>
    </Box>
  );
}
