const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const { test } = require("node:test");
const loadModule = require("./helpers/loadModule.cjs");

const nativeRequire = createRequire(require.resolve("@react-navigation/native/package.json"));
const coreRequire = createRequire(nativeRequire.resolve("@react-navigation/core/package.json"));
const { CommonActions, StackRouter } = coreRequire("@react-navigation/routers");

const theme = loadModule("../src/theme/index.ts");
const mockStack = { createNativeStackNavigator: () => ({ Navigator: "Stack", Screen: "Screen" }) };
const native = { StyleSheet: { create: (styles) => styles }, Text: "Text", View: "View" };
const icons = { Ionicons: "Ionicons" };

function mountRoot() {
  let state = { hydrationStatus: "idle", isAuthenticated: false, user: null, isLoggingOut: false };
  let restoreCalls = 0;
  state.restoreSession = () => {
    restoreCalls += 1;
    state.hydrationStatus = "loading";
  };
  const useAuthStore = (selector) => selector(state);
  useAuthStore.getState = () => state;
  let start;
  const { default: RootNavigator } = loadModule("../src/navigation/RootNavigator.tsx", {
    "@react-navigation/native-stack": mockStack,
    react: { useEffect: (effect) => { start = effect; } },
    "react-native": native,
    "react-native-safe-area-context": { SafeAreaView: "SafeAreaView" },
    "../theme": theme,
    "../stores/authStore": { useAuthStore },
    "../components/CleanProBrand": "Brand",
    "./AppNavigator": "PrivateTabs",
    "./AuthNavigator": "PublicStack",
  });

  return {
    route: () => RootNavigator().props.children.props,
    start: () => start(),
    update: (change) => { state = { ...state, ...change }; },
    restoreCalls: () => restoreCalls,
  };
}

function routes(...routeNames) {
  return { routeNames, routeParamList: {}, routeGetIdList: {}, routeKeyChanges: [] };
}

function findElement(element, matches) {
  if (!element?.props) return undefined;
  if (matches(element)) return element;
  for (const child of [element.props.children].flat()) {
    const found = findElement(child, matches);
    if (found) return found;
  }
}

test("restaura una sola vez aunque se repita el efecto y evita mostrar login durante la lectura", () => {
  const root = mountRoot();
  assert.equal(root.route().name, "SessionLoading");

  root.start();
  root.start();
  assert.equal(root.restoreCalls(), 1);
  assert.equal(root.route().name, "SessionLoading");

  root.update({ hydrationStatus: "ready", isAuthenticated: true, user: { id: 1 } });
  assert.equal(root.route().name, "App");
  assert.equal(root.route().navigationKey, "account-1");
});

test("habilita el acceso público sin sesión y tras un error recuperable", () => {
  const root = mountRoot();
  for (const hydrationStatus of ["ready", "error"]) {
    root.update({ hydrationStatus });
    assert.equal(root.route().name, "Auth");
    root.start();
  }
  assert.equal(root.restoreCalls(), 0);

  const { default: AuthNavigator } = loadModule("../src/navigation/AuthNavigator.tsx", {
    "@react-navigation/native-stack": mockStack, "../theme": theme, "../screens/LoginScreen": "LoginScreen",
  });
  assert.equal(AuthNavigator().props.children.props.name, "Login");
});

test("retira el historial privado desde el inicio del logout y Atrás no lo recupera", () => {
  const root = mountRoot();
  const router = StackRouter({});
  root.update({ hydrationStatus: "ready", isAuthenticated: true, user: { id: 1 } });
  const privateState = router.getInitialState(routes(root.route().name));
  privateState.routes[0].state = { routes: [{ name: "EditService", key: "old-edit" }] };

  root.update({ hydrationStatus: "loading", isAuthenticated: false, user: null, isLoggingOut: true });
  const publicRoutes = routes(root.route().name);
  const publicState = router.getStateForRouteNamesChange(privateState, publicRoutes);
  assert.deepEqual(publicState.routes.map(({ name }) => name), ["Auth"]);
  assert.equal(publicState.routes[0].state, undefined);
  assert.equal(router.getStateForAction(publicState, CommonActions.goBack(), publicRoutes), null);

  root.update({ hydrationStatus: "error", isLoggingOut: false });
  assert.equal(root.route().name, "Auth");
});

