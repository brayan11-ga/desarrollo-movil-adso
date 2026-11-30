import axios, { type AxiosResponse } from "axios";
import type { ZodType } from "zod";

import { authLoginResponseSchema, authProfileSchema, authRefreshResponseSchema } from "../schemas/authSchema";
import { AuthError, type LoginCredentials } from "../types/auth";

const authClient = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 10_000,
  withCredentials: false,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

type AuthEndpoint = "login" | "profile" | "refresh";

function classifyError(error: unknown, endpoint: AuthEndpoint): AuthError {
  if (axios.isAxiosError<unknown>(error)) {
    const { status, data } = error.response ?? {};
    if (status === 400 || status === 401 || status === 403) {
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
  return request("profile", () => authClient.get("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  }), authProfileSchema);
}

export function postRefresh(refreshToken: string, signal?: AbortSignal) {
  return request("refresh", () => authClient.post("/auth/refresh", { refreshToken }, { signal }), authRefreshResponseSchema);
}
