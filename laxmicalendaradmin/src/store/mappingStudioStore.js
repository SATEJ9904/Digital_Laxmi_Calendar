import { create } from 'zustand';
import calendarApi from '../api/calendarApi';

// Single Zustand store scoped to one calendar year's studio session (reset on
// studio mount/unmount via reset()). Scoped only to this module - auth keeps its
// existing Context/useReducer.
export const useMappingStudioStore = create((set, get) => ({
  // --- data ---
  calendarYear: null,
  monthPages: [], // sidebar summaries: id, month, mappingStatus, totalDates, mappedDates
  activeMonthPageId: null,
  activeMonthMeta: null, // full MonthPage doc incl. previewWidth/Height, image paths
  touchPoints: new Map(), // Map<date, TouchPoint> - active month only, lazy-loaded

  // --- editor state ---
  activeDate: null,
  draftRect: null, // {x,y,width,height} in-progress rect for activeDate, pre-save
  isDragging: false,
  zoom: 1,
  panOffset: { x: 0, y: 0 },
  tool: 'select', // 'select' | 'pan'
  undoStack: [],
  redoStack: [],
  saveStatus: 'idle', // 'idle' | 'saving' | 'saved' | 'unsaved' | 'error'

  // --- ad links / preview / versions ---
  adLinks: [],
  previewMode: false,
  versions: [],

  // --- loading flags ---
  isLoadingYear: false,
  isLoadingMonth: false,
  loadError: null,

  // --- actions ---
  async loadCalendarYear(yearId) {
    set({ isLoadingYear: true, loadError: null });
    try {
      const [{ data: yearRes }, { data: monthsRes }] = await Promise.all([
        calendarApi.getCalendarYear(yearId),
        calendarApi.listMonthPages(yearId),
      ]);
      set({
        calendarYear: yearRes.data.calendarYear,
        monthPages: monthsRes.data.monthPages,
        adLinks: yearRes.data.calendarYear.adLinks || [],
        isLoadingYear: false,
      });
    } catch (err) {
      set({ isLoadingYear: false, loadError: err });
      throw err;
    }
  },

  async selectMonth(monthPageId) {
    const monthPages = get().monthPages;
    const meta = monthPages.find((m) => m._id === monthPageId) || null;
    set({
      activeMonthPageId: monthPageId,
      activeMonthMeta: meta,
      activeDate: null,
      draftRect: null,
      undoStack: [],
      redoStack: [],
      touchPoints: new Map(),
      isLoadingMonth: true,
      tool: 'select',
    });
    try {
      const { data } = await calendarApi.getTouchPoints(monthPageId);
      const map = new Map();
      for (const tp of data.data.touchPoints) map.set(tp.date, tp);
      set({ touchPoints: map, isLoadingMonth: false });
    } catch (err) {
      set({ isLoadingMonth: false, loadError: err });
    }
  },

  selectDate(date) {
    const existing = get().touchPoints.get(date);
    set({
      activeDate: date,
      draftRect: existing ? { x: existing.x, y: existing.y, width: existing.width, height: existing.height } : null,
    });
  },

  updateDraftRect(rect) {
    set({ draftRect: rect });
  },

  // Updates the sidebar's denormalized counters locally (mirrors the backend's
  // recomputeMonthCounts logic) so the sidebar reflects progress without a re-fetch.
  _bumpMonthCount(monthPageId, delta) {
    set((state) => ({
      monthPages: state.monthPages.map((mp) => {
        if (mp._id !== monthPageId) return mp;
        const mappedDates = mp.mappedDates + delta;
        const mappingStatus = mappedDates === 0 ? 'not_started' : mappedDates >= mp.totalDates ? 'completed' : 'in_progress';
        return { ...mp, mappedDates, mappingStatus };
      }),
    }));
  },

  advanceToNextUnmapped() {
    const { activeMonthMeta, touchPoints, activeDate } = get();
    if (!activeMonthMeta) return;
    const total = activeMonthMeta.totalDates;
    for (let offset = 1; offset <= total; offset++) {
      const candidate = ((activeDate - 1 + offset) % total) + 1;
      if (!touchPoints.has(candidate)) {
        get().selectDate(candidate);
        return;
      }
    }
    // every date mapped
    set({ activeDate: null, draftRect: null });
  },

  async saveActiveTouchPoint() {
    const { activeMonthPageId, activeDate, draftRect, touchPoints } = get();
    if (!activeMonthPageId || activeDate == null || !draftRect) return;
    if (draftRect.width < 0.002 || draftRect.height < 0.002) return; // ignore degenerate rects

    const before = touchPoints.get(activeDate) || null;
    set({ saveStatus: 'saving' });
    try {
      const { data } = await calendarApi.saveTouchPoint(activeMonthPageId, activeDate, draftRect);
      const saved = data.data.touchPoint;

      set((state) => {
        const nextMap = new Map(state.touchPoints);
        nextMap.set(activeDate, saved);
        return {
          touchPoints: nextMap,
          saveStatus: 'saved',
          undoStack: [...state.undoStack, { date: activeDate, before, after: saved }],
          redoStack: [],
        };
      });
      if (!before) get()._bumpMonthCount(activeMonthPageId, 1);
      get().advanceToNextUnmapped();
    } catch (err) {
      set({ saveStatus: 'error' });
      throw err;
    }
  },

  async deleteActiveTouchPoint() {
    const { activeMonthPageId, activeDate, touchPoints } = get();
    if (!activeMonthPageId || activeDate == null) return;
    const before = touchPoints.get(activeDate);
    if (!before) {
      set({ draftRect: null });
      return;
    }

    set({ saveStatus: 'saving' });
    try {
      await calendarApi.deleteTouchPoint(activeMonthPageId, activeDate);
      set((state) => {
        const nextMap = new Map(state.touchPoints);
        nextMap.delete(activeDate);
        return {
          touchPoints: nextMap,
          draftRect: null,
          saveStatus: 'saved',
          undoStack: [...state.undoStack, { date: activeDate, before, after: null }],
          redoStack: [],
        };
      });
      get()._bumpMonthCount(activeMonthPageId, -1);
    } catch (err) {
      set({ saveStatus: 'error' });
      throw err;
    }
  },

  // Applies a touch-point entry's `before` or `after` snapshot both to the server
  // (so undo/redo doesn't leave the DB out of sync with what's on screen) and to
  // local state.
  async _applyEntry(monthPageId, date, snapshot) {
    if (snapshot) {
      const { data } = await calendarApi.saveTouchPoint(monthPageId, date, {
        x: snapshot.x,
        y: snapshot.y,
        width: snapshot.width,
        height: snapshot.height,
        locked: snapshot.locked,
      });
      set((state) => {
        const nextMap = new Map(state.touchPoints);
        const hadBefore = nextMap.has(date);
        nextMap.set(date, data.data.touchPoint);
        if (!hadBefore) get()._bumpMonthCount(monthPageId, 1);
        return { touchPoints: nextMap };
      });
    } else {
      await calendarApi.deleteTouchPoint(monthPageId, date);
      set((state) => {
        const nextMap = new Map(state.touchPoints);
        const hadIt = nextMap.has(date);
        nextMap.delete(date);
        if (hadIt) get()._bumpMonthCount(monthPageId, -1);
        return { touchPoints: nextMap };
      });
    }
  },

  async undo() {
    const { undoStack, activeMonthPageId } = get();
    if (undoStack.length === 0) return;
    const entry = undoStack[undoStack.length - 1];
    set({ undoStack: undoStack.slice(0, -1), saveStatus: 'saving' });
    try {
      await get()._applyEntry(activeMonthPageId, entry.date, entry.before);
      set((state) => ({ redoStack: [...state.redoStack, entry], saveStatus: 'saved', activeDate: entry.date }));
      get().selectDate(entry.date);
    } catch {
      set({ saveStatus: 'error' });
    }
  },

  async redo() {
    const { redoStack, activeMonthPageId } = get();
    if (redoStack.length === 0) return;
    const entry = redoStack[redoStack.length - 1];
    set({ redoStack: redoStack.slice(0, -1), saveStatus: 'saving' });
    try {
      await get()._applyEntry(activeMonthPageId, entry.date, entry.after);
      set((state) => ({ undoStack: [...state.undoStack, entry], saveStatus: 'saved' }));
      get().selectDate(entry.date);
    } catch {
      set({ saveStatus: 'error' });
    }
  },

  setZoom(zoom) {
    set({ zoom });
  },
  setPan(panOffset) {
    set({ panOffset });
  },
  setTool(tool) {
    set({ tool });
  },
  togglePreviewMode() {
    set((state) => ({ previewMode: !state.previewMode }));
  },

  reset() {
    set({
      calendarYear: null,
      monthPages: [],
      activeMonthPageId: null,
      activeMonthMeta: null,
      touchPoints: new Map(),
      activeDate: null,
      draftRect: null,
      isDragging: false,
      zoom: 1,
      panOffset: { x: 0, y: 0 },
      tool: 'select',
      undoStack: [],
      redoStack: [],
      saveStatus: 'idle',
      adLinks: [],
      previewMode: false,
      versions: [],
      isLoadingYear: false,
      isLoadingMonth: false,
      loadError: null,
    });
  },
}));
