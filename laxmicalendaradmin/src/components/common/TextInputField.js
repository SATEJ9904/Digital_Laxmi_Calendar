import React from 'react';
import TextField from '@mui/material/TextField';
import validationMessage from './ValidationMessage';

// Thin wrapper around MUI TextField. Uses RHF's register(name) spread directly since
// MUI's TextField forwards its ref, so no <Controller> indirection is needed.
export default function TextInputField({ label, registration, error, ...rest }) {
  return (
    <TextField
      label={label}
      fullWidth
      margin="normal"
      error={Boolean(error)}
      helperText={validationMessage(error)}
      {...registration}
      {...rest}
    />
  );
}
