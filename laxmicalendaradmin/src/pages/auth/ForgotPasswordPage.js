import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import ForgotPasswordForm from '../../components/auth/ForgotPasswordForm';
import OtpVerificationForm from '../../components/auth/OtpVerificationForm';
import ResetPasswordForm from '../../components/auth/ResetPasswordForm';
import SuccessMessage from '../../components/common/SuccessMessage';

const STEP_CONTENT = {
  request: {
    title: 'Forgot Password',
    subtitle: 'Enter your username or email and we will send you a one-time password.',
  },
  verify: {
    title: 'Verify OTP',
    subtitle: 'Check the registered email address for your one-time password.',
  },
  reset: {
    title: 'Reset Password',
    subtitle: 'Choose a new password for your account.',
  },
};

// Single page, internal wizard - keeps the reset token out of the URL/history
// entirely, which is safer than passing it via a route param.
export default function ForgotPasswordPage() {
  const [step, setStep] = useState('request');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resendNotice, setResendNotice] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const navigate = useNavigate();

  const { title, subtitle } = STEP_CONTENT[step];

  return (
    <AuthLayout title={title} subtitle={subtitle}>
      {step === 'request' && (
        <ForgotPasswordForm
          onOtpRequested={(value) => {
            setUsernameOrEmail(value);
            setStep('verify');
          }}
        />
      )}

      {step === 'verify' && (
        <>
          <SuccessMessage message={resendNotice} />
          <OtpVerificationForm
            usernameOrEmail={usernameOrEmail}
            onVerified={(token) => {
              setResetToken(token);
              setStep('reset');
            }}
            onResend={() => setResendNotice('A new OTP has been sent.')}
          />
        </>
      )}

      {step === 'reset' && !resetSuccess && (
        <ResetPasswordForm
          usernameOrEmail={usernameOrEmail}
          resetToken={resetToken}
          onResetSuccess={() => {
            setResetSuccess(true);
            setTimeout(() => navigate('/login', { replace: true }), 1500);
          }}
        />
      )}

      {step === 'reset' && resetSuccess && (
        <SuccessMessage message="Password updated. Redirecting to login..." />
      )}
    </AuthLayout>
  );
}
