import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import useAuthenticatedImage from '../../../hooks/useAuthenticatedImage';
import { MONTH_NAMES } from '../../../utils/monthGrid';

const STATUS_COLOR = {
  not_started: 'default',
  in_progress: 'warning',
  completed: 'success',
};

function PreviewCard({ selected, onClick, children }) {
  return (
    <Card
      elevation={selected ? 6 : 1}
      sx={{
        borderRadius: 2,
        border: '2px solid',
        borderColor: selected ? 'primary.main' : 'transparent',
        outline: selected ? '2px solid' : 'none',
        outlineColor: selected ? 'secondary.main' : 'transparent',
        outlineOffset: 2,
        transition: 'all 0.15s ease',
      }}
    >
      <CardActionArea onClick={onClick} sx={{ p: 1 }}>
        {children}
      </CardActionArea>
    </Card>
  );
}

function MonthCard({ monthPage, selected, onClick }) {
  const percent = monthPage.totalDates ? Math.round((monthPage.mappedDates / monthPage.totalDates) * 100) : 0;
  const isCompleted = monthPage.mappingStatus === 'completed';
  const thumbUrl = useAuthenticatedImage(monthPage.thumbnailPath);

  return (
    <PreviewCard selected={selected} onClick={onClick}>
      <Box
        sx={{
          width: '100%',
          aspectRatio: '4/3',
          borderRadius: 1,
          bgcolor: 'background.default',
          overflow: 'hidden',
          display: 'flex',
        }}
      >
        {thumbUrl && (
          <Box
            component="img"
            src={thumbUrl}
            alt={MONTH_NAMES[monthPage.month - 1]}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        )}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
        <Typography variant="body2" fontWeight={600}>
          {MONTH_NAMES[monthPage.month - 1]}
        </Typography>
        <Chip
          size="small"
          label={isCompleted ? 'Done' : `${percent}%`}
          color={STATUS_COLOR[monthPage.mappingStatus]}
          variant={monthPage.mappingStatus === 'not_started' ? 'outlined' : 'filled'}
        />
      </Box>
    </PreviewCard>
  );
}

// 6 cards per row on desktop, gracefully fewer on narrower viewports.
export default function MonthPreviewGrid({ monthPages, activeMonthPageId, onSelectMonth, hasAdLinksPage, isAdLinksSelected, onSelectAdLinks }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(6, 1fr)' },
        gap: 2,
      }}
    >
      {monthPages.map((mp) => (
        <MonthCard
          key={mp._id}
          monthPage={mp}
          selected={mp._id === activeMonthPageId && !isAdLinksSelected}
          onClick={() => onSelectMonth(mp._id)}
        />
      ))}

      {hasAdLinksPage && (
        <PreviewCard selected={isAdLinksSelected} onClick={onSelectAdLinks}>
          <Box
            sx={{
              width: '100%',
              aspectRatio: '4/3',
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'background.default',
            }}
          >
            <QrCode2Icon sx={{ fontSize: 36, color: 'secondary.main' }} />
          </Box>
          <Typography variant="body2" fontWeight={600} sx={{ mt: 1 }}>
            Ad Links
          </Typography>
        </PreviewCard>
      )}
    </Box>
  );
}
