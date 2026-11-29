# CleanPro — Semana 06

## Descripción del proyecto

CleanPro es el proyecto integrador de desarrollo móvil del SENA para una empresa de limpieza residencial y comercial. En la semana 06 se incorporaron formularios para crear y editar servicios del catálogo conectado a MockAPI. La app también permite buscar servicios, consultar su detalle y conservar favoritos en el dispositivo.

## Objetivos de aprendizaje

- Administrar los valores y los estados de envío con React Hook Form. Conectar los `TextInput` con `useForm` y `Controller`.
- Validar con Zod y `zodResolver`. Inferir el tipo de salida con `z.infer` y convertir el precio con `z.coerce.number()`.
- Reutilizar `FormField` en creación y edición. Precargar los datos obtenidos de la API con `useEffect` y `reset()`.
- Mantener visible el campo activo y permitir desplazarse por el formulario con el teclado abierto.

## Funcionalidades implementadas

- **Identidad visual CleanPro.** Paleta azul institucional (`#0369A1`, `#E0F2FE`, `#F0F9FF`), logotipo e íconos de marca en `assets/branding/` configurados en `app.json` y tema centralizado en `src/theme/index.ts`.
- **Creación y edición.** Desde Inicio, toca **Nuevo servicio**. Para editar un registro de la API, abre su detalle y toca **Editar servicio** (los servicios históricos locales no habilitan edición). Ambos formularios comparten seis campos mediante `ServiceForm` y `FormField`.
- **Validación.** Nombre de mínimo dos caracteres, categoría y duración obligatorias. La descripción y la URL de imagen son opcionales. Los errores se muestran en español debajo del campo con borde rojo (`#B91C1C`), fondo suave (`#FEF2F2`) e ícono de alerta.
- **Precio en pesos colombianos.** Se ingresa un entero positivo sin puntos ni comas, por ejemplo `50000`. Zod admite espacios exteriores y rechaza vacíos, decimales, letras y valores superiores a `Number.MAX_SAFE_INTEGER`.
- **Carga y guardado.** La edición distingue carga, error de consulta y servicio inexistente. Durante el envío el botón compartido muestra `ActivityIndicator`, texto **Guardando…** y bloquea pulsaciones repetidas. Ante un fallo, los valores se conservan para reintentar.
- **Caché y navegación.** Después de crear o editar, la app vuelve a la pantalla anterior. TanStack Query actualiza los datos que consultan el catálogo, el detalle y Favoritos.
- **Teclado virtual.** El área desplazable se ajusta al teclado y comprueba si necesita mover el campo enfocado. El botón de guardado sigue dentro del área desplazable.

## Tecnologías utilizadas

| Tecnología | Versión declarada |
| --- | --- |
| Expo | `58.0.17` (SDK 58) |
| React Native y React | `0.88.0` y `19.3.0` |
| TypeScript | `6.0.3` |
| React Hook Form y `@hookform/resolvers` | `7.72.1` y `5.4.0` |
| Zod | `4.4.3` |
| TanStack Query y Axios | `5.106.1` y `1.21.0` |
| React Navigation | Native `7.5.1`, Native Stack y Bottom Tabs `7.21.0` |
| Zustand y AsyncStorage | `5.0.16` y `2.2.0` |

## Estructura del proyecto

```text
src/
├── components/
│   ├── FormField.tsx
│   ├── ItemCard.tsx
│   ├── ServiceForm.tsx
│   ├── ServiceImage.tsx
│   └── ServiceQueryStatus.tsx
├── hooks/
│   ├── useCreateItem.ts
│   ├── useItemById.ts
│   ├── useItems.ts
│   └── useUpdateItem.ts
├── navigation/
│   ├── RootNavigator.tsx
│   └── types.ts
├── schemas/
│   └── serviceSchema.ts
├── screens/
│   ├── CreateScreen.tsx
│   ├── DetailScreen.tsx
│   ├── EditScreen.tsx
│   ├── FavoritesScreen.tsx
│   └── HomeScreen.tsx
├── services/
│   ├── api.ts
│   └── servicesApi.ts
├── stores/
│   └── favoritesStore.ts
└── theme/
    └── index.ts
tests/
├── favoritesStore.test.cjs
├── serviceEditing.test.cjs
└── serviceSchema.test.cjs
screenshots/
```

## Decisiones técnicas

