const assert = require("node:assert/strict");
const { test } = require("node:test");
const { AxiosError, isAxiosError } = require("axios");
const loadModule = require("./helpers/loadModule.cjs");

const schemas = loadModule("../src/schemas/authSchema.ts");
const authTypes = loadModule("../src/types/auth.ts");
const accessKey = "cleanpro-auth-access-token";
const refreshKey = "cleanpro-auth-refresh-token";
const pinKey = "cleanpro-access-pin";
const credentials = { username: "emilys", password: "emilyspass" };
const profile = {
  id: 1,
  username: "emilys",
  firstName: "Emily",
  lastName: "Johnson",
  email: "emily@example.com",
  gender: "female",
  image: "https://dummyjson.com/icon/emilys/128",
};
const original = { accessToken: "header.original.access", refreshToken: "header.original.refresh" };
const renewed = { accessToken: "header.renewed.newaccess", refreshToken: "header.renewed.newrefresh" };
const loginResponse = { ...profile, ...original, password: "respuesta-sensible" };

function createSecureStore(items = new Map([[pinKey, "0123"]])) {
  const calls = [];
  return {
    calls,
    items,
    async getItemAsync(key) {
      calls.push(["get", key]);
      return items.get(key) ?? null;
    },
    async setItemAsync(key, value) {
      calls.push(["set", key]);
      items.set(key, value);
    },
    async deleteItemAsync(key) {
      calls.push(["delete", key]);
      items.delete(key);
    },
  };
}

function setup(handlers = {}, secureStore = createSecureStore()) {
  const requests = [];
  const clients = [];

  async function send(client, path, body, config) {
    const request = { client, path, body, ...config };
    requests.push(request);
    assert.ok(handlers[path], `Petición inesperada: ${path}`);
    return { data: await handlers[path](request) };
  }

  const axios = {
    isAxiosError,
    create(config) {
      clients.push(config);
      return {
        get: (path, options) => send(config, path, undefined, options),
        post: (path, body, options) => send(config, path, body, options),
      };
    },
  };
  const shared = { "../schemas/authSchema": schemas, "../types/auth": authTypes };
  const authApi = loadModule("../src/services/authApi.ts", { ...shared, axios });
  const authService = loadModule("../src/services/authService.ts", { ...shared, "./authApi": authApi });
  const tokenService = loadModule("../src/services/tokenService.ts", { ...shared, "expo-secure-store": secureStore });
  const { useAuthStore } = loadModule("../src/stores/authStore.ts", {
    ...shared,
    "../services/authService": authService,
    "../services/tokenService": tokenService,
  });
  return { state: useAuthStore.getState, tokenService, secureStore, requests, clients, axios };
}

function httpError(status, data = { message: "detalle-sensible" }) {
  return new AxiosError("error-sensible", undefined, undefined, undefined, { status, data });
}

function assertSignedOut(state) {
  assert.equal(state.isAuthenticated, false);
  assert.equal(state.user, null);
  assert.equal(state.accessToken, null);
}

test("valida ambos campos con mensajes en español y conserva la contraseña exacta", () => {
  const result = schemas.loginSchema.safeParse({ username: "  ", password: "" });
  assert.deepEqual(result.error.issues.map(({ path, message }) => [path[0], message]), [
    ["username", "Escribe tu nombre de usuario."],
    ["password", "Escribe tu contraseña."],
  ]);
  assert.equal(schemas.loginSchema.safeParse({ username: 42, password: null }).success, false);
  assert.deepEqual(schemas.loginSchema.parse({ username: " emilys ", password: " clave  " }), {
    username: "emilys", password: " clave  ",
  });
});

test("rechaza un formulario inválido antes de consultar la API", async () => {
  const { state, requests } = setup();
  assert.equal(await state().login({ username: "", password: "x" }), false);
  assert.equal(state().error.code, "invalid-input");
  assert.deepEqual(requests, []);
});

