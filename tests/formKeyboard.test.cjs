const assert = require("node:assert/strict");
const { test } = require("node:test");
const loadModule = require("./helpers/loadModule.cjs");

const theme = loadModule("../src/theme/index.ts");

function mountKeyboard(t, platform, keyboardTop) {
  const frames = [];
  const scrolls = [];
  const originalFrame = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (callback) => frames.push(callback);
  t.after(() => {
    if (originalFrame) globalThis.requestAnimationFrame = originalFrame;
    else delete globalThis.requestAnimationFrame;
  });

  let viewportHeight = 720;
  let inputTop = 340;
  const input = { measureInWindow: (callback) => callback(0, inputTop, 200, 48) };
  const { useFormKeyboard } = loadModule("../src/hooks/useFormKeyboard.ts", {
    react: { useRef: (current) => ({ current }), useState: (initial) => [initial, () => {}] },
    "react-native": {
      Platform: { OS: platform },
      Keyboard: { metrics: () => ({ screenY: keyboardTop }) },
      TextInput: { State: { currentlyFocusedInput: () => input } },
    },
    "../theme": theme,
  });
  const form = useFormKeyboard();
  form.scrollRef.current = {
    getNativeScrollRef: () => ({ measureInWindow: (callback) => callback(0, 20, 300, viewportHeight) }),
    scrollTo: ({ y }) => scrolls.push(y),
  };
  return {
    ...form, frames, scrolls,
    layout(height) {
      viewportHeight = height;
      form.handleScrollLayout({ nativeEvent: { layout: { height } } });
    },
    moveInput: (top) => { inputTop = top; },
    flush: () => frames.shift()(),
  };
}

test("Android vuelve a medir el campo si el teclado reduce el área visible y agrupa eventos del mismo cuadro", (t) => {
  const form = mountKeyboard(t, "android");
  form.layout(720);
  form.handleFieldFocus();
  form.flush();
  assert.deepEqual(form.scrolls, []);

  form.handleScroll({ nativeEvent: { contentOffset: { y: 10 } } });
  form.layout(300);
  form.handleFieldFocus();
  assert.equal(form.frames.length, 1);
  form.flush();
  assert.deepEqual(form.scrolls, [86]);
  form.moveInput(264);
  form.handleFieldFocus();
  form.flush();
  assert.deepEqual(form.scrolls, [86]);
});

test("iOS mide contra el borde real del teclado aunque el ScrollView conserve su altura", (t) => {
  const form = mountKeyboard(t, "ios", 360);
  form.layout(720);
  form.handleFieldFocus();
  form.flush();
  assert.deepEqual(form.scrolls, [36]);
  assert.equal(form.isAndroid, false);
  assert.equal(form.isIOS, true);
});
