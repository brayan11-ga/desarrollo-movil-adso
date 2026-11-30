const assert = require("node:assert/strict");
const { test } = require("node:test");
const realAxios = require("axios");
const { AxiosError, isAxiosError } = realAxios;
const loadModule = require("./helpers/loadModule.cjs");

const schemas = loadModule("../src/schemas/authSchema.ts");
const authTypes = loadModule("../src/types/auth.ts");
const timeouts = loadModule("../src/utils/withTimeout.ts");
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
  const instances = [];

  async function send(client, config) {
    const authorization = config.headers.get("Authorization");
    const request = {
      client,
      path: config.url,
      body: typeof config.data === "string" ? JSON.parse(config.data) : config.data,
      headers: authorization ? { Authorization: authorization } : undefined,
      signal: config.signal,
      intercepted: config.tokenVersion !== undefined,
      retried: config.retried === true,
    };
    requests.push(request);
    assert.ok(handlers[request.path], `Petición inesperada: ${request.path}`);
    try {
      const data = await handlers[request.path](request);
      return { data, status: 200, statusText: "OK", headers: {}, config };
    } catch (error) {
      if (isAxiosError(error)) error.config = config;
      throw error;
    }
  }

  const axios = {
    isAxiosError,
    create(config) {
      const client = { ...config };
      clients.push(client);
      const instance = realAxios.create({ ...config, adapter: (request) => send(client, request) });
      instances.push(instance);
      return instance;
    },
  };
  const shared = { "../schemas/authSchema": schemas, "../types/auth": authTypes, "../utils/withTimeout": timeouts };
  const authApi = loadModule("../src/services/authApi.ts", { ...shared, axios });
  const authService = loadModule("../src/services/authService.ts", { ...shared, "./authApi": authApi });
  const tokenService = loadModule("../src/services/tokenService.ts", { ...shared, "expo-secure-store": secureStore });
  const { useAuthStore } = loadModule("../src/stores/authStore.ts", {
    ...shared,
    "../services/authApi": authApi,
    "../services/authService": authService,
    "../services/tokenService": tokenService,
  });
  return { state: useAuthStore.getState, tokenService, secureStore, requests, clients, instances, axios };
}

function httpError(status, data = { message: "detalle-sensible" }) {
  return new AxiosError("error-sensible", undefined, undefined, undefined, { status, data });
}

function assertSignedOut(state) {
  assert.equal(state.isAuthenticated, false);
  assert.equal(state.user, null);
  assert.equal(state.accessToken, null);
}

test("envía el Bearer solo por el cliente de perfil de DummyJSON", async () => {
  const { state, requests, clients, instances, axios } = setup({
    "/auth/login": () => loginResponse,
    "/auth/me": () => profile,
    "/services": () => { throw httpError(401); },
  });
  const { apiClient } = loadModule("../src/services/api.ts", { axios });
  assert.equal(await state().login(credentials), true);
  await state().loadProfile();
  await assert.rejects(apiClient.get("/services"), (error) => error.response?.status === 401);
  assert.equal(requests[1].intercepted, true);
  assert.equal(requests[1].client.baseURL, "https://dummyjson.com");
  assert.equal(requests[1].headers.Authorization, `Bearer ${original.accessToken}`);
  assert.equal(requests[2].client, clients[2]);
  assert.equal(requests[2].headers, undefined);
  assert.equal(requests[0].headers, undefined);
  assert.equal(requests.length, 3);

  await assert.rejects(instances[1].get("https://example.com/auth/me", {
    signal: requests[1].signal,
  }), { code: "unauthorized-request" });
  await assert.rejects(instances[1].get("/auth/me", {
    baseURL: "https://example.com",
    signal: requests[1].signal,
  }), { code: "unauthorized-request" });
  assert.equal(requests.length, 3);
});

