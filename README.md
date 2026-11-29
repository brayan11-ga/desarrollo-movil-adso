# CleanPro — Semana 02

## Descripción

Catálogo de servicios de limpieza residencial y comercial con búsqueda sobre doce servicios locales.

## Objetivos de aprendizaje

- Renderizar una lista virtualizada con `FlatList` y claves estables.
- Filtrar datos locales mediante una búsqueda normalizada.
- Coordinar el campo, el teclado, el contador y el estado vacío.

## Funcionalidades

- Catálogo con tarjetas ilustradas, precios y duración.
- Búsqueda por nombre, descripción o categoría con contador de coincidencias.
- Botón para limpiar el campo y mensaje cuando no se encuentran servicios.

## Tecnologías

Expo 58.1.0, React Native 0.88.1, React 19.3.0, Expo StatusBar 58.0.5 y TypeScript 6.0.3.

## Arquitectura del proyecto

```text
App.tsx          Punto de entrada
src/screens/     Catálogo, búsqueda y estados de lista
src/components/  Presentación de cada servicio
src/data/        Catálogo local
src/theme/       Colores compartidos
src/types/       Tipo Service
assets/          Marca e imágenes
```

## Instalación

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

Ejecuta `pnpm start` y abre el proyecto con Expo Go compatible con SDK 58. Para Android conectado por USB, también puedes usar `pnpm android`.

## Decisiones técnicas

`useMemo` recalcula el catálogo filtrado cuando cambia el campo. La normalización elimina tildes y convierte el texto a minúsculas. `useCallback` estabiliza el renderizador de tarjetas. `FlatList` identifica filas por el ID del servicio y gestiona el teclado al desplazar el catálogo.

## Pruebas

```powershell
pnpm exec tsc --noEmit
pnpm exec expo install --check
git diff --check
```

Las tres comprobaciones pasaron con la instalación del lockfile. Esta semana no incluye script de pruebas automatizadas.

En Android, `DESINFECCION` mostró dos coincidencias. Limpiar restauró los doce servicios y `zzzzzz` mostró el estado vacío.

## Evidencias

Capturas actuales en Android con Expo Go 58.0.5.

- [Catálogo](screenshots/01-catalogo-android.png) con los doce servicios disponibles.
- [Búsqueda](screenshots/02-busqueda-android.png) con dos coincidencias para un término en mayúsculas y sin tilde.
- [Estado vacío](screenshots/03-estado-vacio-android.png) tras una búsqueda sin coincidencias.

Las [capturas históricas](evidencias/) registran el catálogo, la búsqueda y el estado vacío en una revisión anterior.

## Limitaciones conocidas

La búsqueda opera sobre el catálogo incluido con la aplicación.

## Autor

Brayan David García Vera.<br>
Tecnólogo en Análisis y Desarrollo de Software — SENA.<br>
[GitHub](https://github.com/brayan11-ga)
