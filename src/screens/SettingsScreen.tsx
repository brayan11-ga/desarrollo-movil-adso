import { useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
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

import {
  ITEMS_PER_PAGE_OPTIONS,
  SORT_ORDERS,
  usePreferences,
  type SortOrder,
} from "../hooks/usePreferences";
import { useSecurePin } from "../hooks/useSecurePin";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

const sortLabels: Record<SortOrder, string> = {
  default: "Orden original",
  name: "Nombre de A a Z",
  "price-asc": "Precio de menor a mayor",
  "price-desc": "Precio de mayor a menor",
};

interface PreferenceOptionProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

function PreferenceOption({ label, selected, onPress }: PreferenceOptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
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
      <Text style={styles.optionLabel}>{label}</Text>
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
  const status = hasPin === null
    ? "Estado del PIN sin confirmar"
    : hasPin ? "PIN configurado" : "PIN sin configurar";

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
      <Text style={styles.pinDescription}>
        Usa un PIN operativo ficticio para practicar el almacenamiento seguro en este dispositivo.
      </Text>
      <Text accessibilityLiveRegion="polite" style={styles.pinStatus}>{status}</Text>

      <Text style={styles.optionLabel}>PIN de 4 dígitos</Text>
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
        returnKeyType="done"
        secureTextEntry
        spellCheck={false}
        style={styles.pinInput}
        textContentType="none"
        value={pin}
      />

      {feedback && (
        <Text
          accessibilityLiveRegion="polite"
          accessibilityRole={feedback.kind === "error" ? "alert" : undefined}
          style={feedback.kind === "error" ? styles.pinError : styles.pinDescription}
        >
          {feedback.message}
        </Text>
      )}
      {operation && (
        <View style={styles.pinActions}>
          <ActivityIndicator color={COLORS.primary} />
          <Text accessibilityLiveRegion="polite" style={styles.pinDescription}>
            {pinProgress[operation]}
          </Text>
        </View>
      )}

      <Button title="Guardar PIN" color={COLORS.primary} disabled={isBusy} onPress={() => void handleSave(pin)} />
      <View style={styles.pinActions}>
        <Button
          title="Consultar estado"
          color={COLORS.primary}
          disabled={isBusy}
          onPress={() => {
            Keyboard.dismiss();
            void checkStatus();
          }}
        />
        <Button
          title="Eliminar PIN"
          color={COLORS.error}
          disabled={isBusy || hasPin !== true}
          onPress={confirmDeletion}
        />
      </View>
    </>
  );
}

export default function SettingsScreen() {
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

    scroll.getNativeScrollRef()?.measureInWindow((_x, top, _width, height) => {
      input.measureInWindow((_inputX, inputTop, _inputWidth, inputHeight) => {
        if (scrollRef.current !== scroll || TextInput.State.currentlyFocusedInput() !== input) return;

        const bottom = Math.min(top + height, Keyboard.metrics()?.screenY ?? Infinity);
        const offset = inputTop < top
          ? inputTop - top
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
    scrollRef.current?.getNativeScrollRef()?.measureInWindow((_x, top) => {
      setKeyboardOffset(top - y);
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
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        keyboardShouldPersistTaps="handled"
        onLayout={isAndroid ? handleScrollLayout : undefined}
        onScroll={isAndroid ? ({ nativeEvent }) => { scrollY.current = nativeEvent.contentOffset.y; } : undefined}
        scrollEventThrottle={16}
      >
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.heading}>Orden del catálogo</Text>
          {SORT_ORDERS.map((order) => (
            <PreferenceOption
              key={order}
              label={sortLabels[order]}
              selected={sortOrder === order}
              onPress={() => setSortOrder(order)}
            />
          ))}
        </View>

        <View style={[styles.section, styles.switchRow]}>
          <Text style={styles.switchLabel}>Modo compacto</Text>
          <Switch
            accessibilityLabel="Modo compacto"
            onValueChange={setCompactMode}
            trackColor={{ false: COLORS.border, true: COLORS.accent }}
            value={compactMode}
          />
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.heading}>Servicios por página</Text>
          <View style={styles.pageOptions}>
            {ITEMS_PER_PAGE_OPTIONS.map((size) => (
              <PreferenceOption
                key={size}
                label={String(size)}
                selected={itemsPerPage === size}
                onPress={() => setItemsPerPage(size)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.heading}>Seguridad</Text>
          {Platform.OS === "web" ? (
            <Text style={styles.pinDescription}>El PIN operativo está disponible en la aplicación móvil.</Text>
          ) : (
            <SecurePinSection onInputFocus={revealFocusedPin} />
          )}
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
  content: {
    padding: SPACING.xl,
    gap: SPACING.lg,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: SPACING.card,
    gap: SPACING.sm,
  },
  heading: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  switchLabel: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  pageOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
  },
  selectedOption: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.background,
  },
  pressedOption: {
    opacity: 0.75,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderColor: COLORS.muted,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedRadio: {
    borderColor: COLORS.accent,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
  },
  optionLabel: {
    flexShrink: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
  },
  pinDescription: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  pinStatus: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.body,
    fontWeight: TYPOGRAPHY.weight.semibold,
    marginBottom: SPACING.sm,
  },
  pinInput: {
    minHeight: 44,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
  },
  pinError: {
    color: COLORS.error,
    fontSize: TYPOGRAPHY.size.body,
  },
  pinActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.sm,
  },
});
