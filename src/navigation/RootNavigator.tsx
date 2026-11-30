import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CleanProBrand from "../components/CleanProBrand";
import { useAuthStore } from "../stores/authStore";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";
import AppNavigator from "./AppNavigator";
import AuthNavigator from "./AuthNavigator";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

function SessionLoadingScreen() {
  return (
    <SafeAreaView style={styles.loading}>
      <CleanProBrand />
      <View style={styles.progress}>
        <ActivityIndicator color={COLORS.primary} size="large" aria-hidden />
        <Text accessibilityLiveRegion="polite" style={styles.message}>Verificando sesión…</Text>
      </View>
    </SafeAreaView>
  );
}

export default function RootNavigator() {
  const accountId = useAuthStore(({ isAuthenticated, user }) => isAuthenticated ? user?.id : undefined);
  const checkingSession = useAuthStore(({ hydrationStatus, isLoggingOut }) =>
    !isLoggingOut && (hydrationStatus === "idle" || hydrationStatus === "loading"),
  );

  useEffect(() => {
    const { hydrationStatus, restoreSession } = useAuthStore.getState();
    if (hydrationStatus === "idle") void restoreSession();
  }, []);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: "none", contentStyle: styles.scene }}>
      {checkingSession ? (
        <Stack.Screen name="SessionLoading" component={SessionLoadingScreen} />
      ) : accountId !== undefined ? (
        <Stack.Screen name="App" navigationKey={`account-${accountId}`} component={AppNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  scene: { backgroundColor: COLORS.background },
  loading: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
    gap: SPACING.section,
  },
  progress: { alignItems: "center", gap: SPACING.md },
  message: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
});
