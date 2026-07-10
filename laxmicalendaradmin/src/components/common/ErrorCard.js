import React from 'react';
import Alert from '@mui/material/Alert';
import Collapse from '@mui/material/Collapse';

export default function ErrorCard({ message }) {
  return (
    <Collapse in={Boolean(message)}>
      <Alert severity="error" sx={{ mt: 2 }}>
        {message}
      </Alert>
    </Collapse>
  );
}
