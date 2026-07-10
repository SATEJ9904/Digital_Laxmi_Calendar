import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import Box from '@mui/material/Box';
import PasswordInputField from '../common/PasswordInputField';
import SubmitButton from '../common/SubmitButton';
import ErrorCard from '../common/ErrorCard';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';
import authApi from '../../api/authApi';
import { resetPasswordSchema } from '../../utils/validationSchemas';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

export default function ResetPasswordForm({ usernameOrEmail, resetToken, onResetSuccess }) {
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async ({ newPassword, confirmPassword }) => {
    setServerError('');
    try {
      await authApi.resetPassword({ usernameOrEmail, resetToken, newPassword, confirmPassword });
      onResetSuccess();
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Could not reset password. Please try again.'));
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <PasswordInputField
        label="New Password"
        error={errors.newPassword}
        registration={register('newPassword')}
        autoComplete="new-password"
        autoFocus
      />
      <PasswordStrengthIndicator password={watch('newPassword')} />
      <PasswordInputField
        label="Confirm New Password"
        error={errors.confirmPassword}
        registration={register('confirmPassword')}
        autoComplete="new-password"
      />
      <ErrorCard message={serverError} />
      <SubmitButton loading={isSubmitting}>Update Password</SubmitButton>
    </Box>
  );
}
