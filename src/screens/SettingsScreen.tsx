import { Ionicons } from "@expo/vector-icons";
import { useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ITEMS_PER_PAGE_OPTIONS,
  SORT_ORDERS,
  usePreferences,
  type SortOrder,
} from "../hooks/usePreferences";
import { useSecurePin } from "../hooks/useSecurePin";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

const logo = require("../../assets/branding/logo.png");

const sortLabels: Record<SortOrder, string> = {
  default: "Orden original",
  name: "Nombre de A a Z",
  "price-asc": "Precio de menor a mayor",
  "price-desc": "Precio de mayor a menor",
};

interface PreferenceOptionProps {
  label: string;
  selected: boolean;
  variant?: "radio" | "chip";
  onPress: () => void;
}

function PreferenceOption({
  label,
  selected,
  variant = "radio",
  onPress,
}: PreferenceOptionProps) {
  if (variant === "chip") {
    return (
      <Pressable
        accessibilityRole="radio"
        aria-checked={selected}
        onPress={onPress}
        style={({ pressed }) => [
          styles.chipOption,
          selected ? styles.chipOptionSelected : styles.chipOptionUnselected,
          pressed && styles.pressedOption,
        ]}
      >
        <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        selected && styles.selectedOption,
        pressed && styles.pressedOption,
      ]}
    >
      <View style={[styles.radio, selected && styles.selectedRadio]}>
        {selected && <View style={styles.radioDot} />}
      </View>
      <Text style={[styles.optionLabel, selected && styles.selectedOptionLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const pinProgress = {
  checking: "Consultando el PIN…",
  saving: "Guardando el PIN…",
  deleting: "Eliminando el PIN…",
};

function SecurePinSection({ onInputFocus }: { onInputFocus: () => void }) {
  const [pin, setPin] = useState("");
  const confirmingDeletion = useRef(false);
  const { hasPin, operation, feedback, checkStatus, savePin, removePin } = useSecurePin();
  const isBusy = operation !== null;
  const isDeleteDisabled = isBusy || hasPin !== true;
  const status = hasPin === null
    ? "Estado del PIN sin confirmar"
    : hasPin ? "PIN configurado" : "PIN sin configurar";
  const statusIcon = hasPin === true
    ? "shield-checkmark"
    : hasPin === false ? "lock-open-outline" : "help-circle-outline";

  async function handleSave(value: string) {
    const saved = await savePin(value);
    if (saved) {
      setPin("");
      Keyboard.dismiss();
    }
  }

  function confirmDeletion() {
    if (confirmingDeletion.current) return;
    confirmingDeletion.current = true;
    Keyboard.dismiss();

    function closeConfirmation() {
      confirmingDeletion.current = false;
    }

    Alert.alert("Eliminar PIN", "¿Quieres eliminar el PIN operativo guardado?", [
      { text: "Cancelar", style: "cancel", onPress: closeConfirmation },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          closeConfirmation();
          void removePin();
        },
      },
    ], { cancelable: true, onDismiss: closeConfirmation });
  }

  return (
    <>
      <Text style={styles.sectionDescription}>
        Usa un PIN operativo ficticio para practicar el almacenamiento seguro en este dispositivo.
      </Text>

      <View
        style={[
          styles.pinStatusBadge,
          hasPin === true && styles.pinStatusConfigured,
        ]}
      >
        <Ionicons
          name={statusIcon}
          size={16}
          color={hasPin === true ? COLORS.primary : COLORS.textSecondary}
          aria-hidden
        />
        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.pinStatusText,
            hasPin === true && styles.pinStatusTextConfigured,
          ]}
        >
          {status}
        </Text>
      </View>

      <View style={styles.pinField}>
        <Text style={styles.pinFieldLabel}>PIN de 4 dígitos</Text>
        <TextInput
          accessibilityLabel="PIN operativo de 4 dígitos"
          autoComplete="off"
          autoCorrect={false}
          editable={!isBusy}
          importantForAutofill="no"
          keyboardType="number-pad"
          onChangeText={setPin}
          onFocus={onInputFocus}
          onSubmitEditing={({ nativeEvent }) => void handleSave(nativeEvent.text)}
          placeholder="Ingresa 4 dígitos"
          placeholderTextColor={COLORS.placeholder}
          returnKeyType="done"
          secureTextEntry
          spellCheck={false}
          style={[styles.pinInput, isBusy && styles.pinInputDisabled]}
          textContentType="none"
          value={pin}
        />
      </View>

      {feedback && (
        <View
          style={[
            styles.feedbackBanner,
            feedback.kind === "error" ? styles.feedbackErrorBanner : styles.feedbackSuccessBanner,
          ]}
        >
          <Ionicons
            name={feedback.kind === "error" ? "alert-circle" : "checkmark-circle"}
            size={18}
            color={feedback.kind === "error" ? COLORS.error : COLORS.success}
            aria-hidden
          />
          <Text
            accessibilityLiveRegion="polite"
            accessibilityRole={feedback.kind === "error" ? "alert" : undefined}
            style={[
              styles.feedbackText,
              feedback.kind === "error" ? styles.pinError : styles.pinSuccess,
            ]}
          >
            {feedback.message}
          </Text>
        </View>
      )}

      {operation && (
        <View style={styles.pinPendingRow}>
          <ActivityIndicator color={COLORS.primary} size="small" aria-hidden />
          <Text accessibilityLiveRegion="polite" style={styles.sectionDescription}>
            {pinProgress[operation]}
          </Text>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isBusy }}
        disabled={isBusy}
        onPress={() => void handleSave(pin)}
        style={({ pressed }) => [
          styles.pinPrimaryButton,
          isBusy && styles.buttonDisabled,
          pressed && !isBusy && styles.pressedScale,
        ]}
      >
        <Ionicons
          name="lock-closed-outline"
          size={18}
          color={isBusy ? COLORS.muted : COLORS.onPrimary}
          aria-hidden
        />
        <Text style={[styles.pinPrimaryButtonText, isBusy && styles.buttonDisabledText]}>
          Guardar PIN
        </Text>
      </Pressable>

      <View style={styles.pinActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isBusy }}
          disabled={isBusy}
          onPress={() => {
            Keyboard.dismiss();
            void checkStatus();
          }}
          style={({ pressed }) => [
            styles.pinSecondaryButton,
            isBusy && styles.buttonDisabled,
            pressed && !isBusy && styles.pressedScale,
          ]}
        >
          <Ionicons
            name="refresh-outline"
            size={18}
            color={isBusy ? COLORS.muted : COLORS.primary}
            aria-hidden
          />
          <Text style={[styles.pinSecondaryButtonText, isBusy && styles.buttonDisabledText]}>
            Consultar estado
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isDeleteDisabled }}
          disabled={isDeleteDisabled}
          onPress={confirmDeletion}
          style={({ pressed }) => [
            styles.pinDangerButton,
            isDeleteDisabled && styles.buttonDisabled,
            pressed && !isDeleteDisabled && styles.pressedScale,
          ]}
        >
          <Ionicons
            name="trash-outline"
            size={18}
            color={isDeleteDisabled ? COLORS.muted : COLORS.error}
            aria-hidden
          />
          <Text style={[styles.pinDangerButtonText, isDeleteDisabled && styles.buttonDisabledText]}>
            Eliminar PIN
          </Text>
        </Pressable>
      </View>
    </>
  );
}

