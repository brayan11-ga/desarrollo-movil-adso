import { zodResolver } from "@hookform/resolvers/zod";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, Text } from "react-native";
import ServiceForm from "../components/ServiceForm";
import ServiceQueryStatus from "../components/ServiceQueryStatus";
import { useItemById } from "../hooks/useItemById";
import { useUpdateItem } from "../hooks/useUpdateItem";
import type { HomeStackParamList } from "../navigation/types";
import {
  emptyServiceForm,
  getServiceFormValues,
  serviceSchema,
  type ServiceFormData,
  type ServiceFormInput,
} from "../schemas/serviceSchema";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

type EditScreenProps = NativeStackScreenProps<HomeStackParamList, "EditService">;

export default function EditScreen({ route, navigation }: EditScreenProps) {
  const { id } = route.params;
  return <EditServiceForm key={id} id={id} onSaved={navigation.goBack} />;
}

function EditServiceForm({ id, onSaved }: { id: string; onSaved: () => void }) {
  const { data: service, error: queryError, refetch } = useItemById(id);
  const { mutateAsync, isPending, error: updateError } = useUpdateItem();
  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm<ServiceFormInput, unknown, ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: emptyServiceForm,
  });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Precarga una vez por ID para conservar lo escrito aunque se refresque la consulta.
    if (service && !isReady) {
      reset(getServiceFormValues(service));
      setIsReady(true);
    }
  }, [service, isReady, reset]);

  if (!id || (isAxiosError(queryError) && queryError.response?.status === 404)) {
    return <Text accessibilityRole="alert" style={styles.message}>Servicio no encontrado.</Text>;
  }

  if (queryError && !service) {
    return (
      <ServiceQueryStatus
        message="No se pudo cargar el servicio."
        onRetry={() => void refetch()}
      />
    );
  }

  if (!isReady) {
    return <ServiceQueryStatus message="Cargando servicio…" />;
  }

  async function onSubmit(data: ServiceFormData) {
    try {
      await mutateAsync({ id, data }, { onSuccess: onSaved });
    } catch {
      // La mutación expone el error y el formulario conserva los valores para reintentar.
      return;
    }
  }

  return (
    <ServiceForm
      control={control}
      onSubmit={handleSubmit(onSubmit)}
      isSaving={isSubmitting || isPending}
      submitLabel="Guardar cambios"
      errorMessage={updateError ? "No se pudieron guardar los cambios. Vuelve a intentarlo." : undefined}
    />
  );
}

const styles = StyleSheet.create({
  message: {
    padding: SPACING.xl,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
});
