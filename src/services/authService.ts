import { loginSchema } from "../schemas/authSchema";
import { AuthError, type AuthSession, type AuthTokens, type LoginCredentials } from "../types/auth";
import { getProfile, postLogin, postRefresh } from "./authApi";

export async function login(credentials: LoginCredentials, signal?: AbortSignal): Promise<AuthSession> {
  const parsed = loginSchema.safeParse(credentials);
  if (!parsed.success) throw new AuthError("invalid-input");

  const { accessToken, refreshToken, ...user } = await postLogin(parsed.data, signal);
  return { user, tokens: { accessToken, refreshToken } };
}

export async function refreshTokens(refreshToken: string, signal?: AbortSignal): Promise<AuthSession> {
  const tokens = await postRefresh(refreshToken, signal);
  if (signal?.aborted) throw new AuthError("cancelled");
  const user = await getProfile(tokens.accessToken, signal);
  return { user, tokens };
}

export async function restoreSession(
  tokens: AuthTokens,
  signal?: AbortSignal,
): Promise<{ session: AuthSession; renewed: boolean }> {
  try {
    const user = await getProfile(tokens.accessToken, signal);
    return { session: { user, tokens }, renewed: false };
  } catch (error) {
    if (signal?.aborted || !(error instanceof AuthError) || error.code !== "invalid-session") throw error;
    return { session: await refreshTokens(tokens.refreshToken, signal), renewed: true };
  }
}
