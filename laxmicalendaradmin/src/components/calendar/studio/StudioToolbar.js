import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import NearMeIcon from '@mui/icons-material/NearMe';
import PanToolIcon from '@mui/icons-material/PanTool';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import FitScreenIcon from '@mui/icons-material/FitScreen';
import HeightIcon from '@mui/icons-material/Height';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import DeleteOutlineIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ErrorOutlineIcon from '@mui/icons-material/Error';

const SAVE_STATUS_META = {
  idle: null,
  saving: { icon: <CloudUploadIcon fontSize="small" />, label: 'Saving...', color: 'default' },
  saved: { icon: <CloudDoneIcon fontSize="small" />, label: 'Saved', color: 'success' },
  unsaved: { icon: <CloudUploadIcon fontSize="small" />, label: 'Unsaved changes', color: 'warning' },
  error: { icon: <ErrorOutlineIcon fontSize="small" />, label: 'Save failed', color: 'error' },
};

export default function StudioToolbar({
  tool,
  onToolChange,
  onZoomIn,
  onZoomOut,
  onFitWidth,
  onFitHeight,
  onReset,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onDelete,
  canDelete,
  onSave,
  canSave,
  saveStatus,
}) {
  const statusMeta = SAVE_STATUS_META[saveStatus];

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1, flexWrap: 'wrap' }}>
      <ToggleButtonGroup size="small" value={tool} exclusive onChange={(e, val) => val && onToolChange(val)}>
        <ToggleButton value="select" aria-label="Pointer / rectangle tool">
          <Tooltip title="Pointer / Draw Rectangle (V)">
            <NearMeIcon fontSize="small" />
          </Tooltip>
        </ToggleButton>
        <ToggleButton value="pan" aria-label="Hand tool">
          <Tooltip title="Hand Tool - Pan (Space)">
            <PanToolIcon fontSize="small" />
          </Tooltip>
        </ToggleButton>
      </ToggleButtonGroup>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      <Tooltip title="Zoom In">
        <IconButton size="small" onClick={onZoomIn}>
          <ZoomInIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Zoom Out">
        <IconButton size="small" onClick={onZoomOut}>
          <ZoomOutIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Fit Width">
        <IconButton size="small" onClick={onFitWidth}>
          <FitScreenIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Fit Height">
        <IconButton size="small" onClick={onFitHeight}>
          <HeightIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Reset Zoom">
        <IconButton size="small" onClick={onReset}>
          <RestartAltIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      <Tooltip title="Undo (Ctrl+Z)">
        <span>
          <IconButton size="small" onClick={onUndo} disabled={!canUndo}>
            <UndoIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Redo (Ctrl+Y)">
        <span>
          <IconButton size="small" onClick={onRedo} disabled={!canRedo}>
            <RedoIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Delete Selection (Del)">
        <span>
          <IconButton size="small" onClick={onDelete} disabled={!canDelete} color="error">
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>

      <Box sx={{ flexGrow: 1 }} />

      {statusMeta && (
        <Chip size="small" icon={statusMeta.icon} label={statusMeta.label} color={statusMeta.color} variant="outlined" />
      )}

      <Button size="small" variant="contained" startIcon={<SaveIcon />} onClick={onSave} disabled={!canSave}>
        Save Mapping
      </Button>
    </Box>
  );
}
