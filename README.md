# CleanPro

CleanPro es una aplicación móvil de ejemplo para consultar servicios de una empresa de limpieza residencial y comercial. Esta entrega amplía el catálogo y la búsqueda de la Semana 2 mediante navegación entre pantallas, visualización de detalles y gestión de servicios favoritos.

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
- Gestión de servicios favoritos mediante un contexto compartido.

## Tecnologías

- Expo SDK 58 (`expo` `58.0.17`, `expo-font` `58.0.9` y `expo-status-bar` `58.0.4`)
- React y React DOM `19.3.0`
- React Native `0.88.0` y React Native Web `0.21.4`
- TypeScript `6.0.3` en modo estricto
- React Navigation Native `7.5.1`, Bottom Tabs y Native Stack `7.21.0`
- Ionicons mediante `@expo/vector-icons` `15.1.1`
- `pnpm`

## Instalación y ejecución

Desde la raíz del proyecto, ejecuta:

```bash
pnpm install --frozen-lockfile
pnpm exec expo start --go --lan
```

Escanea el QR con una versión de Expo Go compatible con SDK 58 desde un teléfono conectado a la misma red. Si ya tienes un emulador Android abierto, pulsa `a` en la terminal. También puedes utilizar `pnpm android`, `pnpm ios` (requiere macOS y Xcode) o `pnpm web`.

## Navegación

La aplicación utiliza dos niveles de navegación:

- **Bottom Tabs:** permite cambiar entre Inicio y Favoritos.
- **Native Stack:** permite navegar desde el catálogo hasta el detalle de un servicio.

La navegación se encuentra tipada mediante `RootTabParamList` y `HomeStackParamList`, evitando el uso innecesario de `any`.

## Pantallas

### Inicio

Presenta el catálogo de servicios y la búsqueda. Cada servicio permite acceder a su pantalla de detalle.

### Detalle del servicio

Muestra la información del servicio seleccionado y recibe su identificador y nombre mediante parámetros tipados.

### Favoritos

Permite consultar y gestionar los servicios favoritos mediante el contexto compartido `FavoritesContext`.

## Diseño y estructura

La interfaz retoma la identidad azul de CleanPro con el logotipo original, fondo azul claro, títulos en azul profundo y tarjetas blancas. Inicio reúne el encabezado de marca, el buscador y el contador de resultados dentro de `FlatList`. Los colores, tamaños de texto y espacios reutilizables se centralizan en `src/theme/index.ts`.

La barra inferior utiliza un indicador azul suave para la pestaña activa y alterna iconos rellenos y de contorno. El encabezado del detalle conserva el regreso del Native Stack en azul principal. En Inicio, el encabezado de marca es el único visible.

El detalle presenta una foto redondeada, la categoría y una tarjeta con precio estimado y duración. El botón de favoritos cambia de color e icono según el contexto. Favoritos reutiliza las tarjetas del catálogo y muestra un corazón con el mensaje de ayuda cuando la lista está vacía.

El catálogo utiliza datos locales de prueba y no requiere conexión a una API externa.

Estructura principal:

```text
src/
├── components/
├── context/
├── data/
├── navigation/
├── screens/
└── theme/

screenshots/
├── home.png
├── detail.png
└── favorites.png

App.tsx
README.md
```

## Comprobación de la Semana 3

- [x] Navegación por pestañas entre Inicio y Favoritos.
- [x] Navegación Stack desde el listado hasta el detalle.
- [x] Envío de parámetros `id` y `name`.
- [x] Tipos `RootTabParamList` y `HomeStackParamList`.
- [x] Contexto compartido para gestionar favoritos.
- [x] Integración con el catálogo y la búsqueda de la Semana 2.

## Capturas de evidencia

Las capturas en `screenshots/` documentan la entrega original con la identidad verde, previa al rediseño. Las capturas actualizadas en dispositivo o emulador quedan pendientes.

### Inicio

![Pantalla de Inicio](screenshots/home.png)

### Detalle del servicio

![Detalle del servicio](screenshots/detail.png)

### Favoritos

![Pantalla de Favoritos](screenshots/favorites.png)
