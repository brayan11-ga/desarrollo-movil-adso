
# CleanPro

![Logo CleanPro](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-08/assets/branding/logo.png)

**Tu espacio, impecable.**

Aplicación móvil de servicios de limpieza residencial y comercial, desarrollada como parte del proceso de formación en desarrollo de aplicaciones móviles del programa Análisis y Desarrollo de Software (ADSO) del SENA.

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white)
![Android](https://img.shields.io/badge/Plataforma-Android-3DDC84?logo=android&logoColor=white)

![Semanas](https://img.shields.io/badge/Semanas-8%2F18-0369A1)
![JWT](https://img.shields.io/badge/Autenticaci%C3%B3n-JWT-0369A1)

---

## Descripción

CleanPro es una aplicación móvil que permite consultar un catálogo de servicios de limpieza, buscar servicios, visualizar sus detalles, gestionar favoritos, crear y editar servicios y personalizar la experiencia de navegación.

La aplicación incorpora autenticación JWT, gestión de sesiones, almacenamiento seguro de tokens, navegación protegida y recuperación de información ante fallos de conectividad.

El proyecto se desarrolla de manera incremental, incorporando progresivamente herramientas, patrones de desarrollo y tecnologías del ecosistema de React Native.

Cada semana cuenta con una rama independiente que conserva su implementación, arquitectura, documentación y evidencias.

Actualmente, la versión más avanzada se encuentra en la rama [`week-08`](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-08).

## Objetivo del proyecto

Aplicar los fundamentos y herramientas del desarrollo móvil mediante la construcción progresiva de una aplicación funcional, organizada y mantenible.

Los principales objetivos son:

- Desarrollar interfaces móviles mediante componentes reutilizables.
- Implementar navegación entre pantallas.
- Gestionar estados locales y globales.
- Consumir servicios mediante API REST.
- Implementar formularios con validación de datos.
- Persistir información en el dispositivo.
- Recuperar información ante fallos de conectividad.
- Implementar autenticación JWT y gestión de sesiones.
- Proteger el acceso a pantallas privadas.
- Aplicar buenas prácticas de desarrollo, pruebas y documentación.

## Funcionalidades principales

### Autenticación y perfil

- Inicio de sesión mediante DummyJSON.
- Validación de credenciales con React Hook Form y Zod.
- Almacenamiento de access tokens y refresh tokens mediante SecureStore.
- Gestión del estado de autenticación con Zustand.
- Restauración de sesión al reiniciar la aplicación.
- Renovación automática de tokens mediante interceptores de Axios.
- Coordinación de solicitudes simultáneas durante la renovación.
- Navegación condicional entre rutas públicas y privadas.
- Perfil con avatar, nombre, usuario y correo electrónico.
- Cierre de sesión con confirmación.
- Eliminación del historial de navegación privado al cerrar sesión.
- Manejo de errores de conexión y almacenamiento.
- Adaptación de formularios al teclado.

### Catálogo de servicios

- Consulta de servicios de limpieza residencial y comercial.
- Imágenes, descripciones, categorías, precios y duración.
- Búsqueda por nombre, descripción y categoría.
- Consulta del detalle de cada servicio.
- Actualización manual del catálogo.

### Favoritos

- Agregar y eliminar servicios favoritos.
- Sincronización del estado entre pantallas.
- Contador dinámico de favoritos disponibles.
- Persistencia mediante AsyncStorage.
- Hidratación del estado y recuperación ante errores.

### Gestión de servicios

- Consumo de una API REST mediante Axios.
- Gestión de consultas y mutaciones con TanStack Query.
- Creación y edición de servicios.
- Formularios reutilizables.
- Validación mediante React Hook Form y Zod.
- Manejo de estados de carga, guardado y error.

### Personalización

- Ordenamiento por nombre y precio.
- Modo de visualización normal y compacto.
- Paginación local de 5, 10 o 20 servicios.
- Persistencia de preferencias mediante MMKV.

### Almacenamiento y funcionamiento offline

- Respaldo local del catálogo mediante AsyncStorage.
- Consulta de información previamente descargada durante una sesión activa.
- Visualización de la fecha de última descarga.
- Recuperación de la conexión mediante reintento.
- Almacenamiento seguro de un PIN operativo ficticio mediante SecureStore.

> El PIN operativo corresponde a un ejercicio académico de almacenamiento seguro y no constituye un mecanismo de autenticación.

## Tecnologías utilizadas

| Tecnología | Propósito |
| --- | --- |
| React Native | Desarrollo de interfaces móviles. |
| Expo SDK 58 | Entorno de desarrollo y herramientas móviles. |
| TypeScript | Tipado estático y organización del código. |
| React Navigation | Navegación pública y privada mediante Stack y Bottom Tabs. |
| Context API | Gestión del estado compartido durante las primeras etapas. |
| Zustand | Gestión del estado global de favoritos y autenticación. |
| AsyncStorage | Persistencia de favoritos y respaldo del catálogo. |
| Axios | Consumo de API REST e interceptores de autenticación. |
| TanStack Query | Gestión de consultas, mutaciones y caché en memoria. |
| React Hook Form | Gestión de formularios. |
| Zod | Validación y transformación de datos. |
| MMKV | Almacenamiento persistente de preferencias. |
| Expo SecureStore | Almacenamiento seguro de tokens y PIN operativo. |
| JWT | Autenticación y gestión de sesiones. |
| DummyJSON | API de autenticación y perfil de usuario. |
| MockAPI | API REST del catálogo de servicios. |
| EAS Build | Compilación del cliente de desarrollo para Android. |
| Node.js Test Runner | Ejecución de pruebas automatizadas. |
| pnpm | Gestión de dependencias. |
| Git y GitHub | Control de versiones y documentación. |

Las tecnologías se incorporan progresivamente según los objetivos académicos de cada semana.

Las versiones exactas de las dependencias se encuentran documentadas en el archivo `package.json` y en el README de cada rama.

## Evolución del proyecto

El repositorio está organizado mediante ramas académicas independientes.

| Semana | Tema principal | Implementación | Rama |
| :---: | --- | --- | --- |
| 01 | Fundamentos de React Native | Componentes, propiedades, ScrollView, Pressable y estilos. | [week-01](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-01) |
| 02 | Listas y búsqueda | FlatList, filtrado, búsqueda normalizada y tema compartido. | [week-02](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-02) |
| 03 | Navegación | Bottom Tabs, Native Stack, detalle y Context API. | [week-03](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-03) |
| 04 | Estado global y persistencia | Zustand, AsyncStorage, favoritos e hidratación. | [week-04](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-04) |
| 05 | Networking | Axios, TanStack Query, consultas y creación de servicios. | [week-05](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-05) |
| 06 | Formularios y validación | React Hook Form, Zod, creación y edición de servicios. | [week-06](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-06) |
| 07 | Almacenamiento local | MMKV, SecureStore, preferencias, paginación y caché offline. | [week-07](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-07) |
| **08** | **Autenticación completa** | JWT, SecureStore, auth store, login, perfil, navegación protegida y renovación automática. | [week-08](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-08) |

Cada rama incluye:

- Código fuente correspondiente a las competencias de la semana.
- Documentación técnica independiente.
- Instrucciones de instalación y ejecución.
- Evidencias de funcionamiento.
- Verificaciones y pruebas correspondientes.
- Historial de cambios mediante Git.

La rama `main` funciona como presentación general del proyecto.

## Arquitectura del proyecto

La siguiente estructura general corresponde a la versión más avanzada, disponible en `week-08`.

```text
desarrollo-movil-adso/
├── assets/
│   └── branding/
├── screenshots/
├── src/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── navigation/
│   ├── schemas/
│   ├── screens/
│   ├── services/
│   ├── storage/
│   ├── stores/
│   ├── theme/
│   ├── types/
│   └── utils/
├── tests/
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── pnpm-lock.yaml
└── README.md
```

### Separación de responsabilidades

| Directorio | Responsabilidad |
| --- | --- |
| `components/` | Componentes visuales reutilizables. |
| `screens/` | Pantallas de la aplicación. |
| `navigation/` | Navegación condicional, pestañas y rutas tipadas. |
| `hooks/` | Lógica reutilizable, consultas, mutaciones y manejo del teclado. |
| `schemas/` | Esquemas de validación de datos y formularios. |
| `services/` | Comunicación con las API, autenticación y gestión del catálogo. |
| `storage/` | Almacenamiento local y seguro. |
| `stores/` | Gestión del estado global de favoritos y sesión. |
| `theme/` | Identidad visual y estilos compartidos. |
| `types/` | Definiciones de tipos de TypeScript. |
| `utils/` | Funciones auxiliares reutilizables. |
| `tests/` | Pruebas automatizadas. |

La estructura evoluciona según las necesidades de cada semana, evitando incorporar tecnologías o abstracciones antes de su correspondiente etapa de aprendizaje.

## Arquitectura de autenticación

CleanPro utiliza dos servicios externos con responsabilidades independientes.

| Servicio | Responsabilidad |
| --- | --- |
| DummyJSON | Autenticación JWT, perfil y renovación de tokens. |
| MockAPI | Consulta, creación y edición de servicios de limpieza. |

### Flujo de sesión

1. El usuario introduce sus credenciales.
2. React Hook Form y Zod validan el formulario.
3. Axios envía las credenciales a DummyJSON.
4. Los tokens recibidos se almacenan en SecureStore.
5. Zustand actualiza el estado de autenticación.
6. RootNavigator habilita las rutas privadas.
7. Las consultas autenticadas de perfil pueden renovar los tokens automáticamente ante un error HTTP 401.
8. Al reiniciar la aplicación, se recuperan los tokens y se verifica la sesión.
9. Al cerrar sesión, se eliminan los tokens y se retira el acceso a las pantallas privadas.

### Navegación

```text
RootNavigator
├── AuthNavigator
│   └── LoginScreen
└── AppNavigator
    ├── Inicio
    │   ├── Catálogo
    │   ├── Detalle
    │   ├── Crear servicio
    │   └── Editar servicio
    ├── Favoritos
    ├── Configuración
    └── Perfil
```

Los tokens de DummyJSON nunca se envían a MockAPI.

> La protección de navegación corresponde al alcance académico del proyecto y no sustituye la autorización de recursos en un backend de producción.

## Identidad visual

CleanPro cuenta con una identidad gráfica propia diseñada para transmitir limpieza, tranquilidad y confianza.

| Color | Código hexadecimal | Uso |
| --- | --- | --- |
| Azul principal | `#0369A1` | Botones y elementos activos. |
| Azul suave | `#E0F2FE` | Fondos secundarios y selección. |
| Azul de acento | `#38BDF8` | Elementos decorativos. |
| Fondo principal | `#F0F9FF` | Fondo de las pantallas. |
| Blanco | `#FFFFFF` | Tarjetas y superficies. |
| Texto principal | `#0C2942` | Títulos y contenido. |
| Texto secundario | `#52677B` | Descripciones e información complementaria. |
| Rojo | `#B91C1C` | Estados de error y acciones destructivas. |
| Verde | `#15803D` | Estados de éxito. |

La identidad visual se mantiene a lo largo de las diferentes etapas del proyecto.

## Evidencias del proyecto

Las siguientes capturas fueron obtenidas durante las verificaciones de CleanPro en dispositivos Android.

### Autenticación y catálogo

| Inicio de sesión | Validación del formulario | Catálogo autenticado |
| :---: | :---: | :---: |
| ![Inicio de sesión](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-08/screenshots/week08-01-login-android.png) | ![Validación de campos](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-08/screenshots/week08-02-validacion-campos-android.png) | ![Catálogo autenticado](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-08/screenshots/week08-05-catalogo-autenticado-android.png) |

### Perfil, favoritos y configuración

| Perfil de usuario | Favoritos y persistencia | Configuración y preferencias |
| :---: | :---: | :---: |
| ![Perfil de usuario](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-08/screenshots/week08-06-perfil-android.png) | ![Favoritos](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-04/screenshots/week04-01-favoritos-badge-android.png) | ![Configuración](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-07/screenshots/week07-09-configuracion-android.png) |

### Personalización, funcionamiento offline y cierre de sesión

| Modo compacto | Funcionamiento offline | Cierre de sesión |
| :---: | :---: | :---: |
| ![Modo compacto](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-07/screenshots/week07-12-catalogo-compacto-android.png) | ![Catálogo sin conexión](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-07/screenshots/week07-14-catalogo-offline-android.png) | ![Confirmación de cierre de sesión](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-08/screenshots/week08-08-confirmacion-logout-android.png) |

Las evidencias completas se encuentran en el directorio `screenshots/` y en el README de cada rama.

## Instalación

### Requisitos

- Node.js 24.
- pnpm 12.
- Git.
- Dispositivo Android o emulador compatible.
- Expo Go compatible con SDK 58 para las semanas 01 a 06.
- Cliente de desarrollo de CleanPro para las semanas 07 y 08.

### Clonar el repositorio

```powershell
git clone https://github.com/brayan11-ga/desarrollo-movil-adso.git
cd desarrollo-movil-adso
```

### Seleccionar la versión más avanzada

```powershell
git switch week-08
```

### Instalar dependencias

```powershell
pnpm install --frozen-lockfile
```

Las dependencias utilizan versiones exactas y un lockfile para mantener instalaciones reproducibles.

## Ejecución

### Semanas 01 a 06

Selecciona la rama correspondiente, instala sus dependencias e inicia Expo:

```powershell
pnpm exec expo start --go --tunnel --clear
```

Escanea el código QR mediante Expo Go compatible con SDK 58.

### Semanas 07 y 08

Estas semanas utilizan módulos nativos que requieren un cliente de desarrollo.

```powershell
git switch week-08
pnpm install --frozen-lockfile
```

Instala el APK de desarrollo de CleanPro e inicia Metro:

```powershell
pnpm exec expo start --dev-client --lan --clear
```

Si la conexión mediante LAN no está disponible:

```powershell
pnpm exec expo start --dev-client --tunnel --clear
```

Abre CleanPro en Android y conéctalo al servidor de desarrollo.

### Credenciales públicas de prueba

Para iniciar sesión en la semana 08, utiliza la cuenta pública proporcionada por DummyJSON.

| Campo | Valor |
| --- | --- |
| Usuario | `emilys` |
| Contraseña | `emilyspass` |

> Estas credenciales pertenecen exclusivamente al entorno de pruebas de DummyJSON.

### Endpoints de autenticación

URL base: `https://dummyjson.com`

| Método | Endpoint | Función |
| :---: | --- | --- |
| POST | `/auth/login` | Autenticar al usuario y obtener tokens. |
| GET | `/auth/me` | Verificar la sesión y consultar el perfil. |
| POST | `/auth/refresh` | Renovar los tokens de autenticación. |

[Documentación oficial de DummyJSON](https://dummyjson.com/docs/auth).

## APK de desarrollo

CleanPro dispone de un APK generado mediante EAS Build.

[![Descargar APK](https://img.shields.io/badge/Descargar_APK-Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://expo.dev/accounts/brayan-11ga/projects/proyecto-empresa-limpieza/builds/cf23c0a2-c350-4935-9e1c-98bb2e60a384)

El APK incorpora la identidad gráfica de CleanPro y los módulos nativos necesarios para ejecutar las semanas 07 y 08.

La compilación existente se reutiliza en la semana 08 porque no se introdujeron cambios en las dependencias nativas.

### Generar una compilación

Desde la rama correspondiente:

```powershell
eas build --platform android --profile development
```

### Instalación mediante ADB

Si el instalador convencional de Android presenta problemas, es posible instalar el APK mediante Android Debug Bridge:

```powershell
adb devices
adb install -r CleanPro.apk
```

> [!IMPORTANT]
> El APK disponible corresponde a un cliente de desarrollo y requiere Metro para cargar el código de la aplicación. No corresponde a una versión de producción independiente.

## Pruebas y calidad del código

Durante el desarrollo se realizan verificaciones de TypeScript, pruebas automatizadas, comprobaciones de dependencias y validaciones funcionales en dispositivos Android.

### Resultados registrados

| Rama | Pruebas automatizadas aprobadas |
| --- | ---: |
| week-01 | No implementadas |
| week-02 | No implementadas |
| week-03 | No implementadas |
| week-04 | 8 |
| week-05 | 12 |
| week-06 | 24 |
| week-07 | 54 |
| **week-08** | **104** |
| **Total acumulado entre ramas** | **202** |

La versión más avanzada cuenta con **104 pruebas automatizadas aprobadas**, incluyendo las 54 pruebas de la semana anterior y 50 incorporadas durante la semana 08.

> [!NOTE]
> El total acumulado entre ramas incluye pruebas conservadas y ampliadas durante las diferentes etapas. No representa 202 casos independientes.

### Cobertura funcional

- Gestión de favoritos y prevención de duplicados.
- Persistencia y recuperación del estado.
- Hidratación y recuperación ante errores.
- Validación de formularios.
- Consultas y mutaciones de servicios.
- Ordenamiento y paginación.
- Persistencia de preferencias.
- Gestión del PIN operativo.
- Recuperación del catálogo ante fallos de conexión.
- Actualización de la caché.
- Validación de credenciales.
- Autenticación JWT.
- Almacenamiento seguro de tokens.
- Restauración de sesión.
- Renovación automática de tokens.
- Coordinación de solicitudes simultáneas.
- Navegación protegida.
- Cierre de sesión.
- Protección frente a respuestas tardías.
- Manejo del teclado.

Las pruebas utilizan sustitutos controlados de red y almacenamiento, evitando modificar datos reales de MockAPI.

### Ejecutar verificaciones

En las ramas que incluyen los scripts correspondientes:

```powershell
pnpm typecheck
pnpm test
pnpm exec expo install --check
git diff --check
```

Las limitaciones y recomendaciones de compatibilidad de Expo se encuentran documentadas en cada rama.

## Buenas prácticas aplicadas

- Desarrollo incremental.
- Control de versiones mediante ramas independientes.
- Separación de responsabilidades.
- Componentes reutilizables.
- Tipado estático.
- Gestión centralizada del estado.
- Validación de entradas.
- Manejo de errores y estados de carga.
- Almacenamiento seguro de credenciales de sesión.
- Separación de clientes HTTP.
- Protección de rutas privadas.
- Persistencia de información local.
- Dependencias con versiones exactas.
- Pruebas automatizadas y de regresión.
- Documentación técnica.
- Evidencias de funcionamiento en dispositivos físicos.
- Convenciones de mensajes de commit.

## Limitaciones conocidas

CleanPro es un proyecto académico y utiliza servicios ficticios de limpieza y API de prueba.

- DummyJSON proporciona la autenticación y MockAPI gestiona el catálogo. Los endpoints de MockAPI no están protegidos mediante los tokens de DummyJSON.
- Los favoritos, preferencias, PIN y caché se almacenan por dispositivo y no se encuentran aislados individualmente por cuenta.
- El PIN operativo tiene fines educativos y no representa un sistema de autenticación.
- El registro de usuarios y OAuth están fuera del alcance del proyecto integrador de la semana 08.
- El funcionamiento offline requiere que el catálogo haya sido descargado previamente.
- Si la aplicación inicia sin conexión y no puede verificar una sesión guardada, las rutas privadas permanecen bloqueadas hasta reintentar con conexión.
- Las imágenes remotas dependen de su disponibilidad.
- El cliente de desarrollo requiere acceso a Metro para cargar la aplicación.
- Algunas ramas conservan recomendaciones de actualización de dependencias de Expo, documentadas individualmente.

## Referencias

- [Bootcamp React Native — Repositorio del instructor](https://github.com/ergrato-dev/bc-reactnative)
- [Semana 08 — Proyecto integrador](https://github.com/ergrato-dev/bc-reactnative/tree/main/bootcamp/week-08-autenticacion/3-proyecto)
- [React Native](https://reactnative.dev/)
- [Expo](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Zustand](https://zustand.docs.pmnd.rs/)
- [TanStack Query](https://tanstack.com/query/latest)
- [DummyJSON](https://dummyjson.com/docs/auth)

## Autor

**Brayan David García Vera**

Aprendiz del programa Tecnólogo en Análisis y Desarrollo de Software (ADSO).

Servicio Nacional de Aprendizaje — SENA.

Centro de Gestión de Mercados, Logística y Tecnologías de la Información.

Bogotá D.C., Colombia.

[![GitHub](https://img.shields.io/badge/GitHub-brayan11--ga-181717?logo=github&logoColor=white)](https://github.com/brayan11-ga)

---

**CleanPro — Tu espacio, impecable.**
