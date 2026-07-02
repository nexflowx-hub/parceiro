"use client";

import { create } from "zustand";

// Global UI state for cross-component interactions (open wizard / open consultant)
// without prop drilling across landing sections.

interface UIState {
  wizardOpen: boolean;
  consultantOpen: boolean;
  openWizard: () => void;
  closeWizard: () => void;
  openConsultant: () => void;
  closeConsultant: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  wizardOpen: false,
  consultantOpen: false,
  openWizard: () => set({ wizardOpen: true }),
  closeWizard: () => set({ wizardOpen: false }),
  openConsultant: () => set({ consultantOpen: true }),
  closeConsultant: () => set({ consultantOpen: false }),
}));