test("cambia la clave del árbol privado al cambiar de cuenta", () => {
  const root = mountRoot();
  root.update({ hydrationStatus: "ready", isAuthenticated: true, user: { id: 1 } });
  const previous = root.route();
  root.update({ user: { id: 2 } });
  assert.equal(root.route().name, previous.name);
  assert.notEqual(root.route().navigationKey, previous.navigationKey);
});

test("conserva las rutas del catálogo y monta Perfil aunque falle la carga de favoritos", () => {
  const { default: AppNavigator } = loadModule("../src/navigation/AppNavigator.tsx", {
    "@react-navigation/bottom-tabs": { createBottomTabNavigator: () => ({ Navigator: "Tabs", Screen: "Tab" }) },
    "@react-navigation/native-stack": mockStack,
    "@expo/vector-icons": icons,
    "react-native": native,
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ bottom: 0 }) },
    "../screens/HomeScreen": "HomeScreen",
    "../screens/CreateScreen": "CreateScreen",
    "../screens/DetailScreen": "DetailScreen",
    "../screens/EditScreen": "EditScreen",
    "../screens/FavoritesScreen": "FavoritesScreen",
    "../screens/SettingsScreen": "SettingsScreen",
    "../screens/ProfileScreen": "ProfileScreen",
    "../stores/favoritesStore": { useFavoritesStore: (select) => select({ favoriteIds: ["item"], hydrationStatus: "error" }) },
    "../data/mockData": { services: [] },
    "../hooks/useItems": { useItems: () => ({}) },
    "../utils/resolveFavoriteServices": { resolveFavoriteServices: () => [{ id: "item" }] },
    "../theme": theme,
  });
  const tabs = AppNavigator().props.children;
  assert.deepEqual(tabs.map(({ props }) => props.name), ["Home", "Favorites", "Settings", "Profile"]);
  assert.equal(tabs[1].props.options.tabBarBadge, undefined);
  const home = tabs[0].props.component();
  assert.deepEqual(home.props.children.map(({ props }) => props.name), ["HomeList", "HomeDetail", "CreateService", "EditService"]);
});

test("ofrece la acción de recuperación adecuada en el login si falla la sesión guardada", () => {
  const actions = [];
  const session = {
    hydrationStatus: "error",
    restoreSession: () => actions.push("restore"),
    logout: () => actions.push("logout"),
  };
  const { default: LoginScreen } = loadModule("../src/screens/LoginScreen.tsx", {
    "@expo/vector-icons": icons,
    "@hookform/resolvers/zod": { zodResolver: () => {} },
    react: { useState: (initial) => [initial, () => {}], useRef: (current) => ({ current }) },
    "react-hook-form": { useForm: () => ({ formState: {} }) },
    "react-native": {
      ...native, Pressable: "Pressable", Keyboard: { dismiss: () => {} },
      KeyboardAvoidingView: "KeyboardAvoidingView", ScrollView: "ScrollView",
    },
    "react-native-safe-area-context": { SafeAreaView: "SafeAreaView" },
    "../components/CleanProBrand": "Brand",
    "../components/FormField": "Field",
    "../hooks/useFormKeyboard": { useFormKeyboard: () => ({ isAndroid: true, isIOS: false }) },
    "../schemas/authSchema": {},
    "../stores/authStore": { useAuthStore: (select) => select(session) },
    "../theme": theme,
  });

  session.error = { code: "connection", message: "Error de conexión" };
  let screen = LoginScreen();
  const avoider = findElement(screen, ({ type }) => type === "KeyboardAvoidingView");
  assert.equal(avoider.props.behavior, "padding");
  assert.equal(avoider.props.children.props.automaticallyAdjustKeyboardInsets, false);
  assert.equal(avoider.props.children.props.keyboardShouldPersistTaps, "handled");
  assert.equal(findElement(screen, ({ props }) => props.name === "password").props.secureTextEntry, true);
  findElement(screen, ({ type, props }) =>
    type === "Pressable" && props.children?.props?.children === "Reintentar restauración").props.onPress();

  session.error = { code: "storage-delete", message: "Error al borrar" };
  screen = LoginScreen();
  assert.equal(findElement(screen, ({ props }) => props.name === "password").props.editable, false);
  findElement(screen, ({ type, props }) =>
    type === "Pressable" && props.children?.props?.children === "Reintentar cierre de sesión").props.onPress();
  assert.deepEqual(actions, ["restore", "logout"]);
});
