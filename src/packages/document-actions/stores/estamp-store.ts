import { create } from 'zustand';
import type { StampPosition } from '../types/estamp';
import type { PdfDimensions } from '../types/esign';

export const EMAT_DEFAULT_SIZE = 90;

interface EStampStore {
  positions: StampPosition[];
  currentPage: number;
  lastId: number;
  /** Full dims (incl. original PDF-native size) so submit-time coordinate math can
   *  read it directly from the store instead of a component-local ref. */
  pdfDimensions: PdfDimensions | null;

  addPosition: (page: number, scrollTop?: number) => void;
  removePosition: (id: number) => void;
  updatePosition: (position: StampPosition) => void;
  /** Rescales all placed positions and the display dims by ratio, keeping them
   *  anchored to the same spot on the page when the zoom level changes. The
   *  PDF-native originalWidth/originalHeight never change — only on-screen size does. */
  rescalePositions: (ratio: number) => void;
  setCurrentPage: (page: number) => void;
  setPdfDimensions: (dims: PdfDimensions) => void;
  getAllPositions: () => StampPosition[];
  reset: () => void;
}

export const useEStampStore = create<EStampStore>((set, get) => ({
  positions: [],
  currentPage: 1,
  lastId: 0,
  pdfDimensions: null,

  addPosition: (page, scrollTop = 0) => {
    const state = get();
    const id = state.lastId + 1;
    const dims = state.pdfDimensions;

    const rawX = 20;
    const rawY = scrollTop + 20;
    const x = dims ? Math.min(rawX, dims.displayWidth - EMAT_DEFAULT_SIZE) : rawX;
    const y = dims ? Math.min(rawY, dims.displayHeight - EMAT_DEFAULT_SIZE) : rawY;

    const newPosition: StampPosition = {
      id,
      x: Math.max(0, x),
      y: Math.max(0, y),
      width: EMAT_DEFAULT_SIZE,
      height: EMAT_DEFAULT_SIZE,
      page,
    };

    set({
      positions: [...state.positions, newPosition],
      lastId: id,
    });
  },

  removePosition: (id) => {
    set((state) => ({
      positions: state.positions.filter((p) => p.id !== id),
    }));
  },

  updatePosition: (position) => {
    set((state) => ({
      positions: state.positions.map((p) => (p.id === position.id ? position : p)),
    }));
  },

  rescalePositions: (ratio) => {
    set((state) => ({
      positions: state.positions.map((p) => ({
        ...p,
        x: p.x * ratio,
        y: p.y * ratio,
        width: p.width * ratio,
        height: p.height * ratio,
      })),
      pdfDimensions: state.pdfDimensions
        ? {
            ...state.pdfDimensions,
            displayWidth: state.pdfDimensions.displayWidth * ratio,
            displayHeight: state.pdfDimensions.displayHeight * ratio,
          }
        : null,
    }));
  },

  setCurrentPage: (page) => {
    set({ currentPage: page });
  },

  setPdfDimensions: (dims) => {
    set({ pdfDimensions: dims });
  },

  getAllPositions: () => {
    return get().positions;
  },

  reset: () => {
    set({ positions: [], currentPage: 1, lastId: 0, pdfDimensions: null });
  },
}));
