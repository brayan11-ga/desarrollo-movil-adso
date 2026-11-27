# CleanPro

CleanPro es una aplicación móvil de ejemplo para consultar servicios de una empresa de limpieza residencial y comercial. La Semana 04 conserva el catálogo, la búsqueda y la navegación existentes, y centraliza los favoritos en Zustand con persistencia local.

## Dominio

Empresa de limpieza residencial y comercial. El catálogo presenta servicios ficticios con categorías, descripciones, precios estimados en pesos colombianos y duración aproximada.

## Funcionalidades

- Catálogo de 12 servicios mediante `FlatList`.
- Búsqueda por nombre, descripción y categoría, sin distinguir mayúsculas ni tildes.
- Limpieza de la consulta y mensaje personalizado cuando no hay resultados.
- Ajuste de pantalla para el teclado.
- Tarjetas reutilizables con información de los servicios.
- Navegación por pestañas entre Inicio y Favoritos.
- Navegación Stack desde el catálogo hasta el detalle de un servicio.
- Envío de `id` y `name` mediante parámetros de navegación tipados.
- Agregar y quitar favoritos desde las tarjetas o el detalle.
- Estado global de favoritos con Zustand y persistencia con AsyncStorage.
- Badge en la pestaña Favoritos que cuenta los servicios guardados que siguen en el catálogo. Se oculta cuando el total es cero.
- Pantalla de carga con la marca CleanPro mientras se recuperan los favoritos.

## Tecnologías

- Expo SDK 58 (`expo` `58.0.23`)
- React `19.3.0`
- React Native `0.88.1` y React Native Web `0.21.4`
- TypeScript `6.0.3`
- React Navigation `7.5.1`, Bottom Tabs y Native Stack `7.21.0`
- Zustand `5.0.16`
- AsyncStorage `2.2.0`
- `@expo/vector-icons` `15.1.1` (Ionicons)
- `pnpm`

## Instalación y ejecución

Desde la raíz del proyecto, ejecuta:

```bash
pnpm install --frozen-lockfile
pnpm exec expo start --go --lan
```

