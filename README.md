# CleanPro — Semana 03

## Descripción

Catálogo de servicios de limpieza residencial y comercial con navegación a detalle y una lista de favoritos durante la sesión.

## Objetivos de aprendizaje

- Configurar Bottom Tabs y Native Stack dentro de `NavigationContainer`.
- Tipar los parámetros de navegación y abrir cada detalle por ID.
- Compartir favoritos entre pantallas mediante Context API.

## Funcionalidades

- Catálogo local con búsqueda por nombre, descripción y categoría.
- Pestañas Inicio y Favoritos. Inicio incluye una pila con catálogo y detalle.
- Alta y baja de favoritos desde el detalle y acceso al detalle desde Favoritos.

## Tecnologías

Expo 58.0.17, React Native 0.88.0, React 19.3.0, TypeScript 6.0.3, React Navigation Native 7.5.1, Bottom Tabs 7.21.0 y Native Stack 7.21.0.

## Arquitectura del proyecto

```text
App.tsx          Proveedores y contenedor de navegación
src/navigation/  Pestañas, pila y parámetros tipados
src/screens/     Inicio, detalle y favoritos
src/context/     Estado compartido de favoritos
src/components/  Tarjetas de servicio
src/data/        Catálogo local
src/theme/       Estilos compartidos
```

## Instalación

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

Ejecuta `pnpm start` y abre el proyecto con Expo Go compatible con SDK 58. `pnpm android` abre Expo Go en un Android accesible por ADB.

## Decisiones técnicas

La ruta de detalle recibe el ID tipado de un servicio. El detalle resuelve los datos en el catálogo. `FavoritesContext` actualiza los IDs a partir del estado anterior y agrega cada ID como máximo una vez. Favoritos deriva la lista de tarjetas del catálogo local.

## Pruebas

```powershell
pnpm exec tsc --noEmit
pnpm exec expo install --check
git diff --check
```

TypeScript y Git pasaron con la instalación del lockfile. En Android se comprobó abrir un detalle, agregar a favoritos, volver con Atrás, abrir el detalle desde Favoritos y retirarlo hasta ver el estado vacío. Esta semana no incluye un script de pruebas automatizadas.

## Evidencias

Capturas actuales en Android con Expo Go 58.0.5.

- [Inicio](screenshots/01-inicio-android.png) con el catálogo y las pestañas.
- [Detalle](screenshots/02-detalle-android.png) con los datos y la acción para agregar a favoritos.
- [Favoritos](screenshots/03-favoritos-android.png) con el servicio agregado en la sesión.

Evidencias históricas de [Inicio](screenshots/home.png), [Detalle](screenshots/detail.png) y [Favoritos](screenshots/favorites.png).

## Limitaciones conocidas

Los favoritos duran lo que dura la sesión. Expo recomienda Expo ~58.1.0, Expo Font ~58.0.12, Expo StatusBar ~58.0.5, React Native 0.88.1, Safe Area Context ~5.11.1 y Screens ~4.30.1. El lockfile conserva las versiones exactas de la rama.

## Autor

Brayan David García Vera.<br>
Tecnólogo en Análisis y Desarrollo de Software — SENA.<br>
[GitHub](https://github.com/brayan11-ga)
