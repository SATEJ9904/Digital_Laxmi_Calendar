import React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { MONTH_NAMES } from '../../../utils/monthGrid';
import { formatRegion } from '../../../utils/formatRegion';

// Coordinates are shown only as a plain-language, read-only summary, never as
// editable X/Y/Width/Height fields - mapping stays fully visual, per spec.
export default function TouchPointConfirmDialog({ open, date, month, year, rect, onSave, onCancel, saving }) {
  const region = formatRegion(rect);

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontFamily: '"Playfair Display", serif' }}>Confirm Mapping</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5}>
          <Typography variant="body1">
            Date: <strong>{date} {month ? MONTH_NAMES[month - 1] : ''} {year}</strong>
          </Typography>
          {region && (
            <Typography variant="body2" color="text.secondary">
              Position: X {region.x}, Y {region.y} &middot; Size: {region.width} &times; {region.height}
            </Typography>
          )}
          <Typography variant="caption" color="text.secondary">
            Check the mini preview to confirm this is the correct printed area, then save.
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button variant="contained" onClick={onSave} disabled={saving} autoFocus>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