En Android, conecta el teléfono y el equipo a la misma red y escanea el QR con Expo Go compatible con SDK 58. También puedes pulsar `a` con un emulador Android abierto. Para ejecutar en el navegador, usa `pnpm web`. [Versiones de Expo Go](https://expo.dev/go)

## Navegación

La aplicación utiliza dos niveles de navegación:

- **Bottom Tabs:** permite cambiar entre Inicio y Favoritos.
- **Native Stack:** permite navegar desde el catálogo hasta el detalle de un servicio.

La navegación se encuentra tipada mediante `RootTabParamList` y `HomeStackParamList`. Desde Favoritos se abre el mismo detalle dentro del Stack de Inicio.

## Pantallas

### Inicio

Presenta el catálogo de servicios y la búsqueda. Cada servicio permite acceder a su pantalla de detalle. El corazón de cada tarjeta agrega o quita el favorito sin abrir el detalle.

### Detalle del servicio

Muestra la información del servicio seleccionado y recibe su identificador y nombre mediante parámetros tipados. Su botón permite agregar o quitar el favorito y refleja los cambios del estado global.

### Favoritos

Obtiene los identificadores desde Zustand y resuelve los servicios contra el catálogo existente. Permite quitar un favorito desde la tarjeta o abrir su detalle.

## Estado global y persistencia

`src/stores/favoritesStore.ts` es la única fuente de favoritos. Usa `create<FavoritesStore>()`, el estado `favoriteIds: string[]` y las acciones inmutables `addFavorite(id)` y `removeFavorite(id)`. Agregar un ID existente no lo duplica.

El middleware `persist` utiliza `createJSONStorage(() => AsyncStorage)` y la clave `cleanpro-favorites`. `partialize` guarda únicamente `favoriteIds`; los datos completos del catálogo, las acciones y el estado de hidratación no se almacenan.

El indicador `_hasHydrated` inicia en `false`. Cuando `onRehydrateStorage` recibe el estado recuperado, llama a `setHasHydrated(true)`. `App.tsx` espera ese indicador para montar la navegación. Mientras tanto muestra el logotipo, el lema y el mensaje «Cargando favoritos…». Si la lectura falla antes de que el callback reciba el estado, la pantalla de carga puede permanecer visible.

Las pantallas seleccionan únicamente los IDs, las acciones o el booleano que necesitan. `ItemCard` recibe el estado y el callback desde su pantalla. `RootNavigator` filtra el catálogo con `favoriteIds` y usa la longitud del resultado para actualizar `tabBarBadge`.

## Diseño y estructura

La interfaz usa la identidad azul de CleanPro, con encabezados azul claro, texto azul profundo y tarjetas blancas. Los colores, tamaños de texto y espacios se centralizan en `src/theme/index.ts`. El logotipo y los iconos de aplicación se reutilizan desde `assets/branding/`.

Las pestañas muestran iconos rellenos y fondo azul suave en la opción activa. Favoritos tiene un badge azul con texto blanco. Los corazones de las tarjetas tienen una zona táctil de 48 × 48 dp y un icono que cambia de contorno a relleno al guardar un servicio. El botón del detalle refleja el mismo estado.

El catálogo utiliza datos locales de prueba y no requiere conexión a una API externa.

Estructura principal:

```text
src/
├── components/
├── data/
├── navigation/
├── screens/
├── stores/
├── theme/
└── types/


App.tsx
README.md
```

## Verificación de la Semana 04

```bash
pnpm typecheck
pnpm exec tsc --noEmit
pnpm test
pnpm exec expo install --check
```

El script `pnpm test` ejecuta `node --test tests/*.test.cjs`. El patrón no encuentra archivos en la rama y el comando informa cero pruebas. La verificación de persistencia nativa se realiza con el procedimiento manual en Android.

### Comprobación manual en Android

1. Ejecuta `pnpm exec expo start --go --lan` y abre el proyecto con Expo Go compatible con SDK 58 en un dispositivo o emulador Android.
2. Comprueba la búsqueda por nombre, categoría y descripción, incluidas tildes y limpieza de consulta.
3. Pulsa el corazón de dos tarjetas. Confirma que no se abre el detalle, que los corazones cambian y que el badge indica `2`.
4. Abre Favoritos. Comprueba los mismos dos servicios y abre uno de sus detalles. Verifica nombre, imagen, precio y duración.
5. Quita y vuelve a agregar ese favorito desde el detalle. Confirma que la lista, las tarjetas y el badge se sincronizan.
6. Cierra completamente la aplicación desde aplicaciones recientes o mediante «Forzar detención». No borres sus datos ni la reinstales.
7. Abre nuevamente el proyecto. Confirma que los favoritos, corazones y badge se restauran sin mostrar temporalmente un estado vacío.
8. Quita todos los favoritos. Comprueba el mensaje vacío y que el badge desaparece. Repite el cierre completo y la apertura; debe continuar vacío.
9. Comprueba el botón Atrás de Android y el regreso entre las pestañas y el detalle.

Estas comprobaciones manuales quedan pendientes hasta ejecutarse en un dispositivo físico o emulador.

## Capturas de evidencia

Las capturas de `screenshots/` documentan la Semana 04 antes del rediseño azul. Las capturas actualizadas quedan pendientes.

### 01 — Pantalla principal

![Pantalla de Inicio](screenshots/01-home-tabs.png)

### 02 — Detalle de servicio

![Detalle del servicio](screenshots/02-detalle-favorito.png)

### 03 — Favoritos y badge

![Pantalla de Favoritos](screenshots/03-favoritos-badge.png)

### 04 — Persistencia

![Persistencia al Cerrar la App](screenshots/04-persistencia-asyncstorage.png)
