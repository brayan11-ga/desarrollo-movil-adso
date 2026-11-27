# CleanPro — Semana 07: Persistencia local

## Descripción del proyecto

CleanPro es el proyecto integrador de desarrollo móvil del SENA para una empresa de servicios de limpieza residencial y comercial. Esta semana, la aplicación conserva las preferencias del catálogo entre sesiones, permite consultar servicios descargados cuando falla la conexión y guarda un PIN operativo ficticio en el almacenamiento seguro del dispositivo.

## Objetivos de aprendizaje

- Distinguir el estado volátil de React, que se pierde al cerrar el proceso, del almacenamiento persistente que se puede leer al volver a abrir la aplicación.
- Elegir el mecanismo de persistencia según el tipo de dato y su necesidad de protección.
- Usar MMKV v4 con Nitro Modules y hooks reactivos para leer y guardar preferencias.
- Serializar el catálogo en JSON con AsyncStorage e integrar el respaldo offline con TanStack Query.
- Validar un dato sensible con Zod y almacenarlo con Expo SecureStore.
- Encapsular estas tareas en custom hooks y ejecutar los módulos nativos en un development build de Expo.

## Funcionalidades implementadas

### MMKV — Preferencias persistentes

- Orden original de la API, por nombre de A a Z o por precio en ambos sentidos.
- Modo compacto para mostrar nombre, precio y acceso a favoritos en tarjetas más pequeñas.
- Paginación local de 5, 10 o 20 servicios. La navegación entre páginas está disponible cuando hay más de una.
- Los cambios en **Configuración** se aplican de inmediato en **Inicio** y se conservan al cerrar y volver a abrir la aplicación.

### AsyncStorage — Catálogo offline

- Guarda el catálogo completo y la fecha de su última descarga. Ante un fallo de conexión, recupera una copia válida y muestra **Mostrando datos sin conexión**, la fecha y el botón **Reintentar conexión**.
- Permite buscar, ordenar, cambiar de página y abrir detalles de servicios presentes en la copia. **Favoritos** también puede resolver sus servicios a partir de esos datos.
- Incorpora creaciones y ediciones confirmadas por el servidor. Si hace falta una copia completa, intenta descargarla antes de guardar el catálogo.
- Valida los datos guardados, distingue un catálogo vacío válido de una copia ausente o inválida y permite reintentar si falta una copia utilizable. Si falla la escritura de la caché, la app sigue mostrando los datos válidos de la API.

### SecureStore — Almacenamiento seguro

- Guarda un PIN operativo ficticio de exactamente cuatro dígitos, validado con Zod como texto para conservar ceros iniciales.
- **Configuración → Seguridad** permite guardar, consultar el estado, reemplazar y eliminar el PIN. La eliminación pide confirmación. El campo enmascara la entrada y se limpia al guardar. La consulta muestra únicamente si existe un PIN, que se conserva entre sesiones.
- El PIN se usa exclusivamente como demostración académica de almacenamiento seguro. El acceso a CleanPro es independiente del PIN.

## Comparación de tecnologías de persistencia

| Tecnología | Operación | Información almacenada | Aplicación en CleanPro | Protección de datos sensibles |
| --- | --- | --- | --- | --- |
| MMKV v4 | Síncrona | Valores simples | Orden, modo compacto y servicios por página | La biblioteca permite cifrado opcional. La instancia de preferencias solo almacena opciones de presentación y usa la configuración sin cifrado. |
| AsyncStorage | Asíncrona | Datos serializados en JSON | Catálogo y fecha de descarga. Zustand guarda los IDs de favoritos en otra clave. | El almacenamiento de la aplicación usa JSON sin cifrado adicional. |
| Expo SecureStore | Asíncrona en CleanPro | Un valor sensible pequeño | PIN operativo ficticio | Usa Android Keystore para cifrar el valor en Android y Keychain en iOS. |

