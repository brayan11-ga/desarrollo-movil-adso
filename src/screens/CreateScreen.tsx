import { zodResolver } from "@hookform/resolvers/zod";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useForm } from "react-hook-form";
import { Alert, Platform } from "react-native";
import ServiceForm from "../components/ServiceForm";
import { useCreateItem } from "../hooks/useCreateItem";
import type { HomeStackParamList } from "../navigation/types";
import { emptyServiceForm, serviceSchema, type ServiceFormData, type ServiceFormInput } from "../schemas/serviceSchema";

type CreateScreenProps = NativeStackScreenProps<HomeStackParamList, "CreateService">;

export default function CreateScreen({ navigation }: CreateScreenProps) {
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<ServiceFormInput, unknown, ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: emptyServiceForm,
  });
  const { mutateAsync, isPending, error } = useCreateItem();

  async function onSubmit(data: ServiceFormData) {
    try {
      await mutateAsync(data, {
        onSuccess: () => {
          if (Platform.OS === "web") {
            window.alert("Servicio creado.");
          } else {
            Alert.alert("Servicio creado.");
          }
          navigation.goBack();
        },
      });
    } catch {
      // useCreateItem conserva el error del servidor; los campos mantienen su contenido.
      return;
    }
  }

  return (
    <ServiceForm
      control={control}
      onSubmit={handleSubmit(onSubmit)}
      isSaving={isSubmitting || isPending}
      submitLabel="Guardar servicio"
      errorMessage={error ? `No se pudo guardar el servicio. ${error.message}` : undefined}
    />
  );
}