test("renueva automáticamente ante 401 y guarda el par antes de reintentar", async () => {
  let storedAtRetry;
  const updatedProfile = { ...profile, firstName: "Emilia" };
  const { state, tokenService, requests } = setup({
    "/auth/login": () => loginResponse,
    "/auth/refresh": () => renewed,
    "/auth/me": async ({ headers, intercepted, retried }) => {
      if (headers.Authorization === `Bearer ${original.accessToken}`) throw httpError(401);
      if (intercepted && retried) storedAtRetry = await tokenService.readTokens();
      return updatedProfile;
    },
  });
  assert.equal(await state().login(credentials), true);
  await state().loadProfile();

  assert.deepEqual(requests.map(({ path }) => path), ["/auth/login", "/auth/me", "/auth/refresh", "/auth/me", "/auth/me"]);
  assert.deepEqual(requests[2].body, { refreshToken: original.refreshToken });
  assert.equal(requests[2].headers, undefined);
  assert.equal(requests[3].intercepted, false);
  assert.equal(requests[4].retried, true);
  assert.equal(requests[4].headers.Authorization, `Bearer ${renewed.accessToken}`);
  assert.deepEqual(storedAtRetry, renewed);
  assert.deepEqual(state().user, updatedProfile);
  assert.equal(state().error, null);
});

test("un segundo 401 de perfil termina el reintento sin iniciar otro refresh", async () => {
  const { state, tokenService, requests } = setup({
    "/auth/login": () => loginResponse,
    "/auth/refresh": () => renewed,
    "/auth/me": ({ intercepted }) => {
      if (intercepted) throw httpError(401);
      return profile;
    },
  });
  assert.equal(await state().login(credentials), true);
  await state().loadProfile();
  assert.equal(requests.filter(({ path }) => path === "/auth/refresh").length, 1);
  assert.deepEqual(requests.filter(({ intercepted }) => intercepted).map(({ retried }) => retried), [false, true]);
  assert.equal(state().error.code, "unauthorized-request");
  assert.deepEqual(await tokenService.readTokens(), renewed);
});

test("agrupa solicitudes simultáneas y aprovecha una renovación ya completada para un 401 tardío", { timeout: 3000 }, async () => {
  const refreshStarted = Promise.withResolvers();
  const refreshResponse = Promise.withResolvers();
  const requestsSent = Promise.withResolvers();
  const late401 = Promise.withResolvers();
  let firstRequests = 0;
  const { state, requests } = setup({
    "/auth/login": () => loginResponse,
    "/auth/refresh": () => {
      refreshStarted.resolve();
      return refreshResponse.promise;
    },
    "/auth/me": ({ intercepted, retried }) => {
      if (!intercepted || retried) return profile;
      firstRequests += 1;
      if (firstRequests === 3) {
        requestsSent.resolve();
        return late401.promise;
      }
      throw httpError(401);
    },
  });
  assert.equal(await state().login(credentials), true);
  const first = state().loadProfile();
  const second = state().loadProfile();
  const third = state().loadProfile();
  await Promise.all([refreshStarted.promise, requestsSent.promise]);
  const manual = state().refreshTokens();
  // DummyJSON puede emitir el mismo JWT si renueva en el mismo segundo.
  refreshResponse.resolve(original);
  await Promise.all([first, second, manual]);
  late401.reject(httpError(401));
  await third;

  assert.equal(requests.filter(({ path }) => path === "/auth/refresh").length, 1);
  assert.equal(requests.filter(({ retried }) => retried).length, 3);
  assert.equal(state().error, null);
});

test("un 401 al renovar elimina la sesión y no recurre al interceptor", async () => {
  const { state, requests, tokenService } = setup({
    "/auth/login": () => loginResponse,
    "/auth/me": () => { throw httpError(401); },
    "/auth/refresh": () => { throw httpError(401); },
  });
  assert.equal(await state().login(credentials), true);
  await state().loadProfile();
  assertSignedOut(state());
  assert.equal(state().error.code, "invalid-session");
  assert.equal(await tokenService.readTokens(), null);
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/login", "/auth/me", "/auth/refresh"]);
});

