import type { z } from "zod";
import type { authProfileSchema, authRefreshResponseSchema, loginSchema } from "../schemas/authSchema";

export type LoginCredentials = z.infer<typeof loginSchema>;
export type AuthUser = z.infer<typeof authProfileSchema>;
export type AuthTokens = z.infer<typeof authRefreshResponseSchema>;

export interface AuthSession {
  user: AuthUser;
  tokens: AuthTokens;
}

const authErrorMessages = {
  "invalid-input": "Escribe tu nombre de usuario y tu contraseña.",
  "invalid-credentials": "El nombre de usuario o la contraseña son incorrectos.",
  "invalid-session": "La sesión ya no es válida. Vuelve a iniciar sesión.",
  "unauthorized-request": "No se pudo autorizar esta consulta. Vuelve a intentarlo.",
  cancelled: "Se canceló la operación de autenticación.",
  connection: "No se pudo conectar con el servicio de autenticación. Vuelve a intentarlo.",
  unavailable: "El servicio de autenticación está temporalmente indisponible. Vuelve a intentarlo.",
  "invalid-response": "El servicio de autenticación devolvió una respuesta inválida.",
  "restore-timeout": "La verificación de la sesión tardó demasiado. Vuelve a intentarlo.",
  "storage-read": "No se pudo leer la sesión guardada. Vuelve a intentarlo.",
  "storage-write": "No se pudo guardar la sesión. Vuelve a intentarlo.",
  "storage-delete": "No se pudo eliminar toda la sesión del dispositivo. Vuelve a cerrar sesión.",
};

type AuthErrorCode = keyof typeof authErrorMessages;

export interface AuthFailure {
  code: AuthErrorCode;
  message: string;
}

export class AuthError extends Error implements AuthFailure {
  constructor(readonly code: AuthErrorCode) {
    super(authErrorMessages[code]);
    this.name = "AuthError";
  }
}