MMKV sirve para leer preferencias en el momento y reaccionar a sus cambios. AsyncStorage permite guardar una copia del catálogo y recuperarla de forma asíncrona. El PIN se guarda exclusivamente en SecureStore para usar la protección del sistema operativo.

## Tecnologías utilizadas

| Tecnología | Versión declarada |
| --- | --- |
| Expo y Expo Dev Client | `58.0.17` (SDK 58) y `58.0.22` |
| React Native y React | `0.88.0` y `19.3.0` |
| TypeScript | `6.0.3` |
| React Native MMKV y Nitro Modules | `4.3.2` y `0.37.2` |
| AsyncStorage y Expo SecureStore | `2.2.0` y `58.0.3` |
| TanStack Query, Zustand y Axios | `5.106.1`, `5.0.16` y `1.21.0` |
| React Navigation | Native `7.5.1`, Native Stack y Bottom Tabs `7.21.0` |
| Zod | `4.4.3` |

## Estructura del proyecto

```text
src/
├── storage/
│   ├── mmkv.ts
│   ├── servicesCache.ts
│   └── secureStorage.ts
├── hooks/
│   ├── usePreferences.ts
│   ├── useSecurePin.ts
│   ├── useItems.ts
│   ├── useItemById.ts
│   ├── useCreateItem.ts
│   └── useUpdateItem.ts
├── services/
│   ├── api.ts
│   ├── catalogView.ts
│   ├── servicesApi.ts
│   └── servicesQueries.ts
├── screens/
│   ├── HomeScreen.tsx
│   ├── FavoritesScreen.tsx
│   ├── DetailScreen.tsx
│   └── SettingsScreen.tsx
├── components/
│   ├── ItemCard.tsx
│   └── ServiceImage.tsx
└── navigation/
    └── RootNavigator.tsx
tests/
├── catalogPreferences.test.cjs
├── servicesCache.test.cjs
└── securePin.test.cjs
screenshots/
app.json
eas.json
```

## Decisiones técnicas

- **Preferencias compartidas.** Una instancia de MMKV se crea una sola vez en `mmkv.ts`. `usePreferences` lee y escribe con `useMMKVString`, `useMMKVBoolean` y `useMMKVNumber`. Configuración e Inicio comparten los cambios mediante esos hooks. Si falta una opción o su valor es inválido, se usan el orden original, la vista normal y 10 servicios por página.
- **Catálogo en pantalla.** Inicio filtra por nombre, descripción o categoría, aplica el orden sobre las coincidencias y luego pagina. Así, la búsqueda abarca todo el catálogo y cada página respeta el orden elegido. La vista compacta reutiliza las mismas tarjetas.
- **Consulta y respaldo.** TanStack Query comparte `["services"]` en memoria entre Inicio y Favoritos. Las descargas válidas del servidor se guardan como JSON en AsyncStorage. Ante un error de conexión, se lee esa copia con su fecha original y se marca su origen como local para mostrar el aviso. Los errores HTTP mantienen su tratamiento de error. Una nueva descarga válida reemplaza el respaldo y retira el aviso.
- **Cambios confirmados.** Al crear o editar, la respuesta de la API actualiza el detalle y la lista por ID. Se cancelan consultas anteriores para evitar que una respuesta tardía sobrescriba el cambio. El respaldo se escribe a partir de un catálogo completo. Un `404` al consultar el detalle retira ese servicio de la copia del catálogo.
- **Estado del PIN.** `useSecurePin` consulta SecureStore al abrir Configuración y al pulsar **Consultar estado**. La pantalla recibe el estado del PIN y mensajes de resultado, mientras el valor queda en el almacenamiento protegido. El hook distingue un PIN ausente de un error y bloquea operaciones simultáneas.
- **Cliente nativo.** MMKV v4 usa Nitro Modules para llamar código nativo directamente desde JavaScript mediante JSI. Expo Go carece de ese módulo en su binario. El perfil `development` de EAS Build compila para Android un APK de distribución interna con los módulos nativos y Expo Dev Client ya incorporados.

