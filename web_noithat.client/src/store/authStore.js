// src/store/authStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,   // { userId, fullName, email, role }
 token: null,

      login: (authResponse) => {
 localStorage.setItem('auth_token', authResponse.token);
        set({
  token: authResponse.token,
          user: {
     userId: authResponse.userId,
      fullName: authResponse.fullName,
      email: authResponse.email,
  role: authResponse.role,
          },
        });
      },

      logout: () => {
        localStorage.removeItem('auth_token');
        set({ token: null, user: null });
    },

      isAdmin: () => {
  const state = useAuthStore.getState();
   return state.user?.role === 'Admin';
 },
    }),
    { name: 'noithat-auth' }
  )
);
