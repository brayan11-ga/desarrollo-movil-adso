# CleanPro

CleanPro es una aplicación móvil de ejemplo para consultar servicios de una empresa de limpieza. Esta entrega integra la lista virtualizada y la búsqueda de la semana 2 sobre la pantalla existente.

## Dominio

Empresa de limpieza residencial y comercial. El catálogo muestra servicios, categorías, descripciones, precios estimados en pesos colombianos y duración aproximada.

## Funcionalidades

- Catálogo de 12 servicios ficticios en una lista `FlatList`.
- Búsqueda inmediata por nombre, descripción y categoría.
- Búsqueda sin distinguir mayúsculas ni tildes.
- Botón para limpiar la consulta y restaurar todos los servicios.
- Mensaje personalizado cuando no hay coincidencias.
- Ajuste de pantalla para el teclado y opción de cerrarlo al enviar o desplazar la lista.
- Tarjetas reutilizables con categoría, descripción, precio estimado y duración.

## Tecnologías

- Expo SDK 58 (`expo` `58.1.0`)
- React y React DOM `19.3.0`
- React Native `0.88.1` y React Native Web `0.21.4`
- TypeScript `6.0.3` con modo estricto
- `pnpm` como gestor de paquetes

## Instalación y ejecución

Desde la carpeta que contiene `package.json` (raíz de este proyecto):

```bash
pnpm install --frozen-lockfile
pnpm exec expo start --go --lan
```

En Android, escanea el QR con una versión de Expo Go compatible con SDK 58 y conecta el teléfono y el equipo a la misma red. Si ya tienes un emulador Android abierto, pulsa `a` en la terminal. También puedes usar `pnpm android`, `pnpm ios` (requiere macOS y Xcode) o `pnpm web`.

## Pantalla y decisiones de diseño

La pantalla principal retoma la identidad azul de la semana 1 con el logotipo original de CleanPro, un encabezado azul suave, títulos en azul profundo y tarjetas blancas. El encabezado de bienvenida, el buscador y el contador de resultados están en la cabecera de `FlatList` y se desplazan junto con el catálogo. Los colores, tamaños de texto y espacios reutilizables viven en `src/theme/index.ts`.

El catálogo usa datos locales fijos, así que la pantalla no ofrece recarga de datos.

## Comprobación de semana 2

- [x] `FlatList` con 12 servicios y `keyExtractor` basado en `id`.
- [x] `renderItem`, separador y mensaje vacío personalizado.
- [x] Búsqueda en tiempo real por nombre, descripción y categoría.
- [x] Consulta insensible a mayúsculas y tildes, con control para limpiarla.
- [x] `ItemCard` muestra más de tres campos relevantes.
- [x] `KeyboardAvoidingView` con comportamiento según plataforma.
- [x] `useMemo` para filtrar y `useCallback` para renderizar tarjetas, separador y estado vacío.
- [x] Tipos explícitos y configuración TypeScript estricta; sin `any` añadido.
- [x] Tema centralizado con `COLORS`, `TYPOGRAPHY` y `SPACING`.

## Capturas de evidencia

Estas capturas documentan la entrega original de la semana 2. Las capturas del rediseño en un dispositivo o emulador quedan pendientes.

1. Pantalla inicial con el catálogo. [Lista de servicios](evidencias/lista-servicios.png)
2. Consulta escrita y resultados filtrados. [Búsqueda](evidencias/busqueda.png)
3. Consulta sin coincidencias y mensaje vacío. [Sin resultados](evidencias/sin-resultados.png)
