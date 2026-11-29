# CleanPro — Semana 04

## Descripción

Catálogo de limpieza residencial y comercial con favoritos compartidos y persistentes en el dispositivo.

## Objetivos de aprendizaje

- Gestionar estado global con Zustand.
- Persistir únicamente los IDs de favoritos mediante AsyncStorage.
- Coordinar la hidratación con la lista de favoritos y su contador.

## Funcionalidades

- Catálogo local con búsqueda, detalle y navegación por pestañas.
- Alta y baja de favoritos desde las tarjetas y el detalle.
- Recuperación de favoritos al iniciar, contador de servicios disponibles y reintento si falla la lectura.

## Tecnologías

Expo 58.0.23, React Native 0.88.1, React 19.3.0, TypeScript 6.0.3, Zustand 5.0.16, AsyncStorage 2.2.0, React Navigation Native 7.5.1, Bottom Tabs 7.21.0 y Native Stack 7.21.0.

## Arquitectura del proyecto

```text
App.tsx          Control de hidratación y entrada a navegación
src/stores/      Estado global y persistencia de IDs
src/navigation/  Pestañas, rutas tipadas y contador
src/screens/     Catálogo, detalle y favoritos
src/components/  Tarjetas y acción de favorito
src/data/        Catálogo local
src/theme/       Estilos compartidos
tests/           Store real con AsyncStorage simulado
```

## Instalación

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

Ejecuta `pnpm start` y abre el proyecto con Expo Go compatible con SDK 58. Para Android conectado por USB, también puedes usar `pnpm android`.

## Decisiones técnicas

Zustand persiste solo `favoriteIds` con la clave `cleanpro-favorites`. El inicio distingue `loading`, `ready` y `error`. Si falla la lectura, Reintentar vuelve a leer y conserva el contenido guardado, incluso ante JSON inválido. El contador y Favoritos resuelven los IDs contra el catálogo local. La lista se actualiza con el arreglo derivado que recibe en `data`.

## Pruebas

```powershell
pnpm typecheck
pnpm test
pnpm exec expo install --check
git diff --check
```

TypeScript, Git y las ocho pruebas de Node pasaron. Las pruebas cubren alta, baja, duplicados, inmutabilidad, IDs persistidos, reinicio, lectura diferida, fallos, reintento y suscripción al total. La comprobación de Expo devolvió recomendaciones de versiones.

En Microsoft Edge se comprobó agregar un favorito y recuperarlo después de recargar la página.

## Evidencias

Capturas web en Microsoft Edge.

- [Favoritos y contador](screenshots/05-favoritos-badge-web.png) tras guardar un servicio.
- [Persistencia](screenshots/06-persistencia-reinicio-web.png) después de recargar la página y volver a Favoritos.

Capturas históricas de [Inicio](screenshots/01-home-tabs.png), [Detalle](screenshots/02-detalle-favorito.png), [Favoritos y contador](screenshots/03-favoritos-badge.png) y [persistencia](screenshots/04-persistencia-asyncstorage.png).

## Limitaciones conocidas

Expo recomienda Expo ~58.1.0, Expo Font ~58.0.12 y Expo StatusBar ~58.0.5. El lockfile conserva las versiones fijadas. En Expo Go 58.0.5, el entorno de React Native mostró `TypeError: property is not writable` antes de renderizar la aplicación. Queda pendiente comprobar favoritos y persistencia en un cliente Android que pueda iniciar el proyecto. El fallo de lectura se reprodujo con AsyncStorage simulado.

## Autor

Brayan David García Vera.<br>
Tecnólogo en Análisis y Desarrollo de Software — SENA.<br>
[GitHub](https://github.com/brayan11-ga)
