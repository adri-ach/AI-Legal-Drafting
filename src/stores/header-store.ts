import { create } from 'zustand';

export interface ShellUser {
  id: number;
  email: string;
  name: string;
  language: string;
}

export interface ShellCompany {
  id: number;
  name: string;
  npwp: string;
  email: string;
}

interface HeaderState {
  user: ShellUser | null;
  activeCompany: ShellCompany | null;
  language: string | null;
  isLoading: boolean;
  setLanguage: (language: string) => void;
}

// Prototype: a fixed signed-in user and company instead of document-repository's shell.
export const useHeaderStore = create<HeaderState>((set) => ({
  user: { id: 1, email: 'rina@example.com', name: 'Rina Wijaya', language: 'en' },
  activeCompany: {
    id: 1,
    name: 'PT Achilles Sistem Indonesia',
    npwp: '01.234.567.8-901.000',
    email: 'legal@example.com',
  },
  language: 'en',
  isLoading: false,
  setLanguage: (language) => set({ language }),
}));
