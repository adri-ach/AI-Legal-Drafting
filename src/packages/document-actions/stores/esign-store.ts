import { create } from 'zustand';
import type { PdfDimensions, SignaturePosition } from '../types/esign';
import { ESIGN_DEFAULT_WIDTH, ESIGN_DEFAULT_HEIGHT } from '../types/esign';

interface ESignStore {
  positions: SignaturePosition[];
  currentPage: number;
  lastId: number;
  /** Full dims (incl. original PDF-native size) so submit-time coordinate math can
   *  read it directly from the store instead of a component-local ref. */
  pdfDimensions: PdfDimensions | null;

  addPosition: (
    page: number,
    specimenWidth: number,
    specimenHeight: number,
    scrollTop?: number,
  ) => void;
  removePosition: (id: number) => void;
  updatePosition: (position: SignaturePosition) => void;
  /** Rescales all placed positions and the display dims by ratio, keeping them
   *  anchored to the same spot on the page when the zoom level changes. The
   *  PDF-native originalWidth/originalHeight never change — only on-screen size does. */
  rescalePositions: (ratio: number) => void;
  setCurrentPage: (page: number) => void;
  setPdfDimensions: (dims: PdfDimensions) => void;
  getPositionsForPage: (page: number) => SignaturePosition[];
  getAllPositions: () => SignaturePosition[];
  reset: () => void;
}

export const useESignStore = create<ESignStore>((set, get) => ({
  positions: [],
  currentPage: 1,
  lastId: 0,
  pdfDimensions: null,

  addPosition: (page, specimenWidth, specimenHeight, scrollTop = 0) => {
    const state = get();
    const id = state.lastId + 1;
    const dims = state.pdfDimensions;

    let width = ESIGN_DEFAULT_WIDTH;
    let height = ESIGN_DEFAULT_HEIGHT;

    if (specimenWidth > 0 && specimenHeight > 0) {
      const ratio = specimenHeight / specimenWidth;
      width = ESIGN_DEFAULT_WIDTH;
      height = Math.round(width * ratio);
    }

    const rawX = 20;
    const rawY = scrollTop + 20;
    const x = dims ? Math.min(rawX, dims.displayWidth - width) : rawX;
    const y = dims ? Math.min(rawY, dims.displayHeight - height) : rawY;

    const newPosition: SignaturePosition = {
      id,
      x: Math.max(0, x),
      y: Math.max(0, y),
      width,
      height,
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

  getPositionsForPage: (page) => {
    return get().positions.filter((p) => p.page === page);
  },

  getAllPositions: () => {
    return get().positions;
  },

  reset: () => {
    set({ positions: [], currentPage: 1, lastId: 0, pdfDimensions: null });
  },
}));
