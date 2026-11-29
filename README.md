# CleanPro — Semana 05

## Descripción

Catálogo remoto de servicios de limpieza residencial y comercial con favoritos persistentes y un formulario de creación.

## Objetivos de aprendizaje

- Consumir MockAPI con Axios y gestionar consultas con TanStack Query.
- Distinguir carga, error, datos disponibles, reintento y actualización manual.
- Crear un servicio con el formulario de estado local e invalidar el catálogo tras guardar.

## Funcionalidades

- Catálogo remoto con búsqueda y actualización al deslizar. Detalle consultado por ID.
- Formulario de creación con `useState`, validación local y estado de envío.
- Favoritos persistentes compatibles con los IDs del catálogo local histórico.

## Tecnologías

Expo 58.0.17, React Native 0.88.0, React 19.3.0, TypeScript 6.0.3, Axios 1.21.0, TanStack Query 5.106.1, Zustand 5.0.16, AsyncStorage 2.2.0 y React Navigation Native 7.5.1.

## Arquitectura del proyecto

```text
App.tsx          Proveedor de consultas e hidratación
src/services/    Cliente Axios y operaciones sobre servicios
src/hooks/       Consulta del catálogo, detalle y creación
src/screens/     Catálogo, detalle, favoritos y formulario
src/navigation/  Rutas tipadas y contador de favoritos
src/components/  Tarjetas, imagen y estados de consulta
src/stores/      Favoritos persistentes
src/data/        Catálogo local histórico
src/utils/       Resolución compartida de favoritos
tests/           Persistencia y coherencia del contador
```

## Instalación

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

Ejecuta `pnpm start` y abre el proyecto en Expo Go compatible con SDK 58. Para Android por USB, también puedes usar `pnpm android`. La API del catálogo requiere conexión.

## Decisiones técnicas

TanStack Query comparte la consulta del catálogo y distingue las consultas de detalle por ID. Una creación exitosa invalida las consultas bajo `services`. El contador observa la caché sin iniciar una petición adicional y usa la misma resolución que Favoritos. Conserva los servicios históricos y los últimos datos disponibles. El marco define la proporción de las imágenes y su contenido ocupa todo el espacio con `cover`.

## Pruebas

```powershell
pnpm typecheck
pnpm test
pnpm exec expo install --check
git diff --check
```

Las pruebas de Node sustituyen AsyncStorage y resuelven favoritos con catálogos en memoria. Las verificaciones automatizadas no ejecutan mutaciones de MockAPI.

La instalación con lockfile, TypeScript, Git y las 12 pruebas pasaron. Expo devolvió siete recomendaciones de actualización. En Android se comprobó cargar el catálogo remoto, abrir el detalle y acceder al formulario.

## Evidencias

Capturas actuales en Android con Expo Go 58.0.5.

- [Catálogo remoto](screenshots/05-catalogo-remoto-android.png) con los servicios consultados.
- [Detalle](screenshots/06-detalle-android.png) con la imagen ocupando el marco.
- [Nuevo servicio](screenshots/07-nuevo-servicio-android.png) con los campos de creación.

Las capturas `01` a `04` son evidencias históricas de la semana anterior.

## Limitaciones conocidas

Expo recomienda Expo ~58.1.0, Expo Asset ~58.0.21, Expo Font ~58.0.12, Expo StatusBar ~58.0.5, React Native 0.88.1, Safe Area Context ~5.11.1 y Screens ~4.30.1. El catálogo y las imágenes remotos dependen de la disponibilidad del servidor.

## Autor

Brayan David García Vera.<br>
Tecnólogo en Análisis y Desarrollo de Software — SENA.<br>
[GitHub](https://github.com/brayan11-ga)
