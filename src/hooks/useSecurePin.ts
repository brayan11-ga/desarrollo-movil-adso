import { useCallback, useEffect, useRef, useState } from "react";

import { deleteStoredPin, readStoredPin, saveStoredPin } from "../storage/secureStorage";

type PinOperation = "checking" | "saving" | "deleting";
type PinFeedback = { kind: "success" | "error"; message: string };
type PinOutcome = { hasPin: boolean; message?: string } | { error: string };

const operationErrors: Record<PinOperation, string> = {
  checking: "No se pudo consultar el PIN. Vuelve a intentarlo.",
  saving: "No se pudo guardar el PIN. Vuelve a intentarlo.",
  deleting: "No se pudo eliminar el PIN. Vuelve a intentarlo.",
};

export function useSecurePin() {
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [operation, setOperation] = useState<PinOperation | null>("checking");
  const [feedback, setFeedback] = useState<PinFeedback | null>(null);
  const mounted = useRef(false);
  const busy = useRef(false);

  const runOperation = useCallback(async (
    currentOperation: PinOperation,
    perform: () => Promise<PinOutcome>,
  ): Promise<boolean> => {
    // El ref bloquea otra pulsación aunque React todavía no haya desactivado los botones.
    if (!mounted.current || busy.current) return false;
    busy.current = true;
    setOperation(currentOperation);
    setFeedback(null);

    try {
      const outcome = await perform();
      if (!mounted.current) return false;

      if ("error" in outcome) {
        setFeedback({ kind: "error", message: outcome.error });
        return false;
      }

      setHasPin(outcome.hasPin);
      if (outcome.message) setFeedback({ kind: "success", message: outcome.message });
      return true;
    } catch {
      if (mounted.current) {
        setHasPin(null);
        setFeedback({ kind: "error", message: operationErrors[currentOperation] });
      }
      return false;
    } finally {
      busy.current = false;
      if (mounted.current) setOperation(null);
    }
  }, []);

  const checkStatus = useCallback(() => runOperation("checking", async () => ({
    hasPin: (await readStoredPin()) !== null,
  })), [runOperation]);

  useEffect(() => {
    mounted.current = true;
    void checkStatus();
    return () => { mounted.current = false; };
  }, [checkStatus]);

  function savePin(pin: string) {
    return runOperation("saving", async () => {
      const result = await saveStoredPin(pin);
      if (result === "invalid") {
        return { error: "El PIN debe contener exactamente cuatro dígitos del 0 al 9." };
      }

      return { hasPin: true, message: "PIN guardado correctamente." };
    });
  }

  function removePin() {
    return runOperation("deleting", async () => {
      await deleteStoredPin();
      return { hasPin: false, message: "PIN eliminado correctamente." };
    });
  }

  return { hasPin, operation, feedback, checkStatus, savePin, removePin };
}
