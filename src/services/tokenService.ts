import * as SecureStore from "expo-secure-store";
import { z } from "zod";

import { jwtSchema } from "../schemas/authSchema";
import { AuthError, type AuthTokens } from "../types/auth";
import { withTimeout } from "../utils/withTimeout";

const accessKey = "cleanpro-auth-access-token";
const refreshKey = "cleanpro-auth-refresh-token";
const tokenKeys = [accessKey, refreshKey];
const refreshEntrySchema = z.object({
  refreshToken: jwtSchema,
  accessSignature: z.string(),
});

interface TokenEntries {
  access: string | null;
  refresh: string | null;
}

let pendingStorage: Promise<void> = Promise.resolve();
let pendingRollback: TokenEntries | null = null;
let deletionPending = false;

function queueStorage<T>(operation: () => Promise<T>): Promise<T> {
  const result = pendingStorage.then(operation);
  pendingStorage = result.then(() => {}, () => {});
  return result;
}

async function readEntries(): Promise<TokenEntries> {
  try {
    const reads = Promise.all([
      SecureStore.getItemAsync(accessKey),
      SecureStore.getItemAsync(refreshKey),
    ]);
    const [access, refresh] = await withTimeout(reads, 8_000, new AuthError("storage-read"));
    return { access, refresh };
  } catch {
    throw new AuthError("storage-read");
  }
}

async function restoreEntry(key: string, previous: string | null): Promise<void> {
  if (await SecureStore.getItemAsync(key) === previous) return;
  if (previous === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, previous);
}

async function rollbackEntries(): Promise<void> {
  if (!pendingRollback) return;
  const results = await Promise.allSettled([
    restoreEntry(accessKey, pendingRollback.access),
    restoreEntry(refreshKey, pendingRollback.refresh),
  ]);
  if (results.some((result) => result.status === "rejected")) throw new AuthError("storage-write");
  pendingRollback = null;
}

async function deleteEntries(): Promise<void> {
  pendingRollback = null;
  deletionPending = true;
  const results = await Promise.allSettled(
    tokenKeys.map(async (key) => SecureStore.deleteItemAsync(key)),
  );
  const failed = results.filter((result) => result.status === "rejected");
  if (failed.length === tokenKeys.length) {
    // Si el borrado falla por completo, invalida el par para un posible reinicio.
    await Promise.allSettled(tokenKeys.map(async (key) => SecureStore.setItemAsync(key, "logout-pending")));
  }
  if (failed.length > 0) throw new AuthError("storage-delete");
  deletionPending = false;
}

export function readTokens(): Promise<AuthTokens | null> {
  return queueStorage(async () => {
    if (deletionPending) await deleteEntries();
    await rollbackEntries();
    const { access, refresh } = await readEntries();
    if (access === null && refresh === null) return null;

    const accessToken = jwtSchema.safeParse(access);
    const storedRefresh = refreshEntrySchema.safeParse(parseRefreshEntry(refresh));
    if (accessToken.success && storedRefresh.success &&
        storedRefresh.data.accessSignature === accessToken.data.split(".")[2]) {
      return { accessToken: accessToken.data, refreshToken: storedRefresh.data.refreshToken };
    }

    // Un reinicio durante una escritura o un borrado puede dejar un par incompleto.
    await deleteEntries();
    return null;
  });
}

function parseRefreshEntry(value: string | null): unknown {
  if (value === null) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function saveTokens(tokens: AuthTokens): Promise<void> {
  return queueStorage(async () => {
    if (deletionPending) await deleteEntries();
    await rollbackEntries();
    const previous = await readEntries();
    // Vincula el refresh token con el access token de la misma escritura.
    const refresh = JSON.stringify({
      refreshToken: tokens.refreshToken,
      accessSignature: tokens.accessToken.split(".")[2],
    });

    try {
      await SecureStore.setItemAsync(accessKey, tokens.accessToken);
      await SecureStore.setItemAsync(refreshKey, refresh);
    } catch {
      pendingRollback = previous;
      await rollbackEntries();
      throw new AuthError("storage-write");
    }
  });
}

export function clearTokens(): Promise<void> {
  return queueStorage(deleteEntries);
}
