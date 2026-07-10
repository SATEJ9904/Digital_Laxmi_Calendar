import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useAuthenticatedImage from '../../../hooks/useAuthenticatedImage';

// Reveal-window trick: a dimmed full thumbnail sits underneath; a second copy of
// the same image, clipped to the draft rect's bounds and shifted so it lines up
// pixel-for-pixel with the base image, sits on top at full opacity. Because both
// copies share the same box, the "revealed" window always matches the real area.
export default function MiniPreviewPanel({ monthMeta, draftRect }) {
  const thumbUrl = useAuthenticatedImage(monthMeta?.thumbnailPath);
  const ASPECT = monthMeta ? monthMeta.previewHeight / monthMeta.previewWidth : 0.7;

  if (!monthMeta) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Mini preview unavailable
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
        Mini Preview
      </Typography>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          paddingTop: `${ASPECT * 100}%`,
          mt: 1,
          borderRadius: 1,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        {thumbUrl && (
          <Box
            component="img"
            src={thumbUrl}
            alt="Month page thumbnail"
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
          />
        )}
        {draftRect && thumbUrl && (
          <Box
            sx={{
              position: 'absolute',
              left: `${draftRect.x * 100}%`,
              top: `${draftRect.y * 100}%`,
              width: `${draftRect.width * 100}%`,
              height: `${draftRect.height * 100}%`,
              overflow: 'hidden',
              outline: '2px solid',
              outlineColor: 'secondary.main',
            }}
          >
            <Box
              component="img"
              src={thumbUrl}
              alt=""
              aria-hidden
              sx={{
                position: 'absolute',
                width: `${100 / draftRect.width}%`,
                height: `${100 / draftRect.height}%`,
                left: `${(-draftRect.x * 100) / draftRect.width}%`,
                top: `${(-draftRect.y * 100) / draftRect.height}%`,
                objectFit: 'cover',
              }}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}
