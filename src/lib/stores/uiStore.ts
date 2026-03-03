import { create } from "zustand";

interface UiState {
  sidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  chatbotOpen: boolean;
  language: string;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  toggleChatbot: () => void;
  setLanguage: (lang: string) => void;
  closeMobileSidebar: () => void;
}

export const useUiStore = create<UiState>()((set) => ({
  sidebarOpen: true,
  mobileSidebarOpen: false,
  chatbotOpen: false,
  language: "en",
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleMobileSidebar: () => set((state) => ({ mobileSidebarOpen: !state.mobileSidebarOpen })),
  toggleChatbot: () => set((state) => ({ chatbotOpen: !state.chatbotOpen })),
  setLanguage: (language) => set({ language }),
  closeMobileSidebar: () => set({ mobileSidebarOpen: false }),
}));
