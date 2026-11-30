import { create } from "zustand";

import { createSessionApi } from "../services/authApi";
import * as authService from "../services/authService";
import { clearTokens, readTokens, saveTokens } from "../services/tokenService";
import { AuthError, type AuthFailure, type AuthSession, type AuthUser, type LoginCredentials } from "../types/auth";
import { withTimeout } from "../utils/withTimeout";

interface AuthStore {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLoggingOut: boolean;
  hydrationStatus: "idle" | "loading" | "ready" | "error";
  error: AuthFailure | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<boolean>;
  restoreSession: () => Promise<boolean>;
  refreshTokens: () => Promise<boolean>;
  loadProfile: () => Promise<void>;
  clearError: () => void;
}

const emptySession = { user: null, accessToken: null, isAuthenticated: false };

function asAuthFailure(error: unknown): AuthFailure {
  const { code, message } = error instanceof AuthError ? error : new AuthError("unavailable");
  return { code, message };
}

export const useAuthStore = create<AuthStore>()((set, get) => {
  let activeOperation: AbortController | null = null;
  let sessionController: AbortController | null = null;
  let tokenVersion = 0;
  let pendingRefresh: { signal: AbortSignal; promise: Promise<boolean> } | null = null;

  function getActiveSession() {
    const { accessToken, isAuthenticated } = get();
    if (!isAuthenticated || !accessToken || !sessionController) return null;
    return { accessToken, signal: sessionController.signal, tokenVersion };
  }

  const sessionApi = createSessionApi(getActiveSession, async (signal) => {
    if (await get().refreshTokens()) return;
    if (signal.aborted) throw new AuthError("cancelled");
    throw new AuthError(get().error?.code ?? "unavailable");
  });

  function endSession() {
    const session = sessionController;
    sessionController = null;
    session?.abort();
  }

  function applySession(session: AuthSession, signal: AbortSignal): boolean {
    if (signal.aborted) return false;
    sessionController ??= new AbortController();
    tokenVersion += 1;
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
    if (activeOperation || get().isLoggingOut) return false;
    const controller = new AbortController();
    activeOperation = controller;
    const { signal } = controller;
    if (restoring) endSession();
    set({ isLoading: true, error: null, ...(restoring && { ...emptySession, hydrationStatus: "loading" }) });

    try {
      if (signal.aborted) return false;
      const pending = operation(signal);
      return await (restoring ? withTimeout(pending, 35_000, new AuthError("restore-timeout")) : pending);
    } catch (error) {
      if (signal.aborted) return false;
      let failure = asAuthFailure(error);
      if (failure.code === "restore-timeout") controller.abort();
      if (failure.code === "invalid-session") {
        const removal = clearTokens();
        endSession();
        set(emptySession);
        try {
          await withTimeout(removal, 8_000, new AuthError("storage-delete"));
        } catch (storageError) {
          failure = asAuthFailure(storageError);
        }
      }
      if (activeOperation === controller) {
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
    isLoggingOut: false,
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

    refreshTokens: () => {
      const session = getActiveSession();
      if (!session) return Promise.resolve(false);
      if (pendingRefresh?.signal === session.signal) return pendingRefresh.promise;

      // Registra la promesa antes de publicar el cambio a isLoading.
      const promise = Promise.resolve().then(() => {
        if (session.signal.aborted) return false;
        return run(async (signal) => {
          const tokens = await readTokens();
          if (signal.aborted) return false;
          if (!tokens) throw new AuthError("invalid-session");

          const renewed = await authService.refreshTokens(tokens.refreshToken, signal);
          if (renewed.user.id !== get().user?.id) throw new AuthError("invalid-response");
          return saveSession(renewed, signal);
        });
      }).finally(() => {
        if (pendingRefresh?.promise === promise) pendingRefresh = null;
      });
      pendingRefresh = { signal: session.signal, promise };
      return promise;
    },

    loadProfile: async () => {
      const session = getActiveSession();
      if (!session) return;
      try {
        const user = await sessionApi.getProfile();
        if (session.signal.aborted) return;
        if (user.id !== get().user?.id) throw new AuthError("invalid-response");
        set({ user, error: null });
      } catch (error) {
        if (!session.signal.aborted) set({ error: asAuthFailure(error) });
      }
    },

    logout: async () => {
      if (get().isLoggingOut) return false;
      const interruptedOperation = activeOperation;
      activeOperation = null;
      // El borrado queda en cola después de cualquier escritura que ya haya comenzado.
      const removal = clearTokens();
      set({ ...emptySession, isLoading: true, isLoggingOut: true, hydrationStatus: "loading", error: null });
      endSession();
      interruptedOperation?.abort();

      try {
        await withTimeout(removal, 8_000, new AuthError("storage-delete"));
        set({ hydrationStatus: "ready" });
        return true;
      } catch (error) {
        set({ error: asAuthFailure(error), hydrationStatus: "error" });
        return false;
      } finally {
        set({ isLoading: false, isLoggingOut: false });
      }
    },

    clearError: () => set({ error: null }),
  };
});
