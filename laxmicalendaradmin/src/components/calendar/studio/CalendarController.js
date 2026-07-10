import React, { useMemo } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { getMonthGrid, WEEKDAY_LABELS, MONTH_NAMES } from '../../../utils/monthGrid';
import { useMappingStudioStore } from '../../../store/mappingStudioStore';

// Reads touchPoints/activeDate directly (not via the store's dateState() method) so
// this component actually re-renders on the relevant state changes - Zustand
// selectors only trigger re-renders on the slice you select, not on methods that
// close over other state internally.
const STATE_STYLES = {
  not_mapped: { border: '1px solid', borderColor: 'divider', color: 'text.primary', bgcolor: 'background.paper' },
  selected: { border: '2px solid', borderColor: 'primary.main', color: 'primary.dark', bgcolor: 'rgba(122,31,61,0.08)' },
  mapped: { border: '1px solid', borderColor: 'success.main', color: 'success.dark', bgcolor: 'rgba(31,122,61,0.08)' },
  locked: { border: '1px solid', borderColor: 'text.disabled', color: 'text.disabled', bgcolor: 'action.disabledBackground' },
};

export default function CalendarController({ year, onSelectDate }) {
  const activeMonthMeta = useMappingStudioStore((s) => s.activeMonthMeta);
  const touchPoints = useMappingStudioStore((s) => s.touchPoints);
  const activeDate = useMappingStudioStore((s) => s.activeDate);

  const month = activeMonthMeta?.month;
  const grid = useMemo(() => (month ? getMonthGrid(year, month) : []), [year, month]);

  if (!activeMonthMeta) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="text.secondary">Select a month to begin mapping.</Typography>
      </Box>
    );
  }

  function stateFor(date) {
    if (date === activeDate) return 'selected';
    const tp = touchPoints.get(date);
    if (!tp) return 'not_mapped';
    return tp.locked ? 'locked' : 'mapped';
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="subtitle1" gutterBottom color="primary.dark">
        {MONTH_NAMES[month - 1]} {year}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5, maxWidth: 380 }}>
        {WEEKDAY_LABELS.map((label) => (
          <Typography key={label} variant="caption" align="center" color="text.secondary" fontWeight={600}>
            {label}
          </Typography>
        ))}
        {grid.map((date, idx) => {
          if (date === null) return <Box key={idx} />;
          const state = stateFor(date);
          return (
            <Box
              key={idx}
              onClick={() => onSelectDate(date)}
              role="button"
              tabIndex={0}
              sx={{
                aspectRatio: '1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 1,
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 600,
                ...STATE_STYLES[state],
                '&:hover': { opacity: 0.85 },
              }}
            >
              {date}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
