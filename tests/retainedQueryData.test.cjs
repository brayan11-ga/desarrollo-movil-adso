const assert = require("node:assert/strict");
const { test } = require("node:test");
const loadModule = require("./helpers/loadModule.cjs");

const service = {
  id: "remote-1",
  name: "Limpieza de prueba",
  description: "Servicio de prueba",
  category: "Hogar",
  price: 80000,
  duration: "3 horas",
  image: "",
};
const native = {
  StyleSheet: { create: (styles) => styles },
  Keyboard: { dismiss() {} },
  Platform: { OS: "android" },
  FlatList: "FlatList",
  Image: "Image",
  KeyboardAvoidingView: "KeyboardAvoidingView",
  Pressable: "Pressable",
  ScrollView: "ScrollView",
  Text: "Text",
  TextInput: "TextInput",
  View: "View",
};
const baseMocks = {
  "react-native": native,
  "@expo/vector-icons": { Ionicons: "Ionicons" },
  "../components/ServiceQueryStatus": "ServiceQueryStatus",
  "../stores/favoritesStore": { useFavoritesStore: (select) => select({ favoriteIds: [] }) },
  "../services/api": { isConnectionError: (error) => error?.code === "ERR_NETWORK" },
  "../theme": loadModule("../src/theme/index.ts"),
};

function find(node, type) {
  if (Array.isArray(node)) return node.map((child) => find(child, type)).find(Boolean);
  if (!node?.props) return undefined;
  if (node.type === type) return node;
  return find(node.props.children, type) ?? find(node.props.ListHeaderComponent, type);
}

test("un error HTTP al refrescar conserva el catálogo visible y permite reintentar", () => {
  const HomeScreen = loadModule("../src/screens/HomeScreen.tsx", {
    ...baseMocks,
    react: {
      useState: (value) => [value, () => {}],
      useRef: () => ({ current: null }),
      useEffect() {},
      useMemo: (compute) => compute(),
      useCallback: (callback) => callback,
    },
    "@react-navigation/native": { useNavigation: () => ({}) },
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ top: 0 }) },
    "../components/ItemCard": "ItemCard",
    "../hooks/useItems": {
      useItems: () => ({
        data: { services: [service], source: "storage", updatedAt: 1 },
        isError: true,
        error: { response: { status: 503 } },
        refetch() {},
      }),
    },
    "../hooks/usePreferences": {
      usePreferences: () => ({ sortOrder: "default", compactMode: false, itemsPerPage: 5 }),
    },
    "../services/catalogView": loadModule("../src/services/catalogView.ts"),
    "../../assets/branding/logo.png": 1,
  }).default;

  const tree = HomeScreen();
  assert.deepEqual(find(tree, "FlatList").props.data, [service]);
  const notice = find(tree, "ServiceQueryStatus").props;
  assert.match(notice.message, /No se pudo cargar.*últimos servicios disponibles/);
  assert.equal(typeof notice.onRetry, "function");
});

test("el detalle conserva un servicio ya disponible cuando falla la conexión", () => {
  let data = service;
  const DetailScreen = loadModule("../src/screens/DetailScreen.tsx", {
    ...baseMocks,
    "../components/ServiceImage": "ServiceImage",
    "../data/mockData": { services: [] },
    "../hooks/useItemById": {
      useItemById: () => ({ data, isError: true, error: { code: "ERR_NETWORK" }, refetch() {} }),
    },
  }).default;
  const props = { route: { params: { id: service.id } }, navigation: {} };

  const visible = DetailScreen(props);
  assert.equal(find(visible, "ServiceImage").props.name, service.name);
  assert.match(find(visible, "ServiceQueryStatus").props.message, /No se pudo conectar/);

  data = undefined;
  const unavailable = DetailScreen(props);
  assert.equal(unavailable.type, "ServiceQueryStatus");
  assert.equal(find(unavailable, "ServiceImage"), undefined);
});
