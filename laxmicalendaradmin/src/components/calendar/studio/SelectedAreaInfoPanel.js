import React from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { MONTH_NAMES } from '../../../utils/monthGrid';
import { formatRegion } from '../../../utils/formatRegion';

function Field({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600}>
        {value ?? '—'}
      </Typography>
    </Box>
  );
}

// Live, read-only readout of the region currently being drawn/edited - updates as
// the publisher drags. Never an editable field; the popup confirm dialog is what
// actually commits the save.
export default function SelectedAreaInfoPanel({ date, month, year, rect }) {
  const region = formatRegion(rect);

  return (
    <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Typography variant="overline" color="text.secondary">
        Selected Area
      </Typography>
      {date == null ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Select a date on the calendar, then draw a rectangle over the printed date.
        </Typography>
      ) : (
        <Grid container spacing={2} sx={{ mt: 0.25 }}>
          <Grid item xs={6} sm={2}>
            <Field label="Date" value={date} />
          </Grid>
          <Grid item xs={6} sm={2}>
            <Field label="Month" value={month ? MONTH_NAMES[month - 1] : '—'} />
          </Grid>
          <Grid item xs={6} sm={2}>
            <Field label="Year" value={year} />
          </Grid>
          <Grid item xs={12} sm="auto">
            <Divider orientation="vertical" sx={{ display: { xs: 'none', sm: 'block' }, height: '100%' }} />
          </Grid>
          <Grid item xs={6} sm={1}>
            <Field label="X" value={region?.x} />
          </Grid>
          <Grid item xs={6} sm={1}>
            <Field label="Y" value={region?.y} />
          </Grid>
          <Grid item xs={6} sm={1}>
            <Field label="Width" value={region?.width} />
          </Grid>
          <Grid item xs={6} sm={1}>
            <Field label="Height" value={region?.height} />
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
