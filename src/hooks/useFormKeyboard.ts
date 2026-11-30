import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, Platform, ScrollView, TextInput, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";

import { SPACING } from "../theme";

export function useFormKeyboard() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const scrollHeight = useRef(0);
  const checkingFocus = useRef(false);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const isAndroid = Platform.OS === "android";
  const isIOS = Platform.OS === "ios";

  function revealFocusedInput() {
    if (checkingFocus.current) return;
    checkingFocus.current = true;
    requestAnimationFrame(() => {
      checkingFocus.current = false;
      const scroll = scrollRef.current;
      const input = TextInput.State.currentlyFocusedInput();
      if (!scroll || !input) return;

      scroll.getNativeScrollRef()?.measureInWindow((_x, top, _width, height) => {
        const keyboardTop = isIOS ? Keyboard.metrics()?.screenY : undefined;
        const bottom = Math.min(top + height, keyboardTop ?? Infinity);
        input.measureInWindow((_inputX, inputTop, _inputWidth, inputHeight) => {
          if (scrollRef.current !== scroll || TextInput.State.currentlyFocusedInput() !== input) return;
          const offset = inputTop < top
            ? inputTop - top
            : Math.max(0, inputTop + inputHeight + SPACING.sm - bottom);
          if (offset !== 0) scroll.scrollTo({ y: Math.max(0, scrollY.current + offset), animated: true });
        });
      });
    });
  }

  function handleFieldFocus() {
    if (isAndroid || isIOS) revealFocusedInput();
  }

  function handleScrollLayout({ nativeEvent: { layout: { height } } }: LayoutChangeEvent) {
    const previousHeight = scrollHeight.current;
    scrollHeight.current = height;
    // En Android el foco puede llegar antes de que el teclado reduzca el área visible.
    if (isAndroid && height < previousHeight) revealFocusedInput();
  }

  function measureKeyboardOffset({ nativeEvent: { layout: { y } } }: LayoutChangeEvent) {
    scrollRef.current?.getNativeScrollRef()?.measureInWindow((_x, top) => {
      // Compensa la posición real bajo el encabezado de navegación.
      setKeyboardOffset(top - y);
    });
  }

  function handleScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollY.current = nativeEvent.contentOffset.y;
  }

  return {
    scrollRef, keyboardOffset, isAndroid, isIOS,
    handleFieldFocus, handleScrollLayout, measureKeyboardOffset, handleScroll,
  };
}
