import React from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

export default function LoadingSpinner({ fullPage = false }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...(fullPage ? { minHeight: '100vh' } : { py: 4 }),
      }}
    >
      <CircularProgress aria-label="Loading" />
    </Box>
  );
}
