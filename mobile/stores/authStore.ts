import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  weight: number;
  age: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  dietType: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian';
  proteinGoal: number;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;

  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (data: Partial<User> & { email: string; password: string }) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
}

// Mock user for development
const MOCK_USER: User = {
  id: 'usr_001',
  name: 'Arjun Sharma',
  email: 'arjun@proteinfirst.in',
  weight: 72,
  age: 28,
  activityLevel: 'moderate',
  dietType: 'vegetarian',
  proteinGoal: 120,
  createdAt: '2025-01-15T10:00:00Z',
};

export const useAuthStore = create<AuthState>((set) => ({
  user: MOCK_USER,
  isAuthenticated: true,
  isLoading: false,
  token: 'mock_token_xyz',

  login: async (_email: string, _password: string) => {
    set({ isLoading: true });
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 1200));
    set({
      user: MOCK_USER,
      isAuthenticated: true,
      isLoading: false,
      token: 'mock_token_xyz',
    });
  },

  loginWithGoogle: async () => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 1500));
    set({
      user: MOCK_USER,
      isAuthenticated: true,
      isLoading: false,
      token: 'mock_google_token',
    });
  },

  register: async (data) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 1500));
    const newUser: User = {
      ...MOCK_USER,
      ...data,
      id: 'usr_' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    set({
      user: newUser,
      isAuthenticated: true,
      isLoading: false,
      token: 'mock_register_token',
    });
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      token: null,
    });
  },

  updateProfile: (data) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...data } : null,
    }));
  },

  setLoading: (loading) => set({ isLoading: loading }),
}));
