import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import type { ZodType } from "zod";

import { authLoginResponseSchema, authProfileSchema, authRefreshResponseSchema } from "../schemas/authSchema";
import { AuthError, type LoginCredentials } from "../types/auth";

const baseURL = "https://dummyjson.com";
const profilePath = "/auth/me";
const clientOptions = {
  baseURL,
  timeout: 10_000,
  maxRedirects: 0,
  withCredentials: false,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
};
const authClient = axios.create(clientOptions);

type AuthEndpoint = "login" | "profile" | "refresh";

function classifyError(error: unknown, endpoint: AuthEndpoint): AuthError {
  if (error instanceof AuthError) return error;
  if (axios.isAxiosError<unknown>(error)) {
    if (error.code === "ERR_CANCELED") return new AuthError("cancelled");
    const { status, data } = error.response ?? {};
    if (status === 401 || status === 403 || (status === 400 && endpoint !== "refresh")) {
      return new AuthError(endpoint === "login" ? "invalid-credentials" : "invalid-session");
    }
    // DummyJSON puede devolver 500 al verificar la firma de un access token inválido.
    if (endpoint === "profile" && status === 500 && typeof data === "object" && data !== null &&
        "message" in data && (data.message === "invalid signature" || data.message === "invalid token")) {
      return new AuthError("invalid-session");
    }
    if (!error.response && (error.request || error.code === "ERR_NETWORK" ||
        error.code === "ECONNABORTED" || error.code === "ETIMEDOUT")) {
      return new AuthError("connection");
    }
  }
  return new AuthError("unavailable");
}

async function request<T>(
  endpoint: AuthEndpoint,
  send: () => Promise<AxiosResponse<unknown>>,
  schema: ZodType<T>,
): Promise<T> {
  let response: AxiosResponse<unknown>;
  try {
    response = await send();
  } catch (error) {
    throw classifyError(error, endpoint);
  }

  const parsed = schema.safeParse(response.data);
  if (!parsed.success) throw new AuthError("invalid-response");
  return parsed.data;
}

export function postLogin(credentials: LoginCredentials, signal?: AbortSignal) {
  return request("login", () => authClient.post("/auth/login", credentials, { signal }), authLoginResponseSchema);
}

export function getProfile(accessToken: string, signal?: AbortSignal) {
  return request("profile", () => authClient.get(profilePath, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  }), authProfileSchema);
}

export function postRefresh(refreshToken: string, signal?: AbortSignal) {
  return request("refresh", () => authClient.post("/auth/refresh", { refreshToken }, { signal }), authRefreshResponseSchema);
}

interface ActiveSession {
  accessToken: string;
  signal: AbortSignal;
  tokenVersion: number;
}

interface SessionRequest extends InternalAxiosRequestConfig {
  tokenVersion?: number;
  retried?: boolean;
}

// La restauración y la verificación tras renovar usan el cliente sin interceptores.
export function createSessionApi(
  getSession: () => ActiveSession | null,
  renewSession: (signal: AbortSignal) => Promise<void>,
) {
  const client = axios.create(clientOptions);

  function currentSession(config: InternalAxiosRequestConfig): ActiveSession {
    const session = getSession();
    if (!session || session.signal.aborted || config.signal !== session.signal) throw new AuthError("cancelled");
    return session;
  }

  client.interceptors.request.use((config: SessionRequest) => {
    if (config.baseURL !== baseURL || config.url !== profilePath || config.method !== "get") {
      throw new AuthError("unauthorized-request");
    }
    const session = currentSession(config);
    config.headers.set("Authorization", `Bearer ${session.accessToken}`);
    config.tokenVersion = session.tokenVersion;
    return config;
  });

  client.interceptors.response.use(
    (response) => {
      currentSession(response.config);
      return response;
    },
    async (error: unknown) => {
      if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) throw error;

      const config: SessionRequest = error.config;
      const session = currentSession(config);
      if (config.retried) throw new AuthError("unauthorized-request");
      config.retried = true;

      // Otra petición puede haber renovado mientras llegaba este 401.
      if (config.tokenVersion === session.tokenVersion) await renewSession(session.signal);
      return client.request(config);
    },
  );

  return {
    async getProfile() {
      const session = getSession();
      if (!session) throw new AuthError("cancelled");
      return request("profile", () => client.get(profilePath, { signal: session.signal }), authProfileSchema);
    },
  };
}
