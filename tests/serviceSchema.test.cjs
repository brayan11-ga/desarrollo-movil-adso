const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { compileFunction } = require("node:vm");
const { zodResolver } = require("@hookform/resolvers/zod");
const ts = require("typescript");

// Ejecuta el schema real, siguiendo la carga de TypeScript usada en las pruebas de favoritos.
const schemaPath = path.join(__dirname, "../src/schemas/serviceSchema.ts");
const compiledSchema = ts.transpileModule(readFileSync(schemaPath, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const schemaModule = { exports: {} };
compileFunction(compiledSchema.outputText, ["require", "module", "exports"], {
  filename: schemaPath,
})(require, schemaModule, schemaModule.exports);
const { serviceSchema } = schemaModule.exports;

const validService = {
  name: "Limpieza de oficina",
  description: "Limpieza general",
  category: "Comercial",
  price: "50000",
  duration: "2 horas",
  image: "",
};

test("convierte el precio a número y elimina espacios en los textos", () => {
  const result = serviceSchema.parse({ ...validService, name: "  Limpieza de oficina  " });
  assert.equal(result.price, 50000);
  assert.equal(result.name, "Limpieza de oficina");
});

test("rechaza nombre corto y campos obligatorios vacíos con mensajes en español", () => {
  for (const [field, value, message] of [
    ["name", "A", "Escribe un nombre de al menos 2 caracteres."],
    ["category", "   ", "Escribe la categoría del servicio."],
    ["duration", "", "Escribe la duración del servicio."],
  ]) {
    const result = serviceSchema.safeParse({ ...validService, [field]: value });
    assert.equal(result.success, false);
    assert.equal(result.error.issues[0].path[0], field);
    assert.equal(result.error.issues[0].message, message);
  }
});

test("rechaza precio vacío, cero, negativo o no numérico", () => {
  for (const price of ["", "0", "-500", "texto", "Infinity"]) {
    assert.equal(serviceSchema.safeParse({ ...validService, price }).success, false);
  }
});

test("rechaza decimales y formatos ambiguos de precio", () => {
  for (const price of ["12.5", "12.0", "12,50", "1.000", "abc500", "1e3", "0x10", "+500", "1 000"]) {
    const result = serviceSchema.safeParse({ ...validService, price });
    assert.equal(result.success, false, `Precio aceptado: ${price}`);
    assert.deepEqual(result.error.issues[0].path, ["price"]);
  }
});

test("rechaza precios superiores al máximo entero seguro", () => {
  const tooLarge = Number.MAX_SAFE_INTEGER + 1;
  for (const price of [tooLarge, String(tooLarge)]) {
    assert.equal(serviceSchema.safeParse({ ...validService, price }).success, false);
  }
});

test("acepta un precio con espacios exteriores y el máximo entero seguro", () => {
  const paddedPrice = serviceSchema.parse({ ...validService, price: " 50000 " });
  assert.equal(paddedPrice.price, 50000);

  const maxPrice = serviceSchema.parse({ ...validService, price: String(Number.MAX_SAFE_INTEGER) });
  assert.equal(maxPrice.price, Number.MAX_SAFE_INTEGER);
});

test("permite campos opcionales omitidos y valida la URL de imagen", () => {
  const { description, image, ...requiredFields } = validService;
  for (const input of [requiredFields, { ...requiredFields, description: "  ", image: "  " }]) {
    const result = serviceSchema.parse(input);
    assert.equal(result.description, "");
    assert.equal(result.image, "");
  }
  assert.equal(serviceSchema.safeParse(validService).success, true);
  assert.equal(serviceSchema.safeParse({ ...validService, image: "https://example.com/limpieza.jpg" }).success, true);
  assert.equal(serviceSchema.safeParse({ ...validService, image: "imagen incorrecta" }).success, false);
});

test("zodResolver entrega errores por campo y un precio numérico al validar", async () => {
  const resolveForm = zodResolver(serviceSchema);
  const options = { fields: {}, shouldUseNativeValidation: false };
  const invalidResult = await resolveForm({
    name: "", description: "", category: "", price: "", duration: "", image: "incorrecta",
  }, undefined, options);
  assert.deepEqual(Object.keys(invalidResult.errors).sort(), ["category", "duration", "image", "name", "price"]);
  assert.equal(invalidResult.errors.price.message, "Escribe el precio del servicio.");

  const validResult = await resolveForm(validService, undefined, options);
  assert.deepEqual(validResult.errors, {});
  assert.equal(validResult.values.price, 50000);
});
