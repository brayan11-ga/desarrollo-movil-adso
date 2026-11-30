import { z } from "zod";

export const loginSchema = z.object({
  username: z.string("Escribe tu nombre de usuario.").trim().min(1, "Escribe tu nombre de usuario."),
  password: z.string("Escribe tu contraseña.").min(1, "Escribe tu contraseña."),
});

export const authProfileSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(1),
  email: z.email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  gender: z.string().min(1),
  image: z.url(),
});

export const jwtSchema = z.string().regex(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);

export const authRefreshResponseSchema = z.object({
  accessToken: jwtSchema,
  refreshToken: jwtSchema,
});

export const authLoginResponseSchema = authProfileSchema.extend(authRefreshResponseSchema.shape);