- **React Hook Form** gestiona los valores, los errores y el estado de envío. **Zod** reúne las reglas en un esquema compartido. El resolver conecta esas reglas con el formulario. La entrada acepta el precio como texto y la salida validada lo entrega como número a la API.
- **FormField** usa genéricos para comprobar que el nombre pertenece a los campos del formulario. Encapsula `Controller`, `TextInput` y el mensaje de error. **ServiceForm** comparte los seis campos, el diseño, el indicador y el bloqueo de envíos entre creación y edición.
- **Precarga.** Al recibir el servicio por ID, un efecto llama a `reset()` con los datos y convierte el precio a texto. Se aplica una sola vez por ID para conservar lo escrito si la consulta se actualiza.
- **Catálogo.** Crear invalida `['services']` para volver a consultar el catálogo. Editar actualiza la entrada del catálogo y `['services', id]` con la respuesta, conservando el ID que usa Favoritos.
- **Teclado.** En Android, `KeyboardAvoidingView` ajusta el área disponible y mide el desplazamiento bajo el encabezado. En iOS, `ScrollView` ajusta de forma nativa el espacio inferior según el teclado. El formulario mide el campo al enfocarlo y vuelve a comprobarlo cuando se reduce el área visible en Android. Solo desplaza lo necesario. `keyboardShouldPersistTaps="handled"` permite pulsar los botones con el teclado abierto.

## Instalación y ejecución

**Requisitos previos.** Git, Node.js y pnpm. Entorno verificado con Node.js `24.13.0` y pnpm `12.11.2`. Para ejecutar en Android, instala Expo Go compatible con Expo SDK 58.

```bash
git clone https://github.com/brayan11-ga/desarrollo-movil-adso.git
cd desarrollo-movil-adso
git switch week-06
pnpm install --frozen-lockfile
```

La app usa la URL de MockAPI configurada por defecto. Para usar otra instancia, crea `.env.local` en la raíz y configura `EXPO_PUBLIC_API_URL` con la URL base anterior a `/services`. Sustituye el dominio de ejemplo por el de tu instancia.

```dotenv
EXPO_PUBLIC_API_URL=https://tu-proyecto.mockapi.io
```

`EXPO_PUBLIC_API_URL` es pública en el cliente. Usa solo la URL base de la API.

```bash
pnpm start
```

Conecta el equipo y el teléfono a la misma red. Abre Expo Go en Android y escanea el código QR que muestra Expo.

## Pruebas y validaciones

| Verificación | Resultado |
| --- | --- |
| `pnpm exec tsc --noEmit --incremental false --pretty false` | TypeScript sin errores. |
| `pnpm test` | 20 pruebas aprobadas. Cubren el esquema y el resolver, la edición con API simulada, la caché y el estado de favoritos. |
| Prueba manual en Android con Expo Go | El desarrollador confirmó la creación, la validación, la edición y la navegación. Las capturas muestran también los datos actualizados en Favoritos. |
| Ajuste del teclado | Pendiente de volver a comprobar en dispositivo. En ambos formularios, abrir el teclado en **Duración** y **URL de imagen**, escribir, desplazarse hasta el botón y comprobar la distribución al cerrar. |

## Evidencias

Capturas de semana 06 tomadas por el desarrollador en Android con Expo Go, antes del ajuste del teclado.

| Formulario de creación | Errores de validación | Creación confirmada |
| :---: | :---: | :---: |
| <img src="screenshots/week06-01-create-form.png" alt="Formulario de creación de servicios" width="220"> | <img src="screenshots/week06-02-validation-errors.png" alt="Mensajes de validación debajo de los campos" width="220"> | <img src="screenshots/week06-03-service-created.png" alt="Confirmación de que el servicio fue creado" width="220"> |

| Edición precargada | Detalle actualizado | Favoritos actualizados |
| :---: | :---: | :---: |
| <img src="screenshots/week06-04-edit-form.png" alt="Formulario de edición con los datos existentes" width="220"> | <img src="screenshots/week06-05-service-updated.png" alt="Detalle con el nombre y precio actualizados" width="220"> | <img src="screenshots/week06-06-favorites-updated.png" alt="Servicio editado en la lista de favoritos" width="220"> |

## Referencias

- [Material oficial de la semana 06](https://github.com/ergrato-dev/bc-reactnative/tree/main/bootcamp/week-06-formularios_validacion)
- [Manejo del teclado en Expo](https://docs.expo.dev/guides/keyboard-handling/)
- [KeyboardAvoidingView en React Native](https://reactnative.dev/docs/keyboardavoidingview)
- [ScrollView en React Native](https://reactnative.dev/docs/scrollview)
- [Guía de recursos de MockAPI](https://github.com/mockapi-io/docs/wiki/Quick-start-guide#resources)
