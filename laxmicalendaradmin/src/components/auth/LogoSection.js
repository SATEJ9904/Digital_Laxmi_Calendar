import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import BrandLogo from '../common/BrandLogo';

export default function LogoSection() {
  return (
    <Box sx={{ textAlign: 'center', mb: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <BrandLogo size={64} />
      <Typography variant="h5" component="p" color="primary.dark" sx={{ letterSpacing: 0.3 }}>
        Digital Laxmi Calendar
      </Typography>
      <Typography
        variant="overline"
        color="secondary.dark"
        sx={{ letterSpacing: 2, fontWeight: 600, lineHeight: 1.2 }}
      >
        Admin Console &middot; Microtech Solutions
      </Typography>
    </Box>
  );
}