test("un 401 del login se trata como credenciales inválidas sin renovar", async () => {
  const { state, requests } = setup({ "/auth/login": () => { throw httpError(401); } });
  assert.equal(await state().login(credentials), false);
  assert.equal(state().error.code, "invalid-credentials");
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/login"]);
});

test("un 400 inespecífico al renovar conserva los tokens guardados", async () => {
  const { state, tokenService } = setup({
    "/auth/login": () => loginResponse,
    "/auth/me": () => { throw httpError(401); },
    "/auth/refresh": () => { throw httpError(400); },
  });
  assert.equal(await state().login(credentials), true);
  await state().loadProfile();
  assert.equal(state().error.code, "unavailable");
  assert.equal(state().isAuthenticated, true);
  assert.deepEqual(await tokenService.readTokens(), original);
});

test("conserva la sesión y permite reintentar tras un fallo de red al renovar", async () => {
  let online = false;
  const { state, requests, tokenService } = setup({
    "/auth/login": () => loginResponse,
    "/auth/me": ({ headers }) => {
      if (headers.Authorization === `Bearer ${original.accessToken}`) throw httpError(401);
      return profile;
    },
    "/auth/refresh": () => {
      if (!online) throw new AxiosError("detalle interno", "ERR_NETWORK");
      return renewed;
    },
  });
  assert.equal(await state().login(credentials), true);
  await state().loadProfile();
  assert.equal(state().error.code, "connection");
  assert.equal(state().isAuthenticated, true);
  assert.deepEqual(await tokenService.readTokens(), original);
  assert.equal(requests.some(({ retried }) => retried), false);

  online = true;
  await state().loadProfile();
  assert.equal(state().error, null);
  assert.deepEqual(await tokenService.readTokens(), renewed);
});

test("cerrar sesión durante la renovación evita escribir tokens o reintentar la consulta antigua", { timeout: 3000 }, async () => {
  const started = Promise.withResolvers();
  const response = Promise.withResolvers();
  const currentProfile = { ...profile, id: 8, username: "otra-cuenta" };
  const { state, requests, tokenService } = setup({
    "/auth/login": ({ body }) => body.username === credentials.username
      ? loginResponse
      : { ...currentProfile, ...original },
    "/auth/me": () => { throw httpError(401); },
    "/auth/refresh": () => {
      started.resolve();
      return response.promise;
    },
  });
  assert.equal(await state().login(credentials), true);
  const profileRequest = state().loadProfile();
  await started.promise;
  assert.equal(await state().logout(), true);
  assertSignedOut(state());
  assert.equal(await tokenService.readTokens(), null);
  assert.equal(await state().login({ ...credentials, username: currentProfile.username }), true);
  response.resolve(renewed);
  await profileRequest;

  assert.deepEqual(state().user, currentProfile);
  assert.deepEqual(await tokenService.readTokens(), original);
  assert.equal(requests[1].signal.aborted, true);
  assert.equal(requests[2].signal.aborted, true);
  assert.equal(requests.filter(({ path }) => path === "/auth/me").length, 1);
});

test("un perfil exitoso de la sesión anterior no reemplaza al de la nueva cuenta", { timeout: 3000 }, async () => {
  const started = Promise.withResolvers();
  const response = Promise.withResolvers();
  const currentProfile = { ...profile, id: 8, username: "otra-cuenta" };
  const { state } = setup({
    "/auth/login": ({ body }) => body.username === credentials.username
      ? loginResponse
      : { ...currentProfile, ...original },
    "/auth/me": () => {
      started.resolve();
      return response.promise;
    },
  });
  assert.equal(await state().login(credentials), true);
  const profileRequest = state().loadProfile();
  await started.promise;
  assert.equal(await state().logout(), true);
  assert.equal(await state().login({ ...credentials, username: currentProfile.username }), true);
  response.resolve(profile);
  await profileRequest;
  assert.deepEqual(state().user, currentProfile);
  assert.equal(state().error, null);
});

