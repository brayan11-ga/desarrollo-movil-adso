import { Ionicons } from "@expo/vector-icons";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import ServiceQueryStatus from "../components/ServiceQueryStatus";
import type { RootTabParamList } from "../navigation/types";
import { useAuthStore } from "../stores/authStore";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

function ProfileAvatar({ uri }: { uri: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <View style={styles.avatarFrame}>
      {failed ? (
        <Ionicons name="person-outline" size={38} color={COLORS.primary} aria-hidden />
      ) : (
        <Image source={{ uri }} style={styles.avatar} onError={() => setFailed(true)} accessible={false} />
      )}
    </View>
  );
}

export default function ProfileScreen({ navigation }: BottomTabScreenProps<RootTabParamList, "Profile">) {
  const user = useAuthStore((state) => state.user);
  const loadProfile = useAuthStore((state) => state.loadProfile);
  const logout = useAuthStore((state) => state.logout);
  const error = useAuthStore((state) => state.error);
  const isLoggingOut = useAuthStore((state) => state.isLoggingOut);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  useFocusEffect(useCallback(() => { void loadProfile(); }, [loadProfile]));

  if (!user) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.column}>
        <View style={styles.identity}>
          <ProfileAvatar key={`${user.id}:${user.image}`} uri={user.image} />
          <Text accessibilityRole="header" style={styles.name}>{user.firstName} {user.lastName}</Text>
          <Text style={styles.username} accessibilityLabel={`Usuario ${user.username}`}>@{user.username}</Text>
          <View style={styles.status}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.success} aria-hidden />
            <Text style={styles.statusText}>Sesión activa</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Correo electrónico</Text>
          <Text style={styles.body} selectable>{user.email}</Text>
        </View>

        {error && <ServiceQueryStatus message={error.message} onRetry={() => void loadProfile()} />}

        <View style={styles.links}>
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate("Favorites")} style={styles.link}>
            <Ionicons name="heart-outline" size={22} color={COLORS.primary} aria-hidden />
            <Text style={styles.linkText}>Favoritos del dispositivo</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.muted} aria-hidden />
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate("Settings")} style={styles.link}>
            <Ionicons name="settings-outline" size={22} color={COLORS.primary} aria-hidden />
            <Text style={styles.linkText}>Configuración</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.muted} aria-hidden />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isLoggingOut }}
          disabled={isLoggingOut}
          onPress={() => setConfirmingLogout(true)}
          style={({ pressed }) => [styles.logout, (pressed || isLoggingOut) && styles.pressed]}
        >
          <Ionicons name="log-out-outline" size={22} color={COLORS.error} aria-hidden />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </Pressable>
      </View>

      <Modal visible={confirmingLogout} transparent animationType="fade" onRequestClose={() => setConfirmingLogout(false)}>
        <View style={styles.backdrop}>
          <View accessibilityViewIsModal style={styles.dialog}>
            <Text accessibilityRole="header" style={styles.dialogTitle}>¿Cerrar sesión?</Text>
            <Text style={styles.body}>Tendrás que iniciar sesión para volver a acceder a CleanPro.</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isLoggingOut }}
              disabled={isLoggingOut}
              onPress={() => {
                setConfirmingLogout(false);
                void logout();
              }}
              style={styles.confirm}
            >
              <Text style={styles.confirmText}>Cerrar sesión</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setConfirmingLogout(false)} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.xl, paddingBottom: SPACING.heroBottom },
  column: { width: "100%", maxWidth: 560, alignSelf: "center", gap: SPACING.lg },
  identity: {
    alignItems: "center", padding: SPACING.section, gap: SPACING.xs,
    backgroundColor: COLORS.primarySoft, borderRadius: 24,
  },
  avatarFrame: {
    width: 84, height: 84, borderRadius: 42, overflow: "hidden", marginBottom: SPACING.sm,
    alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surface,
  },
  avatar: { width: "100%", height: "100%" },
  name: {
    color: COLORS.text, fontSize: TYPOGRAPHY.size.screenTitle, lineHeight: TYPOGRAPHY.lineHeight.screenTitle,
    fontWeight: TYPOGRAPHY.weight.heavy, textAlign: "center",
  },
  username: {
    color: COLORS.textSecondary, fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body, textAlign: "center",
  },
  status: {
    flexDirection: "row", alignItems: "center", gap: SPACING.xs, marginTop: SPACING.sm,
    backgroundColor: COLORS.surface, paddingVertical: SPACING.xs, paddingHorizontal: SPACING.md, borderRadius: 20,
  },
  statusText: { color: COLORS.success, fontSize: TYPOGRAPHY.size.small, fontWeight: TYPOGRAPHY.weight.semibold },
  card: {
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 16, padding: SPACING.lg, gap: SPACING.xs,
  },
  label: { color: COLORS.textSecondary, fontSize: TYPOGRAPHY.size.small, fontWeight: TYPOGRAPHY.weight.semibold },
  body: { color: COLORS.text, fontSize: TYPOGRAPHY.size.body, lineHeight: TYPOGRAPHY.lineHeight.body },
  links: { gap: SPACING.sm },
  link: {
    minHeight: 52, flexDirection: "row", alignItems: "center", gap: SPACING.md, padding: SPACING.md,
    borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
  },
  linkText: { flex: 1, color: COLORS.text, fontSize: TYPOGRAPHY.size.body, fontWeight: TYPOGRAPHY.weight.semibold },
  logout: {
    minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: SPACING.sm, padding: SPACING.md, backgroundColor: COLORS.errorSoft, borderRadius: 14,
  },
  logoutText: { color: COLORS.error, fontSize: TYPOGRAPHY.size.body, fontWeight: TYPOGRAPHY.weight.bold },
  pressed: { opacity: 0.7 },
  backdrop: {
    flex: 1, justifyContent: "center", alignItems: "center", padding: SPACING.xl, backgroundColor: "#0C294273",
  },
  dialog: {
    width: "100%", maxWidth: 360, borderRadius: 20, padding: SPACING.xl, gap: SPACING.sm, backgroundColor: COLORS.surface,
  },
  dialogTitle: {
    color: COLORS.text, fontSize: TYPOGRAPHY.size.heading, lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.heavy,
  },
  confirm: { minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: COLORS.error },
  confirmText: { color: COLORS.onPrimary, fontSize: TYPOGRAPHY.size.body, fontWeight: TYPOGRAPHY.weight.bold },
  cancel: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  cancelText: { color: COLORS.primary, fontSize: TYPOGRAPHY.size.body, fontWeight: TYPOGRAPHY.weight.bold },
});