test("inicia sesión en DummyJSON, guarda los tokens y conserva solo los campos permitidos del perfil", async () => {
  const { state, tokenService, secureStore, requests, clients, axios } = setup({ "/auth/login": () => loginResponse });
  const { apiClient } = loadModule("../src/services/api.ts", { axios });
  assert.ok(apiClient);

  assert.equal(await state().login({ username: " emilys ", password: " emilyspass " }), true);
  assert.equal(requests[0].client, clients[0]);
  assert.equal(requests[0].client.baseURL, "https://dummyjson.com");
  assert.notEqual(clients[0], clients[1]);
  assert.equal(clients[1].headers.Authorization, undefined);
  assert.equal(requests[0].path, "/auth/login");
  assert.deepEqual(requests[0].body, { username: "emilys", password: " emilyspass " });
  assert.deepEqual(await tokenService.readTokens(), original);
  assert.deepEqual([...secureStore.items.keys()].sort(), [pinKey, accessKey, refreshKey].sort());
  assert.equal(secureStore.items.get(pinKey), "0123");
  assert.equal(state().accessToken, original.accessToken);
  assert.deepEqual(state().user, profile);
  assert.equal(state().hydrationStatus, "ready");
  assert.equal(state().isLoading, false);
  assert.equal(state().isAuthenticated, true);
  assert.doesNotMatch(JSON.stringify(state()), /emilyspass|respuesta-sensible|original\.refresh/);
});

test("distingue credenciales inválidas y permite limpiar el error", async () => {
  const { state, secureStore } = setup({ "/auth/login": () => { throw httpError(400); } });
  assert.equal(await state().login(credentials), false);
  assertSignedOut(state());
  assert.equal(state().error.code, "invalid-credentials");
  assert.doesNotMatch(JSON.stringify(state().error), /sensible|emilyspass/);
  assert.deepEqual(secureStore.calls, []);
  state().clearError();
  assert.equal(state().error, null);
});

test("distingue un fallo de conexión al iniciar sesión", async () => {
  const { state, secureStore } = setup({
    "/auth/login": () => { throw new AxiosError("respuesta-sensible", "ERR_NETWORK"); },
  });
  assert.equal(await state().login(credentials), false);
  assertSignedOut(state());
  assert.equal(state().error.code, "connection");
  assert.doesNotMatch(state().error.message, /sensible/);
  assert.deepEqual(secureStore.calls, []);
});

test("rechaza un login con un JWT mal formado antes de escribir tokens", async () => {
  const { state, secureStore } = setup({
    "/auth/login": () => ({ ...loginResponse, accessToken: "respuesta-sensible" }),
  });
  assert.equal(await state().login(credentials), false);
  assertSignedOut(state());
  assert.equal(state().error.code, "invalid-response");
  assert.deepEqual(secureStore.calls, []);
});

test("revierte una escritura parcial de login y permite reintentar", async (t) => {
  const { state, tokenService, secureStore } = setup({ "/auth/login": () => loginResponse });
  const save = secureStore.setItemAsync;
  const write = t.mock.method(secureStore, "setItemAsync", async (key, value) => {
    await save(key, value);
    if (key === refreshKey) throw new Error("fallo nativo con datos sensibles");
  });

  assert.equal(await state().login(credentials), false);
  assert.equal(state().error.code, "storage-write");
  assert.doesNotMatch(state().error.message, /sensible/);
  assertSignedOut(state());
  assert.equal(await tokenService.readTokens(), null);
  assert.deepEqual([...secureStore.items.keys()], [pinKey]);

  write.mock.restore();
  assert.equal(await state().login(credentials), true);
  assert.deepEqual(await tokenService.readTokens(), original);
});

test("verifica una sesión guardada mediante /auth/me antes de conceder acceso", async () => {
  const pending = Promise.withResolvers();
  const profileStarted = Promise.withResolvers();
  const secureStore = createSecureStore();
  await setup({}, secureStore).tokenService.saveTokens(original);
  secureStore.calls.length = 0;
  const { state, requests } = setup({ "/auth/me": () => {
    profileStarted.resolve();
    return pending.promise;
  } }, secureStore);

  assert.equal(state().hydrationStatus, "idle");
  const restoration = state().restoreSession();
  await profileStarted.promise;
  assertSignedOut(state());
  assert.equal(state().hydrationStatus, "loading");
  assert.equal(state().isLoading, true);
  assert.equal(requests[0].headers.Authorization, `Bearer ${original.accessToken}`);
  pending.resolve({ ...profile, password: "descartar", refreshToken: "descartar" });

  assert.equal(await restoration, true);
  assert.equal(state().hydrationStatus, "ready");
  assert.equal(state().isAuthenticated, true);
  assert.deepEqual(state().user, profile);
  assert.deepEqual(secureStore.calls, [["get", accessKey], ["get", refreshKey]]);
});

test("termina la hidratación sin consultar la API cuando no hay sesión guardada", async () => {
  const { state, requests } = setup();
  assert.equal(await state().restoreSession(), true);
  assert.equal(state().hydrationStatus, "ready");
  assert.equal(state().error, null);
  assertSignedOut(state());
  assert.deepEqual(requests, []);
});

