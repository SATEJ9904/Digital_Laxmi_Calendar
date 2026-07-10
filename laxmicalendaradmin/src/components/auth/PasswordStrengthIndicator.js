import React from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { getPasswordStrength } from '../../utils/passwordPolicy';

const SCORE_COLORS = ['error', 'error', 'warning', 'info', 'success'];

export default function PasswordStrengthIndicator({ password }) {
  if (!password) return null;

  const { score, label } = getPasswordStrength(password);
  const percent = (score / 4) * 100;

  return (
    <Box sx={{ mt: -1, mb: 1 }}>
      <LinearProgress
        variant="determinate"
        value={percent}
        color={SCORE_COLORS[score]}
        sx={{ height: 6, borderRadius: 3 }}
      />
      <Typography variant="caption" color="text.secondary">
        Password strength: {label}
      </Typography>
    </Box>
  );
}