test("termina una restauración sin respuesta y descarta el perfil tardío tras el reintento", { timeout: 3000 }, async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const lateProfile = Promise.withResolvers();
  const started = Promise.withResolvers();
  const currentProfile = { ...profile, id: 2, username: "otra-cuenta", email: "otra@example.com" };
  let attempts = 0;
  const { state, tokenService, requests } = setup({ "/auth/me": () => {
    attempts += 1;
    if (attempts === 1) {
      started.resolve();
      return lateProfile.promise;
    }
    return currentProfile;
  } });
  await tokenService.saveTokens(original);

  const restore = state().restoreSession();
  await started.promise;
  t.mock.timers.tick(35_000);
  assert.equal(await restore, false);
  assert.equal(requests[0].signal.aborted, true);
  assert.equal(state().hydrationStatus, "error");
  assert.equal(state().isLoading, false);
  assert.equal(state().error.code, "restore-timeout");
  assertSignedOut(state());
  assert.deepEqual(await tokenService.readTokens(), original);

  assert.equal(await state().restoreSession(), true);
  lateProfile.resolve(profile);
  await new Promise(setImmediate);
  assert.deepEqual(state().user, currentProfile);
});

test("el arranque sin red mantiene el acceso protegido y conserva tokens para reintentar", async () => {
  let online = false;
  const { state, tokenService, requests } = setup({
    "/auth/me": () => {
      if (!online) throw new AxiosError("offline", "ERR_NETWORK");
      return profile;
    },
  });
  await tokenService.saveTokens(original);
  assert.equal(await state().restoreSession(), false);
  assertSignedOut(state());
  assert.equal(state().hydrationStatus, "error");
  assert.equal(state().error.code, "connection");
  assert.deepEqual(requests.map(({ path }) => path), ["/auth/me"]);
  assert.deepEqual(await tokenService.readTokens(), original);

  online = true;
  assert.equal(await state().restoreSession(), true);
  assert.equal(state().isAuthenticated, true);
  assert.deepEqual(state().user, profile);
});

test("libera la lectura de SecureStore para reintentar tras superar su plazo", { timeout: 3000 }, async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { state, tokenService, secureStore, requests } = setup({ "/auth/me": () => profile });
  await tokenService.saveTokens(original);
  const reading = Promise.withResolvers();
  const read = t.mock.method(secureStore, "getItemAsync", () => {
    reading.resolve();
    return new Promise(() => {});
  });

  const restore = state().restoreSession();
  await reading.promise;
  t.mock.timers.tick(8_000);
  assert.equal(await restore, false);
  assert.equal(state().error.code, "storage-read");
  assert.equal(state().hydrationStatus, "error");
  assert.deepEqual(requests, []);

  read.mock.restore();
  assert.equal(await state().restoreSession(), true);
  assert.deepEqual(state().user, profile);
});

test("tras un borrado lento, ofrece un error de limpieza y mantiene el orden al reintentar", { timeout: 3000 }, async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { state, tokenService, secureStore } = setup({ "/auth/login": () => loginResponse });
  assert.equal(await state().login(credentials), true);
  const pending = Promise.withResolvers();
  const remove = secureStore.deleteItemAsync;
  const deletion = t.mock.method(secureStore, "deleteItemAsync", async (key) => {
    await pending.promise;
    await remove(key);
  });

  const ending = state().logout();
  assertSignedOut(state());
  assert.equal(state().isLoggingOut, true);
  t.mock.timers.tick(8_000);
  assert.equal(await ending, false);
  assert.equal(state().isLoggingOut, false);
  assert.equal(state().error.code, "storage-delete");

  deletion.mock.restore();
  const retry = state().logout();
  pending.resolve();
  assert.equal(await retry, true);
  assert.equal(await tokenService.readTokens(), null);
});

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
  assert.notEqual(clients[0], clients[2]);
  assert.equal(clients[2].headers.Authorization, undefined);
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
