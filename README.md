# CleanPro — Semana 06

## Descripción

Catálogo de limpieza residencial y comercial con formularios compartidos para crear y editar servicios remotos.

## Objetivos de aprendizaje

- Conectar `Controller` de React Hook Form con campos reutilizables.
- Validar entradas con Zod y transformar el precio en un entero antes de enviarlo.
- Precargar la edición y sincronizar detalle y catálogo después de guardar.

## Funcionalidades

- Catálogo remoto, detalle y favoritos persistentes.
- Creación y edición con errores por campo, estado de guardado y bloqueo de pulsaciones repetidas.
- Precarga por ID y conservación de los campos tras un fallo de guardado.

## Tecnologías

Expo 58.0.17, React Native 0.88.0, React 19.3.0, TypeScript 6.0.3, React Hook Form 7.72.1, Hookform Resolvers 5.4.0, Zod 4.4.3, TanStack Query 5.106.1, Axios 1.21.0 y Zustand 5.0.16.

## Arquitectura del proyecto

```text
App.tsx          Proveedor de consultas e hidratación
src/components/  FormField, ServiceForm, tarjetas e imágenes
src/schemas/     Validación y conversión de datos de formulario
src/screens/     Catálogo, detalle, favoritos, creación y edición
src/navigation/  Rutas tipadas y contador
src/hooks/       Consultas y mutaciones
src/services/    Cliente Axios y operaciones de API
src/stores/      Favoritos persistentes
src/utils/       Resolución compartida de favoritos
tests/           Esquema, edición, persistencia y badge
```

## Instalación

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

Ejecuta `pnpm start` y abre el proyecto en Expo Go compatible con SDK 58. También puedes usar `pnpm android` con un dispositivo por USB. La API del catálogo requiere conexión.

## Decisiones técnicas

`FormField` integra `Controller` con la entrada y su mensaje de validación. `ServiceForm` comparte los campos, el bloqueo de envíos y el ajuste de teclado. La edición precarga una vez por ID para conservar lo escrito ante consultas posteriores. La mutación actualiza las consultas de detalle y catálogo. El badge y Favoritos usan los mismos servicios resolubles, incluso si queda una respuesta previa en caché.

## Pruebas

```powershell
pnpm typecheck
pnpm test
pnpm exec expo install --check
git diff --check
```

La instalación con lockfile, TypeScript, Git y las 24 pruebas pasaron. El total incluye las 20 originales y cuatro regresiones del badge. Las mutaciones se prueban con sustitutos controlados de la API.

La comprobación de Expo devolvió siete recomendaciones de actualización.

## Evidencias

Capturas actuales en Android con Expo Go 58.0.5.

- [Creación](screenshots/week06-07-creacion-android.png) con el formulario inicial.
- [Validación](screenshots/week06-08-validacion-android.png) tras intentar enviar el formulario vacío.
- [Detalle](screenshots/week06-09-detalle-android.png) de un servicio del catálogo remoto.
- [Edición](screenshots/week06-10-edicion-android.png) con valores precargados. La comprobación terminó antes de guardar.

Las capturas `week06-01` a `week06-06` incluyen creación y edición guardadas en una ejecución anterior.

## Limitaciones conocidas

Expo recomienda Expo ~58.1.0, Expo Asset ~58.0.21, Expo Font ~58.0.12, Expo StatusBar ~58.0.5, React Native 0.88.1, Safe Area Context ~5.11.1 y Screens ~4.30.1. Crear y editar requieren conexión para guardar.

## Autor

Brayan David García Vera.<br>
Tecnólogo en Análisis y Desarrollo de Software — SENA.<br>
[GitHub](https://github.com/brayan11-ga)
