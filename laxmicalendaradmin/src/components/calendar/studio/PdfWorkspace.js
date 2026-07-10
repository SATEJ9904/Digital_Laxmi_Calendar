import React, { useEffect, useRef, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Rect, Text } from 'react-konva';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useHtmlImage from './useHtmlImage';
import useAuthenticatedImage from '../../../hooks/useAuthenticatedImage';

const MIN_SCALE = 0.2;
const MAX_SCALE = 8;
const MIN_DRAG_PX = 4; // ignore accidental clicks that don't actually drag
const EDGE_HIT_PX = 8; // screen-pixel tolerance for grabbing a rect's border to resize
const MIN_RESIZE_PX = 20; // smallest allowed rect dimension, in source-image pixels

// Coordinates are always kept in "image space" (pixels of the original preview
// image) so a single Stage-level scale/position transform handles zoom/pan for
// every child uniformly - rects never need their own scale math.
export default function PdfWorkspace({
  monthMeta,
  touchPoints,
  activeDate,
  draftRect,
  tool,
  zoom,
  panOffset,
  onDraftRectChange,
  onZoom,
  onPan,
  onRequestFit,
  onDrawEnd,
}) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const didDrawRef = useRef(false);
  const resizeStartRef = useRef(null);

  const [containerSize, setContainerSize] = useState({ width: 800, height: 500 });
  const [baseScale, setBaseScale] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [resizeEdges, setResizeEdges] = useState(null);
  const [hoverCursor, setHoverCursor] = useState(null);

  const previewWidth = monthMeta?.previewWidth || 1;
  const previewHeight = monthMeta?.previewHeight || 1;
  const imageObjectUrl = useAuthenticatedImage(monthMeta?.previewImagePath);
  const image = useHtmlImage(imageObjectUrl);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setContainerSize({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fitWidth = () => {
    const scale = containerSize.width / previewWidth;
    setBaseScale(scale);
    onZoom(1);
    onPan({ x: 0, y: 0 });
  };
  const fitHeight = () => {
    const scale = containerSize.height / previewHeight;
    setBaseScale(scale);
    onZoom(1);
    onPan({ x: 0, y: 0 });
  };

  // Fit-to-width whenever a new month image finishes loading.
  useEffect(() => {
    if (image && containerSize.width > 0) {
      fitWidth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image, monthMeta?._id]);

  useEffect(() => {
    if (onRequestFit) {
      onRequestFit.current = { fitWidth, fitHeight };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerSize, previewWidth, previewHeight]);

  const displayScale = baseScale * zoom;

  function handleWheel(e) {
    e.evt.preventDefault();
    const stage = stageRef.current;
    const oldScale = displayScale;
    const pointer = stage.getPointerPosition();
    const mousePointTo = {
      x: (pointer.x - panOffset.x) / oldScale,
      y: (pointer.y - panOffset.y) / oldScale,
    };
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const scaleBy = 1.08;
    const newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;
    const clamped = Math.min(Math.max(newScale, MIN_SCALE), MAX_SCALE);
    const newZoom = clamped / baseScale;
    const newPos = {
      x: pointer.x - mousePointTo.x * clamped,
      y: pointer.y - mousePointTo.y * clamped,
    };
    onZoom(newZoom);
    onPan(newPos);
  }

  function toImageSpace(pointer) {
    return {
      x: (pointer.x - panOffset.x) / displayScale,
      y: (pointer.y - panOffset.y) / displayScale,
    };
  }

  function getRectPx() {
    return {
      x: draftRect.x * previewWidth,
      y: draftRect.y * previewHeight,
      width: draftRect.width * previewWidth,
      height: draftRect.height * previewHeight,
    };
  }

  // Which border(s) of the rect a point is near, within `threshold` (image-space) px.
  // Returns null when the point isn't close to any edge (i.e. a plain interior click/hover).
  function edgesNearPointer(pos, rectPx, threshold) {
    const withinX = pos.x >= rectPx.x - threshold && pos.x <= rectPx.x + rectPx.width + threshold;
    const withinY = pos.y >= rectPx.y - threshold && pos.y <= rectPx.y + rectPx.height + threshold;
    if (!withinX || !withinY) return null;
    const edges = {
      left: Math.abs(pos.x - rectPx.x) <= threshold,
      right: Math.abs(pos.x - (rectPx.x + rectPx.width)) <= threshold,
      top: Math.abs(pos.y - rectPx.y) <= threshold,
      bottom: Math.abs(pos.y - (rectPx.y + rectPx.height)) <= threshold,
    };
    return edges.left || edges.right || edges.top || edges.bottom ? edges : null;
  }

  function cursorForEdges(edges) {
    if (!edges) return null;
    if ((edges.top && edges.left) || (edges.bottom && edges.right)) return 'nwse-resize';
    if ((edges.top && edges.right) || (edges.bottom && edges.left)) return 'nesw-resize';
    if (edges.left || edges.right) return 'ew-resize';
    if (edges.top || edges.bottom) return 'ns-resize';
    return null;
  }

  function handleRectMouseDown(e) {
    if (tool !== 'select' || !draftRect) return;
    const pointer = stageRef.current.getPointerPosition();
    const pos = toImageSpace(pointer);
    const threshold = EDGE_HIT_PX / displayScale;
    const edges = edgesNearPointer(pos, getRectPx(), threshold);
    if (!edges) return; // interior click: let the rect's own draggable prop move it
    e.cancelBubble = true;
    resizeStartRef.current = { rect: getRectPx() };
    setResizeEdges(edges);
    setHoverCursor(cursorForEdges(edges));
  }

  function handleRectHoverMove() {
    if (tool !== 'select' || !draftRect || resizeEdges) return;
    const pointer = stageRef.current.getPointerPosition();
    const pos = toImageSpace(pointer);
    const threshold = EDGE_HIT_PX / displayScale;
    setHoverCursor(cursorForEdges(edgesNearPointer(pos, getRectPx(), threshold)));
  }

  function handleRectHoverLeave() {
    if (!resizeEdges) setHoverCursor(null);
  }

  function handleMouseDown(e) {
    if (tool !== 'select') return;
    if (activeDate == null) return;
    // Only start a fresh draw when clicking the background image, not an existing
    // rect (that has its own drag/resize handlers).
    if (e.target !== e.target.getStage() && e.target.name() !== 'workspace-background') return;

    const pointer = stageRef.current.getPointerPosition();
    const pos = toImageSpace(pointer);
    setDrawStart(pos);
    setIsDrawing(true);
    didDrawRef.current = false;
  }

  function handleMouseMove() {
    if (resizeEdges) {
      const pointer = stageRef.current.getPointerPosition();
      const pos = toImageSpace(pointer);
      const start = resizeStartRef.current.rect;
      let x = start.x;
      let y = start.y;
      let width = start.width;
      let height = start.height;
      if (resizeEdges.right) width = Math.max(MIN_RESIZE_PX, pos.x - start.x);
      if (resizeEdges.bottom) height = Math.max(MIN_RESIZE_PX, pos.y - start.y);
      if (resizeEdges.left) {
        x = Math.min(pos.x, start.x + start.width - MIN_RESIZE_PX);
        width = start.x + start.width - x;
      }
      if (resizeEdges.top) {
        y = Math.min(pos.y, start.y + start.height - MIN_RESIZE_PX);
        height = start.y + start.height - y;
      }
      onDraftRectChange({
        x: x / previewWidth,
        y: y / previewHeight,
        width: width / previewWidth,
        height: height / previewHeight,
      });
      return;
    }
    if (!isDrawing || !drawStart) return;
    const pointer = stageRef.current.getPointerPosition();
    const pos = toImageSpace(pointer);

    const x = Math.min(drawStart.x, pos.x);
    const y = Math.min(drawStart.y, pos.y);
    const width = Math.abs(pos.x - drawStart.x);
    const height = Math.abs(pos.y - drawStart.y);

    if (width * displayScale < MIN_DRAG_PX || height * displayScale < MIN_DRAG_PX) return;

    const rect = {
      x: x / previewWidth,
      y: y / previewHeight,
      width: width / previewWidth,
      height: height / previewHeight,
    };

    didDrawRef.current = true;
    onDraftRectChange(rect);
  }

  function handleMouseUp() {
    if (resizeEdges) {
      resizeStartRef.current = null;
      setResizeEdges(null);
      setHoverCursor(null);
      onDrawEnd?.();
      return;
    }
    const finishedADraw = isDrawing && didDrawRef.current;
    setIsDrawing(false);
    setDrawStart(null);
    if (finishedADraw) onDrawEnd?.();
  }

  // Fired continuously during a drag/resize (not just on release) so the mini
  // preview's reveal mask tracks the rectangle's live position, per the spec.
  function handleRectDragMove(e) {
    const node = e.target;
    onDraftRectChange({
      x: node.x() / previewWidth,
      y: node.y() / previewHeight,
      width: draftRect.width,
      height: draftRect.height,
    });
  }

  function handleRectDragEnd() {
    onDrawEnd?.();
  }

  return (
    <Box ref={containerRef} sx={{ width: '100%', height: '100%', overflow: 'hidden', bgcolor: '#EFE0CE33', position: 'relative' }}>
      {!monthMeta && (
        <Box sx={{ p: 4 }}>
          <Typography color="text.secondary">Select a month to load its page.</Typography>
        </Box>
      )}
      {monthMeta && (
        <Stage
          ref={stageRef}
          width={containerSize.width}
          height={containerSize.height}
          scaleX={displayScale}
          scaleY={displayScale}
          x={panOffset.x}
          y={panOffset.y}
          draggable={tool === 'pan'}
          onDragEnd={(e) => {
            if (tool === 'pan') onPan({ x: e.target.x(), y: e.target.y() });
          }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          style={{ cursor: hoverCursor || (tool === 'pan' ? 'grab' : 'crosshair') }}
        >
          <Layer>
            {image && (
              <KonvaImage
                name="workspace-background"
                image={image}
                width={previewWidth}
                height={previewHeight}
              />
            )}

            {/* Dims the page while a date is actively being mapped, signalling
                "you're in mapping mode"; listening=false lets draw clicks pass
                through to the background image underneath. */}
            {image && activeDate != null && (
              <Rect x={0} y={0} width={previewWidth} height={previewHeight} fill="#1A0E08" opacity={0.45} listening={false} />
            )}

            {[...touchPoints.values()]
              .filter((tp) => tp.date !== activeDate)
              .map((tp) => (
                <React.Fragment key={tp.date}>
                  <Rect
                    x={tp.x * previewWidth}
                    y={tp.y * previewHeight}
                    width={tp.width * previewWidth}
                    height={tp.height * previewHeight}
                    stroke={tp.locked ? '#7A6A5D' : '#1F7A3D'}
                    strokeWidth={2 / displayScale}
                    fill={hoverDate === tp.date ? 'rgba(31,122,61,0.15)' : 'transparent'}
                    onMouseEnter={() => setHoverDate(tp.date)}
                    onMouseLeave={() => setHoverDate(null)}
                  />
                  {hoverDate === tp.date && (
                    <Text
                      x={tp.x * previewWidth}
                      y={tp.y * previewHeight - 16 / displayScale}
                      text={String(tp.date)}
                      fontSize={12 / displayScale}
                      fill="#1F7A3D"
                    />
                  )}
                </React.Fragment>
              ))}

            {draftRect && activeDate != null && (
              <Rect
                x={draftRect.x * previewWidth}
                y={draftRect.y * previewHeight}
                width={draftRect.width * previewWidth}
                height={draftRect.height * previewHeight}
                stroke="#7A1F3D"
                strokeWidth={2 / displayScale}
                hitStrokeWidth={(EDGE_HIT_PX * 2) / displayScale}
                fill="rgba(122,31,61,0.18)"
                draggable={tool === 'select' && !resizeEdges}
                onMouseDown={handleRectMouseDown}
                onMouseMove={handleRectHoverMove}
                onMouseLeave={handleRectHoverLeave}
                onDragMove={handleRectDragMove}
                onDragEnd={handleRectDragEnd}
              />
            )}
          </Layer>
        </Stage>
      )}
    </Box>
  );
}