## Instalación y ejecución

**Requisitos.** Git, Node.js 24, pnpm 12 y un dispositivo Android. La revisión local se ejecutó con Node.js `24.19.0` y pnpm `12.14.0`. El perfil de EAS fija Node.js `24.13.0` y pnpm `12.11.2` para la compilación.

```powershell
git clone https://github.com/brayan11-ga/desarrollo-movil-adso.git
cd desarrollo-movil-adso
git switch week-07
pnpm install --frozen-lockfile
```

CleanPro usa la URL de MockAPI incluida en el cliente. Para utilizar otra instancia, crea `.env.local` en la raíz del proyecto con la URL base anterior a `/services`. Las variables `EXPO_PUBLIC_` forman parte del código del cliente. Usa aquí únicamente una URL pública.

```dotenv
EXPO_PUBLIC_API_URL=https://tu-proyecto.mockapi.io
```

### Escenario A — Ya tienes el APK de desarrollo compatible

Instala el APK en Android si hace falta. En el equipo, inicia Metro desde el proyecto.

```powershell
pnpm exec expo start --dev-client
```

Conecta el equipo y el teléfono a la misma red. Abre CleanPro y escanea el QR de Metro desde el cliente de desarrollo. Si el teléfono no alcanza el equipo por la red local, inicia Metro con un túnel.

```powershell
pnpm exec expo start --dev-client --tunnel
```

### Escenario B — Necesitas generar el development build

Usa una cuenta de Expo con permisos sobre el proyecto EAS. Inicia sesión y confirma que EAS reconoce el vínculo.

```powershell
npx eas-cli@latest login
npx eas-cli@latest project:info
```

La rama ya incluye la vinculación en `app.json` y el perfil `development` en `eas.json`. Si una copia propia autorizada necesita vincularse, usa `npx eas-cli@latest init`. Si también falta el archivo de configuración de compilación, usa `npx eas-cli@latest build:configure --platform android` y configura el perfil `development` para un cliente de desarrollo con distribución interna y salida APK.

```powershell
npx eas-cli@latest build --platform android --profile development
```

Cuando termine, abre el enlace de la compilación de EAS, descarga el APK e instálalo en Android. Después inicia Metro como en el escenario A. Los cambios de JavaScript y TypeScript se cargan desde Metro con el mismo APK. Los cambios en dependencias o configuración nativa pueden requerir una compilación nueva.

## Pruebas y validaciones

| Verificación | Resultado |
| --- | --- |
| `pnpm typecheck` | TypeScript sin errores. |
| `pnpm test` | 48 pruebas aprobadas, 20 heredadas de week-06 y 28 incorporadas en week-07. Se desactivó temporalmente el aislamiento de Node por un error `spawn EPERM` del entorno. |
| Pruebas funcionales en Android físico | El desarrollador confirmó la reapertura con preferencias y PIN persistidos, el uso del catálogo y el detalle durante la prueba sin conexión a la API, y el guardado y borrado del PIN. Las pruebas se hicieron con un cliente de desarrollo conectado a Metro. |
| Compilación nativa | El APK del perfil `development` se generó con EAS Build y el desarrollador confirmó su instalación y funcionamiento en Android físico. |

Las pruebas de Node cubren preferencias, ordenamiento, paginación, caché persistente, consulta y mutaciones con una API simulada, y almacenamiento seguro. Usan sustitutos de los módulos nativos para probar la lógica de JavaScript. La persistencia nativa se comprobó en el dispositivo.

Si Node no puede crear los procesos de prueba y devuelve `spawn EPERM`, vuelve a ejecutar en PowerShell con el aislamiento desactivado solo para esa sesión de pruebas.

```powershell
$previousCleanProNodeOptions = $env:NODE_OPTIONS
try {
  $env:NODE_OPTIONS = "$previousCleanProNodeOptions --test-isolation=none".Trim()
  pnpm test
} finally {
  $env:NODE_OPTIONS = $previousCleanProNodeOptions
}
```

