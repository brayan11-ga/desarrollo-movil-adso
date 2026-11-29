
# CleanPro

![Logo CleanPro](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-07/assets/branding/logo.png)

**Tu espacio, impecable.**

Aplicación móvil de servicios de limpieza residencial y comercial, desarrollada como parte del proceso de formación en desarrollo de aplicaciones móviles del programa Análisis y Desarrollo de Software (ADSO) del SENA.

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/Plataforma-Android-3DDC84?logo=android&logoColor=white)
![Semanas](https://img.shields.io/badge/Semanas-7%2F7-0369A1)
![Tests](https://img.shields.io/badge/Week_07-54_tests_aprobados-15803D)

---

## Descripción

CleanPro es una aplicación móvil que permite consultar un catálogo de servicios de limpieza, buscar servicios, visualizar sus detalles, gestionar favoritos, registrar y editar servicios y personalizar la experiencia de navegación.

El proyecto fue desarrollado de manera incremental durante siete semanas, incorporando progresivamente nuevas herramientas, patrones de desarrollo y tecnologías del ecosistema de React Native.

Cada semana cuenta con una rama independiente que conserva su implementación, arquitectura, documentación y evidencias, permitiendo consultar la evolución del proyecto y las competencias adquiridas durante el proceso de formación.

## Objetivo del proyecto

Aplicar los fundamentos y herramientas del desarrollo móvil mediante la construcción progresiva de una aplicación funcional, organizada y mantenible.

Los principales objetivos son:

- Desarrollar interfaces móviles mediante componentes reutilizables.
- Implementar navegación entre pantallas.
- Gestionar estados locales y globales.
- Consumir servicios mediante una API REST.
- Implementar formularios con validación de datos.
- Persistir información en el dispositivo.
- Recuperar información ante fallos de conectividad.
- Aplicar buenas prácticas de desarrollo, pruebas y documentación.

## Funcionalidades principales

La versión más avanzada del proyecto se encuentra en la rama `week-07` e incluye:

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
- Consulta de información previamente descargada ante fallos de conexión.
- Visualización de la fecha de última descarga.
- Recuperación de la conexión mediante reintento.
- Almacenamiento seguro de un PIN operativo ficticio mediante SecureStore.

El PIN corresponde a un ejercicio académico de almacenamiento seguro y no constituye un sistema de autenticación.

## Tecnologías utilizadas

| Tecnología | Propósito |
| --- | --- |
| React Native | Desarrollo de interfaces móviles. |
| Expo SDK 58 | Entorno de desarrollo y herramientas móviles. |
| TypeScript | Tipado estático y organización del código. |
| React Navigation | Navegación mediante Bottom Tabs y Native Stack. |
| Context API | Gestión de estado compartido durante las primeras etapas. |
| Zustand | Gestión del estado global de favoritos. |
| AsyncStorage | Persistencia de favoritos y respaldo del catálogo. |
| Axios | Consumo de servicios REST. |
| TanStack Query | Gestión de consultas, mutaciones y caché en memoria. |
| React Hook Form | Gestión de formularios. |
| Zod | Validación y transformación de datos. |
| MMKV | Almacenamiento persistente de preferencias. |
| Expo SecureStore | Almacenamiento seguro de información local. |
| MockAPI | API REST utilizada durante el desarrollo académico. |
| EAS Build | Compilación del cliente de desarrollo para Android. |
| pnpm | Gestión de dependencias. |
| Git y GitHub | Control de versiones y documentación. |

Las tecnologías se incorporaron progresivamente según los objetivos académicos de cada semana.

Las versiones exactas de las dependencias se encuentran documentadas en el archivo `package.json` y en el README de cada rama.

## Evolución del proyecto

El repositorio está organizado mediante siete ramas académicas independientes.

| Semana | Tema principal | Implementación | Rama |
| --- | --- | --- | --- |
| 01 | Fundamentos de React Native | Componentes, propiedades, ScrollView, Pressable y estilos. | [week-01](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-01) |
| 02 | Listas y búsqueda | FlatList, filtrado, búsqueda normalizada y tema compartido. | [week-02](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-02) |
| 03 | Navegación | Bottom Tabs, Native Stack, detalle y Context API. | [week-03](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-03) |
| 04 | Estado global y persistencia | Zustand, AsyncStorage, favoritos e hidratación. | [week-04](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-04) |
| 05 | Networking | Axios, TanStack Query, consultas y creación de servicios. | [week-05](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-05) |
| 06 | Formularios y validación | React Hook Form, Zod, creación y edición de servicios. | [week-06](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-06) |
| 07 | Almacenamiento local | MMKV, SecureStore, preferencias, paginación y caché offline. | [week-07](https://github.com/brayan11-ga/desarrollo-movil-adso/tree/week-07) |

Cada rama incluye:

- Código fuente correspondiente a las competencias de la semana.
- Documentación técnica independiente.
- Instrucciones de instalación y ejecución.
- Evidencias de funcionamiento.
- Verificaciones y pruebas correspondientes.
- Historial de cambios mediante Git.

## Arquitectura del proyecto

La siguiente estructura corresponde a la versión más avanzada, disponible en `week-07`.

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
| `navigation/` | Configuración de navegación y rutas. |
| `hooks/` | Lógica reutilizable, consultas y mutaciones. |
| `schemas/` | Esquemas de validación de formularios. |
| `services/` | Comunicación con la API y gestión del catálogo. |
| `storage/` | Almacenamiento local y seguro. |
| `stores/` | Gestión del estado global. |
| `theme/` | Identidad visual y estilos compartidos. |
| `types/` | Definiciones de tipos de TypeScript. |
| `utils/` | Funciones auxiliares reutilizables. |
| `tests/` | Pruebas automatizadas. |

La estructura evoluciona según las necesidades de cada semana, evitando incorporar tecnologías o abstracciones antes de su correspondiente etapa de aprendizaje.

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

La identidad visual se mantiene a lo largo de las siete semanas, respetando las particularidades técnicas de cada implementación.

## Evidencias del proyecto

Las siguientes capturas fueron obtenidas durante las verificaciones de la aplicación en dispositivos Android.

### Catálogo e identidad visual

![Catálogo CleanPro](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-01/screenshots/01-inicio-catalogo-android.png)

### Favoritos y persistencia

![Favoritos CleanPro](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-04/screenshots/week04-01-favoritos-badge-android.png)

### Configuración y preferencias

![Configuración CleanPro](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-07/screenshots/week07-09-configuracion-android.png)

### Modo compacto

![Modo compacto CleanPro](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-07/screenshots/week07-12-catalogo-compacto-android.png)

### Funcionamiento offline

![Catálogo sin conexión](https://raw.githubusercontent.com/brayan11-ga/desarrollo-movil-adso/week-07/screenshots/week07-14-catalogo-offline-android.png)

Las evidencias completas se encuentran en el directorio `screenshots/` de cada rama.

## Instalación

### Requisitos

- Node.js 24.
- pnpm 12.
- Git.
- Dispositivo Android o emulador compatible.
- Expo Go compatible con SDK 58 para las semanas 01 a 06.
- Cliente de desarrollo de CleanPro para la semana 07.

### Clonar el repositorio

```powershell
git clone https://github.com/brayan11-ga/desarrollo-movil-adso.git
cd desarrollo-movil-adso
```

### Seleccionar una semana

Por ejemplo:

```powershell
git switch week-04
```

### Instalar dependencias

```powershell
pnpm install --frozen-lockfile
```

Las dependencias utilizan versiones exactas y un lockfile para mantener instalaciones reproducibles.

## Ejecución

### Semanas 01 a 06

Selecciona la rama correspondiente e inicia Expo:

```powershell
pnpm exec expo start --go --tunnel --clear
```

Escanea el código QR mediante Expo Go compatible con SDK 58.

### Semana 07

La última semana utiliza módulos nativos que requieren un cliente de desarrollo.

```powershell
git switch week-07
pnpm install --frozen-lockfile
```

Instala el APK de desarrollo de CleanPro e inicia Metro:

```powershell
pnpm exec expo start --dev-client --tunnel --clear
```

Abre CleanPro en Android y conéctalo al servidor de desarrollo.

## APK de desarrollo

CleanPro dispone de un APK generado mediante EAS Build.

[Descargar APK de CleanPro para Android](https://expo.dev/accounts/brayan-11ga/projects/proyecto-empresa-limpieza/builds/cf23c0a2-c350-4935-9e1c-98bb2e60a384)

El APK incorpora la identidad gráfica de CleanPro y los módulos nativos necesarios para ejecutar la semana 07.

### Generar una compilación

Desde la rama `week-07`:

```powershell
eas build --platform android --profile development
```

### Instalación mediante ADB

Si el instalador convencional de Android presenta problemas, es posible instalar el APK mediante Android Debug Bridge:

```powershell
adb devices
adb install -r CleanPro.apk
```

El APK disponible corresponde a un cliente de desarrollo y requiere Metro para cargar el proyecto. Las correcciones posteriores de JavaScript pueden ejecutarse desde Metro sin generar otra compilación, siempre que se mantenga la compatibilidad nativa.

No corresponde a una versión de producción independiente.

## Pruebas y calidad del código

Durante el desarrollo se realizaron verificaciones de TypeScript, pruebas automatizadas, comprobaciones de dependencias, pruebas funcionales y validaciones en dispositivos Android.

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
| **Total acumulado entre ramas** | **98** |

Las pruebas acumuladas corresponden a las diferentes etapas del proyecto e incluyen casos conservados y ampliados entre semanas.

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
- Protección frente a respuestas anteriores.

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
- Persistencia de información local.
- Dependencias con versiones exactas.
- Pruebas automatizadas.
- Documentación técnica.
- Evidencias de funcionamiento en dispositivos físicos.
- Convenciones de mensajes de commit.

## Limitaciones conocidas

CleanPro es un proyecto académico y utiliza servicios ficticios de limpieza y una API de prueba.

El PIN operativo tiene fines educativos y no representa un sistema de autenticación de usuarios.

El funcionamiento offline requiere que el catálogo haya sido descargado previamente. Las imágenes remotas dependen de su disponibilidad.

El cliente de desarrollo de la semana 07 requiere acceso a Metro para cargar la aplicación.

Algunas ramas conservan recomendaciones de actualización de dependencias de Expo, documentadas individualmente para evitar cambios innecesarios en entornos previamente verificados.

## Estado del proyecto

Las siete etapas académicas se encuentran implementadas, documentadas y publicadas.

Se completó el rediseño visual, la revisión técnica, la incorporación de pruebas de regresión y la actualización de las evidencias.

El proyecto conserva su evolución académica mediante ramas independientes.

## Autor

**Brayan David García Vera**

Aprendiz del programa Tecnólogo en Análisis y Desarrollo de Software (ADSO).

Servicio Nacional de Aprendizaje — SENA.

Centro de Gestión de Mercados, Logística y Tecnologías de la Información.

Bogotá D.C., Colombia.

[Perfil de GitHub](https://github.com/brayan11-ga)

---