export default function SettingsScreen() {
  const { top } = useSafeAreaInsets();
  const {
    sortOrder,
    compactMode,
    itemsPerPage,
    setSortOrder,
    setCompactMode,
    setItemsPerPage,
  } = usePreferences();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const scrollHeight = useRef(0);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const isAndroid = Platform.OS === "android";

  function revealFocusedPin() {
    if (!isAndroid) return;
    const scroll = scrollRef.current;
    const input = TextInput.State.currentlyFocusedInput();
    if (!scroll || !input) return;

    scroll.getNativeScrollRef()?.measureInWindow((_x, scrollTop, _width, height) => {
      input.measureInWindow((_inputX, inputTop, _inputWidth, inputHeight) => {
        if (scrollRef.current !== scroll || TextInput.State.currentlyFocusedInput() !== input) return;

        const bottom = Math.min(scrollTop + height, Keyboard.metrics()?.screenY ?? Infinity);
        const offset = inputTop < scrollTop
          ? inputTop - scrollTop
          : Math.max(0, inputTop + inputHeight + SPACING.sm - bottom);
        if (offset !== 0) {
          scroll.scrollTo({ y: Math.max(0, scrollY.current + offset), animated: true });
        }
      });
    });
  }

  function handleScrollLayout({ nativeEvent: { layout: { height } } }: LayoutChangeEvent) {
    const previousHeight = scrollHeight.current;
    scrollHeight.current = height;
    // El teclado puede reducir el área visible después de recibir el foco.
    if (height < previousHeight) revealFocusedPin();
  }

  function measureKeyboardOffset({ nativeEvent: { layout: { y } } }: LayoutChangeEvent) {
    scrollRef.current?.getNativeScrollRef()?.measureInWindow((_x, scrollTop) => {
      setKeyboardOffset(scrollTop - y);
    });
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      enabled={isAndroid}
      behavior={isAndroid ? "padding" : undefined}
      keyboardVerticalOffset={keyboardOffset}
      onLayout={isAndroid ? measureKeyboardOffset : undefined}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        keyboardShouldPersistTaps="handled"
        onLayout={isAndroid ? handleScrollLayout : undefined}
        onScroll={isAndroid ? ({ nativeEvent }) => { scrollY.current = nativeEvent.contentOffset.y; } : undefined}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={[styles.column, styles.headerContent, { paddingTop: Math.max(top, SPACING.heroTop) }]}>
            <View style={styles.brandRow}>
              <Image
                source={logo}
                style={styles.logo}
                resizeMode="contain"
                accessible={false}
              />
              <Text style={styles.brand}>CleanPro</Text>
            </View>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Configuración
            </Text>
            <Text style={styles.headerSubtitle}>
              Personaliza la vista del catálogo y el almacenamiento seguro.
            </Text>
          </View>
        </View>

        <View style={[styles.column, styles.sections]}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons name="swap-vertical-outline" size={20} color={COLORS.primary} aria-hidden />
              </View>
              <View style={styles.sectionTitleGroup}>
                <Text accessibilityRole="header" style={styles.heading}>Orden del catálogo</Text>
                <Text style={styles.sectionDescription}>
                  Elige cómo se ordenan los servicios en Inicio.
                </Text>
              </View>
            </View>
            <View style={styles.optionsList}>
              {SORT_ORDERS.map((order) => (
                <PreferenceOption
                  key={order}
                  label={sortLabels[order]}
                  selected={sortOrder === order}
                  onPress={() => setSortOrder(order)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.switchRow}>
              <View style={styles.sectionIcon}>
                <Ionicons name="list-outline" size={20} color={COLORS.primary} aria-hidden />
              </View>
              <View style={styles.sectionTitleGroup}>
                <Text style={styles.heading}>Modo compacto</Text>
                <Text style={styles.sectionDescription}>
                  Muestra solo nombre, precio y acceso a favoritos en Inicio.
                </Text>
              </View>
              <Switch
                accessibilityLabel="Modo compacto"
                ios_backgroundColor={COLORS.disabled}
                onValueChange={setCompactMode}
                thumbColor={compactMode ? COLORS.primary : COLORS.surface}
                trackColor={{ false: COLORS.disabled, true: COLORS.accent }}
                value={compactMode}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons name="grid-outline" size={20} color={COLORS.primary} aria-hidden />
              </View>
              <View style={styles.sectionTitleGroup}>
                <Text accessibilityRole="header" style={styles.heading}>Servicios por página</Text>
                <Text style={styles.sectionDescription}>
                  Cantidad de servicios visibles en cada página del catálogo.
                </Text>
              </View>
            </View>
            <View style={styles.pageOptions}>
              {ITEMS_PER_PAGE_OPTIONS.map((size) => (
                <PreferenceOption
                  key={size}
                  label={String(size)}
                  selected={itemsPerPage === size}
                  variant="chip"
                  onPress={() => setItemsPerPage(size)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.primary} aria-hidden />
              </View>
              <View style={styles.sectionTitleGroup}>
                <Text accessibilityRole="header" style={styles.heading}>Seguridad</Text>
                <Text style={styles.sectionDescription}>
                  Almacenamiento seguro del PIN operativo en este dispositivo.
                </Text>
              </View>
            </View>
            {Platform.OS === "web" ? (
              <Text style={styles.sectionDescription}>
                El PIN operativo está disponible en la aplicación móvil.
              </Text>
            ) : (
              <SecurePinSection onInputFocus={revealFocusedPin} />
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.heroBottom,
  },
  column: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: SPACING.xl,
  },
  header: {
    backgroundColor: COLORS.primarySoft,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerContent: {
    paddingTop: SPACING.heroTop,
    paddingBottom: SPACING.section,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  brand: {
    flexShrink: 1,
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.brand,
    lineHeight: TYPOGRAPHY.lineHeight.brand,
    fontWeight: TYPOGRAPHY.weight.heavy,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.screenTitle,
    lineHeight: TYPOGRAPHY.lineHeight.screenTitle,
    fontWeight: TYPOGRAPHY.weight.heavy,
    marginBottom: SPACING.xs,
  },
  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  sections: {
    paddingTop: SPACING.xl,
    gap: SPACING.lg,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: SPACING.card,
    gap: SPACING.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.md,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitleGroup: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  heading: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  sectionDescription: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
  },
  optionsList: {
    gap: SPACING.sm,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  pageOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
  },
  selectedOption: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  pressedOption: {
    opacity: 0.8,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderColor: COLORS.muted,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
  },
  selectedRadio: {
    borderColor: COLORS.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  optionLabel: {
    flexShrink: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  selectedOptionLabel: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  chipOption: {
    flex: 1,
    minWidth: 72,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  chipOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipOptionUnselected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.border,
  },
  chipLabel: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  chipLabelSelected: {
    color: COLORS.onPrimary,
  },
  pinStatusBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  pinStatusConfigured: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  pinStatusText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  pinStatusTextConfigured: {
    color: COLORS.primary,
  },
  pinField: {
    gap: SPACING.xs,
  },
  pinFieldLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  pinInput: {
    minHeight: 48,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
  },
  pinInputDisabled: {
    backgroundColor: COLORS.background,
  },
  feedbackBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    borderRadius: 12,
    borderWidth: 1,
    padding: SPACING.md,
  },
  feedbackErrorBanner: {
    backgroundColor: COLORS.errorSoft,
    borderColor: COLORS.error,
  },
  feedbackSuccessBanner: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.success,
  },
  feedbackText: {
    flex: 1,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.medium,
  },
  pinError: {
    color: COLORS.error,
  },
  pinSuccess: {
    color: COLORS.success,
  },
  pinPendingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  pinPrimaryButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  pinPrimaryButtonText: {
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  pinActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  pinSecondaryButton: {
    flex: 1,
    minWidth: 130,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  pinSecondaryButtonText: {
    flexShrink: 1,
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
  },
  pinDangerButton: {
    flex: 1,
    minWidth: 120,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
    backgroundColor: COLORS.errorSoft,
    borderColor: COLORS.error,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  pinDangerButtonText: {
    flexShrink: 1,
    color: COLORS.error,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
  },
  buttonDisabled: {
    backgroundColor: COLORS.disabled,
    borderColor: COLORS.disabled,
  },
  buttonDisabledText: {
    color: COLORS.muted,
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
});
