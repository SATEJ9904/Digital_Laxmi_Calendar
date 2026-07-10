import React from 'react';
import Box from '@mui/material/Box';
import Fade from '@mui/material/Fade';
import Typography from '@mui/material/Typography';
import LogoSection from './LogoSection';
import FormContainer from './FormContainer';

// Responsive centered container: full-width on mobile, a fixed-width card on desktop.
// The backdrop layers a soft dot-grid (rangoli-inspired) over two warm ambient glows
// for a festive, premium feel without competing with the form itself.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
        overflow: 'hidden',
        bgcolor: 'background.default',
        backgroundImage: 'radial-gradient(rgba(161, 98, 7, 0.16) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: -140,
          left: -140,
          width: 380,
          height: 380,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(122,31,61,0.20) 0%, rgba(122,31,61,0) 70%)',
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          bottom: -160,
          right: -160,
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(161,98,7,0.20) 0%, rgba(161,98,7,0) 70%)',
        }}
      />

      <Fade in timeout={450}>
        <Box sx={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
          <LogoSection />
          <FormContainer>
            {title && (
              <Typography variant="h6" component="h1" gutterBottom color="primary.dark">
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {subtitle}
              </Typography>
            )}
            {children}
          </FormContainer>
        </Box>
      </Fade>
    </Box>
  );
}
