import React from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { MONTH_NAMES } from '../../../utils/monthGrid';

export default function SelectedDateInfo({ date, month, year, isMapped }) {
  if (date == null) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          No date selected
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
        Selected Date
      </Typography>
      <Typography variant="h6" color="primary.dark" sx={{ fontFamily: '"Playfair Display", serif' }}>
        {date} {MONTH_NAMES[month - 1]} {year}
      </Typography>
      <Chip
        size="small"
        sx={{ mt: 0.5 }}
        label={isMapped ? 'Mapped' : 'Waiting For Mapping'}
        color={isMapped ? 'success' : 'warning'}
        variant={isMapped ? 'filled' : 'outlined'}
      />
    </Box>
  );
}