## Evidencias

Capturas tomadas por el desarrollador durante las pruebas en un dispositivo Android físico.

### Preferencias con MMKV

| Configuración | Modo normal |
| :---: | :---: |
| <img src="screenshots/week07-01-settings.png" alt="Configuración del orden, el modo de vista y la cantidad por página" width="240"> | <img src="screenshots/week07-02-normal-mode.png" alt="Catálogo en modo normal con imágenes y descripciones" width="240"> |
| Orden por precio descendente y 20 servicios por página. | Tarjetas con imagen, descripción, precio y duración. |

| Modo compacto | Paginación |
| :---: | :---: |
| <img src="screenshots/week07-03-compact-mode.png" alt="Catálogo en modo compacto con nombres y precios" width="240"> | <img src="screenshots/week07-04-pagination.png" alt="Segunda página del catálogo con los últimos servicios" width="240"> |
| Tarjetas con nombre, precio y botón de favoritos. | La segunda página muestra los últimos servicios y permite volver a la anterior. |

### Catálogo offline con AsyncStorage

| Catálogo guardado | Detalle durante la prueba offline |
| :---: | :---: |
| <img src="screenshots/week07-05-offline-catalog.png" alt="Catálogo con aviso sin conexión, fecha y botón de reintento" width="240"> | <img src="screenshots/week07-06-offline-detail.png" alt="Detalle del servicio de limpieza de restaurantes y cocinas" width="240"> |
| Aviso sin conexión con la fecha de descarga y el botón de reintento. | Detalle de un servicio consultado durante la prueba sin conexión a la API. |

### Almacenamiento seguro con SecureStore

| PIN configurado | PIN eliminado |
| :---: | :---: |
| <img src="screenshots/week07-07-secure-pin.png" alt="PIN configurado y entrada de cuatro dígitos enmascarada" width="240"> | <img src="screenshots/week07-08-pin-deleted.png" alt="Confirmación de eliminación y estado PIN sin configurar" width="240"> |
| Estado del PIN y campo de entrada enmascarado. | Confirmación de eliminación y estado **PIN sin configurar**. |

## Limitaciones actuales

- El catálogo offline refleja la última información guardada. Para usarlo, primero debe existir una descarga válida.
- Las imágenes remotas dependen de la disponibilidad de la URL o de la caché de imágenes del dispositivo. CleanPro guarda los datos del catálogo y sus URL, y muestra **Sin imagen** si falla la carga.
- Crear y editar servicios requiere conexión con la API. Las escrituras fallidas se reintentan manualmente desde el formulario.
- El PIN tiene un propósito académico. El cliente de desarrollo necesita acceso a Metro para cargar el código durante la ejecución documentada.

## Referencias

- [Material oficial de la semana 07](https://raw.githubusercontent.com/ergrato-dev/bc-reactnative/main/bootcamp/week-07-persistencia_local/README.md), [proyecto integrador](https://raw.githubusercontent.com/ergrato-dev/bc-reactnative/main/bootcamp/week-07-persistencia_local/3-proyecto/README.md) y [rúbrica de evaluación](https://raw.githubusercontent.com/ergrato-dev/bc-reactnative/main/bootcamp/week-07-persistencia_local/rubrica-evaluacion.md).
- [React Native MMKV v4.3.2](https://github.com/margelo/react-native-mmkv/tree/v4.3.2)
- [React Native AsyncStorage](https://github.com/react-native-async-storage/async-storage)
- [Expo SecureStore en SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/)
- [TanStack Query y modos de red](https://tanstack.com/query/latest/docs/framework/react/guides/network-mode)
- [Expo Development Builds](https://docs.expo.dev/develop/development-builds/introduction/) y [Expo CLI](https://docs.expo.dev/more/expo-cli/)
- [Configuración de EAS Build](https://docs.expo.dev/build/setup/) y [referencia de EAS CLI](https://docs.expo.dev/eas/cli/)
