import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextInputField from '../common/TextInputField';
import SubmitButton from '../common/SubmitButton';
import ErrorCard from '../common/ErrorCard';
import authApi from '../../api/authApi';
import { otpVerifySchema } from '../../utils/validationSchemas';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';

export default function OtpVerificationForm({ usernameOrEmail, onVerified, onResend }) {
  const [serverError, setServerError] = useState('');
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(otpVerifySchema), defaultValues: { otp: '' } });

  const onSubmit = async ({ otp }) => {
    setServerError('');
    try {
      const { data } = await authApi.verifyOtp({ usernameOrEmail, otp });
      onVerified(data.data.resetToken);
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid or expired OTP.'));
    }
  };

  const handleResend = async () => {
    setServerError('');
    setResending(true);
    try {
      await authApi.forgotPassword({ usernameOrEmail });
      onResend();
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Could not resend OTP. Please try again.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Typography variant="body2" color="text.secondary">
        Enter the 6-digit code sent to the email on file for {usernameOrEmail}.
      </Typography>
      <TextInputField
        label="OTP"
        error={errors.otp}
        registration={register('otp')}
        inputProps={{
          maxLength: 6,
          inputMode: 'numeric',
          style: { letterSpacing: '0.6em', fontWeight: 600, textAlign: 'center' },
        }}
        autoFocus
      />
      <ErrorCard message={serverError} />
      <SubmitButton loading={isSubmitting}>Verify OTP</SubmitButton>
      <Stack direction="row" justifyContent="center" sx={{ mt: 2 }}>
        <Link component="button" type="button" variant="body2" onClick={handleResend} disabled={resending}>
          Resend OTP
        </Link>
      </Stack>
    </Box>
  );
}
