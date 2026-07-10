import * as yup from 'yup';
import { PASSWORD_REGEX } from './passwordPolicy';

const passwordField = yup
  .string()
  .required('Password is required.')
  .matches(PASSWORD_REGEX, 'Use 8+ characters with uppercase, lowercase, a number and a special character.');

export const loginSchema = yup.object({
  usernameOrEmail: yup.string().trim().required('Username or email is required.'),
  password: yup.string().required('Password is required.'),
});

export const registerSchema = yup.object({
  fullName: yup.string().trim().required('Full name is required.').max(100),
  username: yup
    .string()
    .trim()
    .required('Username is required.')
    .min(3, 'Username must be at least 3 characters.')
    .max(30, 'Username must be at most 30 characters.')
    .matches(/^[a-zA-Z0-9_.]+$/, 'Only letters, numbers, dots and underscores are allowed.'),
  email: yup.string().trim().required('Email is required.').email('Enter a valid email address.'),
  mobile: yup
    .string()
    .trim()
    .required('Mobile number is required.')
    .matches(/^[0-9+\- ]{7,15}$/, 'Enter a valid mobile number.'),
  password: passwordField,
  confirmPassword: yup
    .string()
    .required('Please confirm your password.')
    .oneOf([yup.ref('password')], 'Passwords do not match.'),
  acceptTerms: yup.boolean().oneOf([true], 'You must accept the terms to register.'),
});

export const forgotPasswordRequestSchema = yup.object({
  usernameOrEmail: yup.string().trim().required('Username or email is required.'),
});

export const otpVerifySchema = yup.object({
  otp: yup
    .string()
    .trim()
    .required('OTP is required.')
    .matches(/^\d{6}$/, 'Enter the 6-digit OTP.'),
});

export const resetPasswordSchema = yup.object({
  newPassword: passwordField,
  confirmPassword: yup
    .string()
    .required('Please confirm your password.')
    .oneOf([yup.ref('newPassword')], 'Passwords do not match.'),
});
