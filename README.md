# CleanPro — Semana 07

## Descripción

Catálogo de limpieza residencial y comercial con preferencias persistentes, navegación por páginas y respaldo local de servicios.

## Objetivos de aprendizaje

- Guardar preferencias del catálogo con MMKV.
- Usar SecureStore para un PIN operativo ficticio.
- Recuperar catálogo y detalle ante fallos de conexión y distinguirlos de respuestas HTTP.

## Funcionalidades

- Orden por nombre o precio, modo compacto y páginas de 5, 10 o 20 servicios.
- Copia local del catálogo con fecha de descarga y reintento de conexión.
- Favoritos persistentes, contador de servicios resolubles y formularios de creación y edición.
- Estado del PIN operativo y gestión local del valor en Android.

## Tecnologías

Expo 58.0.17, Expo Dev Client 58.0.22, React Native 0.88.0, React 19.3.0 y TypeScript 6.0.3. MMKV 4.3.2 con Nitro Modules 0.37.2, Expo SecureStore 58.0.3 y AsyncStorage 2.2.0. TanStack Query 5.106.1, Axios 1.21.0, Zustand 5.0.16, React Hook Form 7.72.1 y Zod 4.4.3.

## Arquitectura del proyecto

```text
App.tsx          Cliente de consultas e hidratación
src/components/  Formularios, imágenes, tarjetas y estados
src/screens/     Catálogo, detalle, favoritos, configuración y formularios
src/hooks/       Consultas, mutaciones, preferencias y PIN
src/services/    API, reglas del catálogo y sincronización de la caché
src/storage/     MMKV, SecureStore y respaldo de servicios
src/stores/      Favoritos persistentes
src/navigation/  Pestañas y rutas tipadas
src/utils/       Resolución compartida de favoritos
tests/           Preferencias, formularios, seguridad, consultas y caché
```

## Instalación

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

Usa Node 24 y pnpm 12. Instala el [APK de desarrollo existente](https://expo.dev/accounts/brayan-11ga/projects/proyecto-empresa-limpieza/builds/cf23c0a2-c350-4935-9e1c-98bb2e60a384) en Android. Con ADB y un dispositivo autorizado, puedes instalar el archivo descargado con `adb install -r .\CleanPro-development.apk`, usando el nombre real del archivo.

```powershell
pnpm exec expo start --dev-client --lan
```

Abre el proyecto desde el cliente CleanPro instalado. MMKV requiere los módulos nativos del development build.

### EAS Build

El APK enlazado se generó con el perfil `development` de `eas.json` mediante `eas build --platform android --profile development`. El perfil genera un APK de distribución interna para `com.brayan11ga.cleanpro`. El enlace corresponde al build existente. Las correcciones de esta revisión se sirven desde Metro y no implican otra compilación.

## Decisiones técnicas

**MMKV.** `cleanpro-preferences` mantiene el orden, el modo compacto y el tamaño de página. La búsqueda y los cambios de preferencias reinician la paginación. El catálogo limita la página al rango disponible.

**SecureStore.** El PIN operativo ficticio se guarda de forma local. La interfaz indica si está configurado y usa un campo de entrada protegido. El PIN sirve como ejercicio de almacenamiento seguro.

**AsyncStorage.** `cleanpro-services-cache` guarda el catálogo completo validado y la fecha de descarga. Un fallo de conexión permite leer el respaldo. Un 404 confirmado retira el servicio de la copia y un error HTTP conserva los últimos datos en memoria con un aviso y opción de reintento. El contador de favoritos observa el mismo catálogo que la pestaña y resuelve también los favoritos históricos.

**Formularios e imágenes.** `ServiceForm` conserva el ajuste nativo al teclado y la validación compartida. `ServiceImage` usa un marco responsivo y muestra el placeholder cuando falla la URI.

## Pruebas

```powershell
pnpm typecheck
pnpm test
pnpm exec expo install --check
git diff --check
```

La instalación con lockfile, TypeScript, Git y las 54 pruebas pasaron. Se conservaron las 48 originales y se añadieron seis regresiones del contador y de datos visibles ante un error. Las pruebas de mutaciones, fallos HTTP y conectividad utilizan sustitutos controlados.

En Android, el cliente instalado cargó el código desde Metro. Tras reiniciar CleanPro se comprobó la recuperación del orden, del modo compacto y del tamaño de página, además del avance a la segunda página.

Con la app abierta se comprobó la lectura del catálogo guardado y de un detalle sin conexión. La comprobación de Expo devolvió siete recomendaciones de actualización.

## Evidencias

Capturas actuales en Android con el cliente de desarrollo instalado.

- [Configuración](screenshots/week07-09-configuracion-android.png) con las preferencias disponibles.
- [Estado del PIN](screenshots/week07-10-estado-pin-android.png) con el indicador de configuración.
- [Orden persistido](screenshots/week07-11-orden-persistido-android.png) después de reiniciar CleanPro.
- [Modo compacto](screenshots/week07-12-catalogo-compacto-android.png) con el catálogo ordenado por precio.
- [Paginación](screenshots/week07-13-paginacion-android.png) en la segunda página.
- [Catálogo offline](screenshots/week07-14-catalogo-offline-android.png) con el aviso de respaldo y la fecha de descarga.
- [Detalle offline](screenshots/week07-15-detalle-offline-android.png) abierto desde el catálogo guardado.

Evidencias históricas de [configuración](screenshots/week07-01-settings.png), [modo compacto](screenshots/week07-03-compact-mode.png), [paginación](screenshots/week07-04-pagination.png), [catálogo offline](screenshots/week07-05-offline-catalog.png) y [detalle offline](screenshots/week07-06-offline-detail.png).

## Limitaciones conocidas

El catálogo offline requiere una descarga válida anterior. El cliente de desarrollo necesita acceso a Metro para arrancar y cargar el código de la aplicación. Una vez iniciada, la app puede consultar el respaldo aunque se corte Internet. La caché guarda datos de servicios. Las fotos remotas dependen de su disponibilidad y pueden caer al placeholder.

Expo recomienda Expo ~58.1.0, Expo Asset ~58.0.21, Expo Font ~58.0.12, Expo StatusBar ~58.0.5, React Native 0.88.1, Safe Area Context ~5.11.1 y Screens ~4.30.1. Se conservaron las versiones del cliente instalado.

## Autor

Brayan David García Vera.<br>
Tecnólogo en Análisis y Desarrollo de Software — SENA.<br>
[GitHub](https://github.com/brayan11-ga)
