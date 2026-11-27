import { z } from "zod";
import type { Service } from "../types";

const priceSchema = z
  .union([z.string().trim(), z.number()], "Escribe un precio válido.")
  .refine((price) => price !== "", { error: "Escribe el precio del servicio.", abort: true })
  .refine(
    (price) => typeof price === "number" || /^-?\d+$/.test(price),
    "Escribe el precio en pesos enteros, sin letras ni separadores.",
  )
  .pipe(
    z.coerce
      .number<string | number>({ error: "El precio supera el rango permitido." })
      .int("Escribe un precio entero dentro del rango seguro.")
      .positive("Escribe un precio mayor que cero."),
  );

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Escribe un nombre de al menos 2 caracteres."),
  description: z.string().trim().default(""),
  category: z.string().trim().min(1, "Escribe la categoría del servicio."),
  price: priceSchema,
  duration: z.string().trim().min(1, "Escribe la duración del servicio."),
  image: z.string().trim().pipe(z.url("Escribe una URL de imagen válida.").or(z.literal(""))).default(""),
});

export type ServiceFormInput = z.input<typeof serviceSchema>;
export type ServiceFormData = z.infer<typeof serviceSchema>;

export const emptyServiceForm: ServiceFormInput = {
  name: "",
  description: "",
  category: "",
  price: "",
  duration: "",
  image: "",
};

export function getServiceFormValues(service: Service): ServiceFormInput {
  return {
    name: service.name,
    description: service.description,
    category: service.category,
    price: String(service.price),
    duration: service.duration,
    image: service.image,
  };
}
