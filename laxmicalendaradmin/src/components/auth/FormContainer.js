import React from 'react';
import Paper from '@mui/material/Paper';

export default function FormContainer({ children }) {
  return (
    <Paper
      elevation={4}
      sx={{
        p: { xs: 3, sm: 4 },
        borderRadius: 3,
        borderTop: '4px solid',
        borderColor: 'secondary.main',
        boxShadow: '0 20px 45px rgba(122, 31, 61, 0.16)',
      }}
    >
      {children}
    </Paper>
  );
}
