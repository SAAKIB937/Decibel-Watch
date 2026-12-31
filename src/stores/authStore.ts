import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthState } from '@/types/user';

interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      
      login: async (email: string, password: string) => {
        // Mock authentication - in production, this would call backend API
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const mockUser: User = {
          id: '1',
          email,
          name: email.split('@')[0],
          role: 'admin',
          createdAt: new Date(),
        };
        
        set({ user: mockUser, isAuthenticated: true });
      },
      
      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
      
      register: async (email: string, password: string, name: string) => {
        // Mock registration
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const mockUser: User = {
          id: '1',
          email,
          name,
          role: 'admin',
          createdAt: new Date(),
        };
        
        set({ user: mockUser, isAuthenticated: true });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