test("descarta un par que quedó mezclado tras una escritura interrumpida", async () => {
  const secureStore = createSecureStore();
  await setup({}, secureStore).tokenService.saveTokens(original);
  secureStore.items.set(accessKey, renewed.accessToken);
  const { state, requests } = setup({}, secureStore);
  assert.equal(await state().restoreSession(), true);
  assertSignedOut(state());
  assert.deepEqual(requests, []);
  assert.deepEqual([...secureStore.items.keys()], [pinKey]);
});

test("renueva un access token expirado, verifica el perfil y guarda el nuevo par", async () => {
  const { state, tokenService, requests } = setup({
    "/auth/me": ({ headers }) => {
      if (headers.Authorization === `Bearer ${original.accessToken}`) throw httpError(401);
      return profile;
    },
    "/auth/refresh": () => renewed,
  });
  await tokenService.saveTokens(original);
  assert.equal(await state().restoreSession(), true);
  assert.equal(state().accessToken, renewed.accessToken);
  assert.deepEqual(await tokenService.readTokens(), renewed);
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/me", "/auth/refresh", "/auth/me"]);
  assert.deepEqual(requests[1].body, { refreshToken: original.refreshToken });
  assert.equal(requests[1].headers, undefined);
  assert.equal(requests[2].headers.Authorization, `Bearer ${renewed.accessToken}`);
});

test("elimina la sesión cuando el servidor rechaza el refresh token", async () => {
  const { state, tokenService, secureStore } = setup({
    "/auth/me": () => { throw httpError(401); },
    "/auth/refresh": () => { throw httpError(403); },
  });
  await tokenService.saveTokens(original);
  assert.equal(await state().restoreSession(), false);
  assertSignedOut(state());
  assert.equal(state().error.code, "invalid-session");
  assert.equal(state().hydrationStatus, "ready");
  assert.deepEqual([...secureStore.items.keys()], [pinKey]);
});

test("rechaza un perfil inválido sin borrar tokens ni solicitar su renovación", async () => {
  const { state, tokenService, requests } = setup({ "/auth/me": () => ({ ...profile, id: "1" }) });
  await tokenService.saveTokens(original);
  assert.equal(await state().restoreSession(), false);
  assert.equal(state().error.code, "invalid-response");
  assertSignedOut(state());
  assert.deepEqual(await tokenService.readTokens(), original);
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/me"]);
});

test("rechaza un refresh incompleto y conserva el par anterior", async () => {
  const { state, tokenService, requests } = setup({
    "/auth/me": () => { throw httpError(401); },
    "/auth/refresh": () => ({ ...profile, accessToken: renewed.accessToken }),
  });
  await tokenService.saveTokens(original);
  assert.equal(await state().restoreSession(), false);
  assert.equal(state().error.code, "invalid-response");
  assertSignedOut(state());
  assert.deepEqual(await tokenService.readTokens(), original);
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/me", "/auth/refresh"]);
});

test("conserva los tokens si falla la red después de renovar y verifica la sesión al reintentar", async () => {
  let connected = false;
  const { state, tokenService } = setup({
    "/auth/me": ({ headers }) => {
      if (headers.Authorization === `Bearer ${original.accessToken}`) throw httpError(401);
      if (!connected) throw new AxiosError("timeout", "ECONNABORTED");
      return profile;
    },
    "/auth/refresh": () => renewed,
  });
  await tokenService.saveTokens(original);
  assert.equal(await state().restoreSession(), false);
  assert.equal(state().hydrationStatus, "error");
  assert.equal(state().error.code, "connection");
  assertSignedOut(state());
  assert.deepEqual(await tokenService.readTokens(), original);

  connected = true;
  assert.equal(await state().restoreSession(), true);
  assert.deepEqual(await tokenService.readTokens(), renewed);
  assert.equal(state().error, null);
});

test("distingue un 500 temporal de la firma JWT rechazada por DummyJSON", async () => {
  let serverMessage = "detalle-sensible";
  const { state, tokenService, requests } = setup({
    "/auth/me": ({ headers }) => {
      if (headers.Authorization === `Bearer ${original.accessToken}`) throw httpError(500, { message: serverMessage });
      return profile;
    },
    "/auth/refresh": () => renewed,
  });
  await tokenService.saveTokens(original);
  assert.equal(await state().restoreSession(), false);
  assert.equal(state().error.code, "unavailable");
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/me"]);
  assert.deepEqual(await tokenService.readTokens(), original);

  serverMessage = "invalid signature";
  assert.equal(await state().restoreSession(), true);
  assert.deepEqual(await tokenService.readTokens(), renewed);
});

