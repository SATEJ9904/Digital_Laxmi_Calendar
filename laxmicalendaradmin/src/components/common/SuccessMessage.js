import React from 'react';
import Alert from '@mui/material/Alert';
import Collapse from '@mui/material/Collapse';

export default function SuccessMessage({ message }) {
  return (
    <Collapse in={Boolean(message)}>
      <Alert severity="success" sx={{ mt: 2 }}>
        {message}
      </Alert>
    </Collapse>
  );
}
