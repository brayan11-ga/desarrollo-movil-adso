import * as SecureStore from "expo-secure-store";
import { z } from "zod";

const PIN_KEY = "cleanpro-access-pin";
const pinSchema = z.string().length(4).regex(/^[0-9]{4}$/);

export async function saveStoredPin(pin: string): Promise<"saved" | "invalid"> {
  const validation = pinSchema.safeParse(pin);
  if (!validation.success) return "invalid";

  await SecureStore.setItemAsync(PIN_KEY, validation.data);
  return "saved";
}

export function readStoredPin(): Promise<string | null> {
  return SecureStore.getItemAsync(PIN_KEY);
}

export function deleteStoredPin(): Promise<void> {
  return SecureStore.deleteItemAsync(PIN_KEY);
}