test("reintenta una lectura fallida de SecureStore sin modificar los tokens", async (t) => {
  const { state, tokenService, secureStore, requests } = setup({ "/auth/me": () => profile });
  await tokenService.saveTokens(original);
  const before = [...secureStore.items];
  const read = t.mock.method(secureStore, "getItemAsync", async () => { throw new Error("detalle-sensible"); });
  assert.equal(await state().restoreSession(), false);
  assertSignedOut(state());
  assert.equal(state().hydrationStatus, "error");
  assert.equal(state().error.code, "storage-read");
  assert.deepEqual(requests, []);
  assert.deepEqual([...secureStore.items], before);

  read.mock.restore();
  assert.equal(await state().restoreSession(), true);
  assert.equal(state().isAuthenticated, true);
});

test("renueva manualmente y conserva los tokens anteriores si falla su reemplazo", async (t) => {
  const { state, tokenService, secureStore, requests } = setup({
    "/auth/login": () => loginResponse,
    "/auth/refresh": () => renewed,
    "/auth/me": () => profile,
  });
  assert.equal(await state().refreshTokens(), false);
  assert.deepEqual(requests, []);
  assert.equal(await state().login(credentials), true);

  const save = secureStore.setItemAsync;
  const write = t.mock.method(secureStore, "setItemAsync", async (key, value) => {
    if (key === refreshKey) throw new Error("fallo temporal");
    await save(key, value);
  });
  assert.equal(await state().refreshTokens(), false);
  assert.equal(state().error.code, "storage-write");
  assert.equal(state().accessToken, original.accessToken);
  assert.equal(state().isAuthenticated, true);
  assert.deepEqual(await tokenService.readTokens(), original);

  write.mock.restore();
  assert.equal(await state().refreshTokens(), true);
  assert.equal(state().accessToken, renewed.accessToken);
  assert.deepEqual(await tokenService.readTokens(), renewed);
});

test("recupera el par anterior al reintentar una reversión de escritura fallida", async (t) => {
  const { state, tokenService, secureStore } = setup({
    "/auth/refresh": () => renewed,
    "/auth/me": ({ headers }) => {
      if (headers.Authorization === `Bearer ${original.accessToken}`) throw httpError(401);
      return profile;
    },
  });
  await tokenService.saveTokens(original);
  const save = secureStore.setItemAsync;
  const write = t.mock.method(secureStore, "setItemAsync", async (key, value) => {
    if (key === refreshKey || value === original.accessToken) throw new Error("fallo temporal");
    await save(key, value);
  });

  assert.equal(await state().restoreSession(), false);
  assert.equal(state().error.code, "storage-write");
  assertSignedOut(state());
  await assert.rejects(tokenService.readTokens(), { code: "storage-write" });

  write.mock.restore();
  assert.deepEqual(await tokenService.readTokens(), original);
  assert.equal(await state().restoreSession(), true);
  assert.deepEqual(await tokenService.readTokens(), renewed);
});

test("cierra sesión, borra ambos tokens y deja el PIN intacto", async () => {
  const { state, tokenService, secureStore } = setup({ "/auth/login": () => loginResponse });
  assert.equal(await state().login(credentials), true);
  assert.equal(await state().logout(), true);
  assertSignedOut(state());
  assert.equal(state().hydrationStatus, "ready");
  assert.equal(state().error, null);
  assert.equal(await tokenService.readTokens(), null);
  assert.deepEqual([...secureStore.items], [[pinKey, "0123"]]);
});

test("intenta borrar ambas claves aunque una falle y permite repetir el logout", async (t) => {
  const { state, secureStore, tokenService } = setup({ "/auth/login": () => loginResponse });
  assert.equal(await state().login(credentials), true);
  const remove = secureStore.deleteItemAsync;
  const deletion = t.mock.method(secureStore, "deleteItemAsync", async (key) => {
    if (key === accessKey) throw new Error("detalle-sensible");
    await remove(key);
  });
  assert.equal(await state().logout(), false);
  assert.deepEqual(deletion.mock.calls.map(({ arguments: [key] }) => key), [accessKey, refreshKey]);
  assertSignedOut(state());
  assert.equal(state().error.code, "storage-delete");
  assert.equal(state().hydrationStatus, "error");

  deletion.mock.restore();
  assert.equal(await state().logout(), true);
  assert.equal(await tokenService.readTokens(), null);
});

