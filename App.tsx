
import { NavigationContainer } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";

import ServiceQueryStatus from "./src/components/ServiceQueryStatus";
import RootNavigator from "./src/navigation/RootNavigator";
import { useFavoritesStore } from "./src/stores/favoritesStore";
import { COLORS, SPACING, TYPOGRAPHY } from "./src/theme";

const logo = require("./assets/branding/logo.png");

// Una sola caché para todas las pantallas mientras la app está abierta.
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppNavigation />
    </QueryClientProvider>
  );
}

function AppNavigation() {
  const hydrationStatus = useFavoritesStore((state) => state.hydrationStatus);

  // Esperamos la lectura para no mostrar corazones, listas o badges incorrectos.
  if (hydrationStatus !== "ready") {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <Image source={logo} style={styles.logo} accessible={false} />
        <View style={styles.brand}>
          <Text accessibilityRole="header" style={styles.brandName}>CleanPro</Text>
          <Text style={styles.loadingText}>Tu espacio, impecable.</Text>
        </View>
        {hydrationStatus === "error" ? (
          <ServiceQueryStatus
            message="No pudimos recuperar tus favoritos. Vuelve a intentarlo."
            onRetry={() => void useFavoritesStore.persist.rehydrate()}
          />
        ) : (
          <View style={styles.loadingStatus}>
            <ActivityIndicator color={COLORS.primary} size="large" aria-hidden />
            <Text accessibilityLiveRegion="polite" style={styles.loadingText}>
              Cargando favoritos…
            </Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.section,
    gap: SPACING.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
  },
  brand: {
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xl,
  },
  brandName: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.screenTitle,
    lineHeight: TYPOGRAPHY.lineHeight.screenTitle,
    fontWeight: TYPOGRAPHY.weight.heavy,
    textAlign: "center",
  },
  loadingStatus: {
    alignItems: "center",
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
});
