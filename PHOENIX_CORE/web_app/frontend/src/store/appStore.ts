import { create } from 'zustand';

// Zustand store for application state
interface AppState {
  // User authentication
  user: {
    id?: string;
    username?: string;
    email?: string;
    role?: string;
    family_id?: number;
    isAuthenticated: boolean;
    isDemoUser?: boolean;
    preferences?: any;
  };

  // UI state
  currentTab: number;
  theme: string;
  isLoading: boolean;
  compact: boolean;
  dense: boolean;
  textSize: 'small' | 'normal' | 'large';
  reducedMotionOverride: boolean;
  highContrast: boolean;
  // Parental controls
  kidMode: boolean;

  // Data state
  familyMembers: any[];
  temperatureData: any[];
  messages: any[];

  // Actions
  setUser: (user: any) => void;
  setCurrentTab: (tab: number) => void;
  setTheme: (theme: string) => void;
  setIsLoading: (loading: boolean) => void;
  setFamilyMembers: (members: any[]) => void;
  setTemperatureData: (data: any[]) => void;
  setMessages: (messages: any[]) => void;
  setCompact: (compact: boolean) => void;
  setDense: (dense: boolean) => void;
  setTextSize: (size: 'small' | 'normal' | 'large') => void;
  setReducedMotionOverride: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
  setKidMode: (v: boolean) => void;

  // Complex actions
  loginUser: (username: string) => void;
  logoutUser: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  user: {
    isAuthenticated: false,
  },
  currentTab: 0,
  theme: 'matteBlack', // Default to matte black theme
  isLoading: false,
  compact: false,
  dense: false,
  textSize: 'normal',
  reducedMotionOverride: false,
  highContrast: false,
  kidMode: false,
  familyMembers: [],
  temperatureData: [],
  messages: [],

  // Actions
  setUser: (user) => set({ user }),
  setCurrentTab: (tab) => set({ currentTab: tab }),
  setTheme: (theme) => set({ theme }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setFamilyMembers: (members) => set({ familyMembers: members }),
  setTemperatureData: (data) => set({ temperatureData: data }),
  setMessages: (messages) => set({ messages }),
  setCompact: (compact) => set({ compact }),
  setDense: (dense) => set({ dense }),
  setTextSize: (size) => set({ textSize: size }),
  setReducedMotionOverride: (v) => set({ reducedMotionOverride: v }),
  setHighContrast: (v) => set({ highContrast: v }),
  setKidMode: (v) => set({ kidMode: v }),

  // Complex actions
  loginUser: (username) => {
    set({
      user: {
        username,
        isAuthenticated: true,
      },
    });
  },

  logoutUser: () => {
    set({
      user: {
        isAuthenticated: false,
      },
      currentTab: 0,
    });
  },
}));