test("una restauración reintenta el borrado pendiente sin autenticar los tokens residuales", async (t) => {
  const { state, secureStore, requests } = setup({ "/auth/login": () => loginResponse, "/auth/me": () => profile });
  assert.equal(await state().login(credentials), true);
  const removal = t.mock.method(secureStore, "deleteItemAsync", async () => { throw new Error("fallo temporal"); });
  assert.equal(await state().logout(), false);
  assert.equal(await state().restoreSession(), false);
  assert.equal(state().error.code, "storage-delete");
  assertSignedOut(state());
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/login"]);

  removal.mock.restore();
  assert.equal(await state().restoreSession(), true);
  assertSignedOut(state());
  assert.deepEqual([...secureStore.items.keys()], [pinKey]);
});

test("invalida el par tras fallar ambos borrados incluso si se reinicia el store", async (t) => {
  const { state, secureStore } = setup({ "/auth/login": () => loginResponse });
  assert.equal(await state().login(credentials), true);
  const removal = t.mock.method(secureStore, "deleteItemAsync", async () => { throw new Error("fallo temporal"); });
  assert.equal(await state().logout(), false);
  assert.equal(state().error.code, "storage-delete");
  assertSignedOut(state());

  removal.mock.restore();
  const restarted = setup({ "/auth/me": () => profile }, secureStore);
  assert.equal(await restarted.state().restoreSession(), true);
  assertSignedOut(restarted.state());
  assert.deepEqual(restarted.requests, []);
  assert.deepEqual([...secureStore.items.keys()], [pinKey]);
});

test("bloquea operaciones incompatibles y descarta un login tardío después de otro login", { timeout: 3000 }, async () => {
  const pending = Promise.withResolvers();
  const { state, tokenService, requests } = setup({
    "/auth/login": ({ body }) => body.username === "emilys" ? pending.promise : { ...profile, ...renewed },
  });
  const firstLogin = state().login(credentials);
  assert.equal(await state().login(credentials), false);
  assert.equal(await state().restoreSession(), false);
  assert.equal(await state().refreshTokens(), false);
  assert.equal(requests.length, 1);

  assert.equal(await state().logout(), true);
  assert.equal(requests[0].signal.aborted, true);
  assert.equal(await state().login({ ...credentials, username: "otro-usuario" }), true);
  pending.resolve(loginResponse);
  assert.equal(await firstLogin, false);
  assert.equal(state().accessToken, renewed.accessToken);
  assert.equal(state().error, null);
  assert.deepEqual(await tokenService.readTokens(), renewed);
});

test("ignora un perfil tardío tras cerrar sesión durante la restauración", { timeout: 3000 }, async () => {
  const pending = Promise.withResolvers();
  const started = Promise.withResolvers();
  const { state, tokenService } = setup({ "/auth/me": () => {
    started.resolve();
    return pending.promise;
  } });
  await tokenService.saveTokens(original);
  const restoration = state().restoreSession();
  await started.promise;
  assert.equal(await state().logout(), true);

  pending.resolve(profile);
  assert.equal(await restoration, false);
  assertSignedOut(state());
  assert.equal(state().isLoading, false);
  assert.equal(await tokenService.readTokens(), null);
});

test("ignora un refresh tardío sin consultar otro perfil después del logout", { timeout: 3000 }, async () => {
  const pending = Promise.withResolvers();
  const started = Promise.withResolvers();
  const { state, tokenService, requests } = setup({
    "/auth/login": () => loginResponse,
    "/auth/refresh": () => {
      started.resolve();
      return pending.promise;
    },
  });
  assert.equal(await state().login(credentials), true);
  const refresh = state().refreshTokens();
  await started.promise;
  assert.equal(await state().logout(), true);

  pending.resolve(renewed);
  assert.equal(await refresh, false);
  assertSignedOut(state());
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/login", "/auth/refresh"]);
  assert.equal(await tokenService.readTokens(), null);
});

test("espera la escritura en curso antes del borrado y nunca activa esa sesión", { timeout: 3000 }, async (t) => {
  const writing = Promise.withResolvers();
  const allowWrite = Promise.withResolvers();
  const { state, tokenService, secureStore } = setup({ "/auth/login": () => loginResponse });
  const save = secureStore.setItemAsync;
  t.mock.method(secureStore, "setItemAsync", async (key, value) => {
    writing.resolve();
    await allowWrite.promise;
    await save(key, value);
  });

  const login = state().login(credentials);
  await writing.promise;
  const logout = state().logout();
  assertSignedOut(state());
  assert.equal(await state().login(credentials), false);
  assert.equal(await state().logout(), false);
  assert.equal(state().isLoading, true);
  allowWrite.resolve();

  assert.equal(await login, false);
  assert.equal(await logout, true);
  assertSignedOut(state());
  assert.equal(state().isLoading, false);
  assert.equal(await tokenService.readTokens(), null);
});
