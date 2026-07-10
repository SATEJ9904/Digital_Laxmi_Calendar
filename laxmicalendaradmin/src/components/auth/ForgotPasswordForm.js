import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import Box from '@mui/material/Box';
import TextInputField from '../common/TextInputField';
import SubmitButton from '../common/SubmitButton';
import ErrorCard from '../common/ErrorCard';
import authApi from '../../api/authApi';
import { forgotPasswordRequestSchema } from '../../utils/validationSchemas';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

export default function ForgotPasswordForm({ onOtpRequested }) {
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(forgotPasswordRequestSchema), defaultValues: { usernameOrEmail: '' } });

  const onSubmit = async ({ usernameOrEmail }) => {
    setServerError('');
    try {
      await authApi.forgotPassword({ usernameOrEmail });
      onOtpRequested(usernameOrEmail);
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Could not send OTP. Please try again.'));
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextInputField
        label="Username or Email"
        error={errors.usernameOrEmail}
        registration={register('usernameOrEmail')}
        autoFocus
      />
      <ErrorCard message={serverError} />
      <SubmitButton loading={isSubmitting}>Send OTP</SubmitButton>
    </Box>
  );
}
