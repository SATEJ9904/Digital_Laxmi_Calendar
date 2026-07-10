import React, { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorCard from '../../components/common/ErrorCard';
import MonthPreviewGrid from '../../components/calendar/studio/MonthPreviewGrid';
import CalendarController from '../../components/calendar/studio/CalendarController';
import MiniPreviewPanel from '../../components/calendar/studio/MiniPreviewPanel';
import SelectedAreaInfoPanel from '../../components/calendar/studio/SelectedAreaInfoPanel';
import StudioToolbar from '../../components/calendar/studio/StudioToolbar';
import PdfWorkspace from '../../components/calendar/studio/PdfWorkspace';
import TouchPointConfirmDialog from '../../components/calendar/studio/TouchPointConfirmDialog';
import useStudioKeyboardShortcuts from '../../components/calendar/studio/useStudioKeyboardShortcuts';
import { useMappingStudioStore } from '../../store/mappingStudioStore';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';
import { MONTH_NAMES } from '../../utils/monthGrid';

const ZOOM_STEP = 1.2;

export default function MappingStudioPage() {
  const { yearId } = useParams();
  const fitRef = useRef({ fitWidth: () => {}, fitHeight: () => {} });
  const workspaceRef = useRef(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const calendarYear = useMappingStudioStore((s) => s.calendarYear);
  const monthPages = useMappingStudioStore((s) => s.monthPages);
  const activeMonthPageId = useMappingStudioStore((s) => s.activeMonthPageId);
  const activeMonthMeta = useMappingStudioStore((s) => s.activeMonthMeta);
  const touchPoints = useMappingStudioStore((s) => s.touchPoints);
  const activeDate = useMappingStudioStore((s) => s.activeDate);
  const draftRect = useMappingStudioStore((s) => s.draftRect);
  const tool = useMappingStudioStore((s) => s.tool);
  const zoom = useMappingStudioStore((s) => s.zoom);
  const panOffset = useMappingStudioStore((s) => s.panOffset);
  const saveStatus = useMappingStudioStore((s) => s.saveStatus);
  const undoStack = useMappingStudioStore((s) => s.undoStack);
  const redoStack = useMappingStudioStore((s) => s.redoStack);
  const isLoadingYear = useMappingStudioStore((s) => s.isLoadingYear);
  const loadError = useMappingStudioStore((s) => s.loadError);

  const loadCalendarYear = useMappingStudioStore((s) => s.loadCalendarYear);
  const selectMonth = useMappingStudioStore((s) => s.selectMonth);
  const selectDate = useMappingStudioStore((s) => s.selectDate);
  const updateDraftRect = useMappingStudioStore((s) => s.updateDraftRect);
  const setZoom = useMappingStudioStore((s) => s.setZoom);
  const setPan = useMappingStudioStore((s) => s.setPan);
  const setTool = useMappingStudioStore((s) => s.setTool);
  const saveActiveTouchPoint = useMappingStudioStore((s) => s.saveActiveTouchPoint);
  const deleteActiveTouchPoint = useMappingStudioStore((s) => s.deleteActiveTouchPoint);
  const undo = useMappingStudioStore((s) => s.undo);
  const redo = useMappingStudioStore((s) => s.redo);
  const reset = useMappingStudioStore((s) => s.reset);

  useEffect(() => {
    loadCalendarYear(yearId);
    return () => reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yearId]);

  // Selecting a month "expands" the workspace below the preview grid and scrolls
  // it into view, rather than swapping the whole page - matches "expand it and
  // show that calendar screen at the bottom".
  const handleSelectMonth = useCallback(
    (monthPageId) => {
      selectMonth(monthPageId);
      requestAnimationFrame(() => {
        workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
    [selectMonth]
  );

  const handleDrawEnd = useCallback(() => {
    setConfirmOpen(true);
  }, []);

  const handleConfirmSave = useCallback(async () => {
    await saveActiveTouchPoint();
    setConfirmOpen(false);
  }, [saveActiveTouchPoint]);

  const handleConfirmCancel = useCallback(() => {
    setConfirmOpen(false);
    if (activeDate != null) selectDate(activeDate); // reverts draftRect to last-saved state
  }, [activeDate, selectDate]);

  const handleEscape = useCallback(() => {
    if (confirmOpen) {
      handleConfirmCancel();
    } else if (activeDate != null) {
      selectDate(activeDate);
    }
  }, [confirmOpen, handleConfirmCancel, activeDate, selectDate]);

  const handleEnter = useCallback(() => {
    if (confirmOpen) {
      handleConfirmSave();
    } else if (draftRect) {
      setConfirmOpen(true);
    }
  }, [confirmOpen, handleConfirmSave, draftRect]);

  useStudioKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onDelete: deleteActiveTouchPoint,
    onEscape: handleEscape,
    onSave: handleEnter,
    onSetTool: setTool,
  });

  if (isLoadingYear || !calendarYear) {
    return (
      <AppShell>
        {loadError ? (
          <Box sx={{ p: 4 }}>
            <ErrorCard message={getApiErrorMessage(loadError, 'Could not load this calendar year.')} />
          </Box>
        ) : (
          <LoadingSpinner fullPage />
        )}
      </AppShell>
    );
  }

  const isActiveMapped = activeDate != null && touchPoints.has(activeDate);
  const workspaceVisible = Boolean(activeMonthPageId);

  return (
    <AppShell>
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Typography variant="h6" color="primary.dark" gutterBottom>
          Calendar Mapping Studio &middot; {calendarYear.year}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Select a month below, then draw a rectangle over each printed date.
        </Typography>

        <MonthPreviewGrid
          monthPages={monthPages}
          activeMonthPageId={activeMonthPageId}
          onSelectMonth={handleSelectMonth}
          hasAdLinksPage={calendarYear.hasAdLinksPage}
          isAdLinksSelected={false}
          onSelectAdLinks={() => {}}
        />

        {workspaceVisible && (
          <Box ref={workspaceRef} sx={{ mt: 4, scrollMarginTop: 16 }}>
            <Divider sx={{ mb: 3 }} />
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                minHeight: '75vh',
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
                bgcolor: 'background.paper',
              }}
            >
              {/* Left: JS calendar (with year) + mini preview */}
              <Box sx={{ width: { xs: '100%', md: 320 }, flexShrink: 0, borderRight: { md: 1 }, borderColor: 'divider', overflowY: 'auto' }}>
                <Box sx={{ p: 2, pb: 0 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                    Mapping Year {calendarYear.year}
                  </Typography>
                  <Typography variant="subtitle1" color="primary.dark" sx={{ fontFamily: '"Playfair Display", serif' }}>
                    {activeMonthMeta ? MONTH_NAMES[activeMonthMeta.month - 1] : ''}
                  </Typography>
                </Box>
                <CalendarController year={calendarYear.year} onSelectDate={selectDate} />
                <Divider sx={{ my: 1 }} />
                <MiniPreviewPanel monthMeta={activeMonthMeta} draftRect={draftRect} />
              </Box>

              {/* Right: toolbar + expanded workspace + live selected-area info */}
              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <StudioToolbar
                    tool={tool}
                    onToolChange={setTool}
                    onZoomIn={() => setZoom(zoom * ZOOM_STEP)}
                    onZoomOut={() => setZoom(zoom / ZOOM_STEP)}
                    onFitWidth={() => fitRef.current.fitWidth()}
                    onFitHeight={() => fitRef.current.fitHeight()}
                    onReset={() => fitRef.current.fitWidth()}
                    onUndo={undo}
                    onRedo={redo}
                    canUndo={undoStack.length > 0}
                    canRedo={redoStack.length > 0}
                    onDelete={deleteActiveTouchPoint}
                    canDelete={isActiveMapped}
                    onSave={() => setConfirmOpen(true)}
                    canSave={Boolean(draftRect) && activeDate != null}
                    saveStatus={saveStatus}
                  />
                </Box>
                <Box sx={{ flexGrow: 1, minHeight: 320 }}>
                  <PdfWorkspace
                    monthMeta={activeMonthMeta}
                    touchPoints={touchPoints}
                    activeDate={activeDate}
                    draftRect={draftRect}
                    tool={tool}
                    zoom={zoom}
                    panOffset={panOffset}
                    onDraftRectChange={updateDraftRect}
                    onZoom={setZoom}
                    onPan={setPan}
                    onRequestFit={fitRef}
                    onDrawEnd={handleDrawEnd}
                  />
                </Box>
                <SelectedAreaInfoPanel
                  date={activeDate}
                  month={activeMonthMeta?.month}
                  year={calendarYear.year}
                  rect={draftRect}
                />
              </Box>
            </Box>
          </Box>
        )}
      </Container>

      <TouchPointConfirmDialog
        open={confirmOpen}
        date={activeDate}
        month={activeMonthMeta?.month}
        year={calendarYear.year}
        rect={draftRect}
        onSave={handleConfirmSave}
        onCancel={handleConfirmCancel}
        saving={saveStatus === 'saving'}
      />
    </AppShell>
  );
}
