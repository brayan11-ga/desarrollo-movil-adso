import { create } from "zustand";

import * as authService from "../services/authService";
import { clearTokens, readTokens, saveTokens } from "../services/tokenService";
import { AuthError, type AuthFailure, type AuthSession, type AuthUser, type LoginCredentials } from "../types/auth";

interface AuthStore {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hydrationStatus: "idle" | "loading" | "ready" | "error";
  error: AuthFailure | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<boolean>;
  restoreSession: () => Promise<boolean>;
  refreshTokens: () => Promise<boolean>;
  clearError: () => void;
}

const emptySession = { user: null, accessToken: null, isAuthenticated: false };

function asAuthFailure(error: unknown): AuthFailure {
  const { code, message } = error instanceof AuthError ? error : new AuthError("unavailable");
  return { code, message };
}

export const useAuthStore = create<AuthStore>()((set, get) => {
  let activeOperation: AbortController | null = null;
  let loggingOut = false;

  function applySession(session: AuthSession, signal: AbortSignal): boolean {
    if (signal.aborted) return false;
    set({
      user: session.user,
      accessToken: session.tokens.accessToken,
      isAuthenticated: true,
      hydrationStatus: "ready",
    });
    return !signal.aborted;
  }

  async function saveSession(session: AuthSession, signal: AbortSignal): Promise<boolean> {
    if (signal.aborted) return false;
    await saveTokens(session.tokens);
    return applySession(session, signal);
  }

  async function run(
    operation: (signal: AbortSignal) => Promise<boolean>,
    restoring = false,
  ): Promise<boolean> {
    if (activeOperation || loggingOut) return false;
    const controller = new AbortController();
    activeOperation = controller;
    const { signal } = controller;
    set({ isLoading: true, error: null, ...(restoring && { ...emptySession, hydrationStatus: "loading" }) });

    try {
      return !signal.aborted && await operation(signal);
    } catch (error) {
      if (signal.aborted) return false;
      let failure = asAuthFailure(error);
      if (failure.code === "invalid-session") {
        const removal = clearTokens();
        set(emptySession);
        try {
          await removal;
        } catch (storageError) {
          failure = asAuthFailure(storageError);
        }
      }
      if (!signal.aborted) {
        if (restoring || failure.code === "storage-delete") {
          set({ error: failure, hydrationStatus: failure.code === "invalid-session" ? "ready" : "error" });
        } else {
          set({ error: failure });
        }
      }
      return false;
    } finally {
      if (activeOperation === controller) {
        activeOperation = null;
        set({ isLoading: false });
      }
    }
  }

  return {
    ...emptySession,
    isLoading: false,
    hydrationStatus: "idle",
    error: null,

    login: (credentials) => get().isAuthenticated ? Promise.resolve(false) : run(async (signal) => {
      const session = await authService.login(credentials, signal);
      return saveSession(session, signal);
    }),

    restoreSession: () => run(async (signal) => {
      const tokens = await readTokens();
      if (signal.aborted) return false;
      if (!tokens) {
        set({ hydrationStatus: "ready" });
        return !signal.aborted;
      }

      const { session, renewed } = await authService.restoreSession(tokens, signal);
      return renewed ? saveSession(session, signal) : applySession(session, signal);
    }, true),

    refreshTokens: () => !get().isAuthenticated ? Promise.resolve(false) : run(async (signal) => {
      const tokens = await readTokens();
      if (signal.aborted) return false;
      if (!tokens) throw new AuthError("invalid-session");

      const session = await authService.refreshTokens(tokens.refreshToken, signal);
      return saveSession(session, signal);
    }),

    logout: async () => {
      if (loggingOut) return false;
      loggingOut = true;
      activeOperation?.abort();
      activeOperation = null;
      // El borrado queda en cola después de cualquier escritura que ya haya comenzado.
      const removal = clearTokens();
      set({ ...emptySession, isLoading: true, hydrationStatus: "loading", error: null });

      try {
        await removal;
        set({ hydrationStatus: "ready" });
        return true;
      } catch (error) {
        set({ error: asAuthFailure(error), hydrationStatus: "error" });
        return false;
      } finally {
        loggingOut = false;
        set({ isLoading: false });
      }
    },

    clearError: () => set({ error: null }),
  };
});
