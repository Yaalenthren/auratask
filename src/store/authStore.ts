import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import * as authService from "../services/authService";
import type { AuthUser } from "../types/auth";

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,

      login: async (email, password) => {
        // If this throws, state is untouched and the caller shows the error.
        const { token, user } = await authService.login(email, password);
        set({ token, user });
      },

      logout: () => set({ token: null, user: null }),
    }),
    {
      name: "auratask.auth",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);
