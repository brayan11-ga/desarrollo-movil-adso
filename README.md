
# CleanPro — Semana 04

## Descripción

CleanPro es una aplicación móvil de servicios de limpieza residencial y comercial que permite consultar un catálogo, explorar los detalles de cada servicio y gestionar favoritos de manera persistente en el dispositivo.

Durante esta semana se implementa la gestión del estado global mediante Zustand y el almacenamiento persistente mediante AsyncStorage, garantizando la recuperación de los favoritos al reiniciar la aplicación.

## Objetivos de aprendizaje

- Gestionar el estado global mediante Zustand.
- Persistir únicamente los identificadores de favoritos mediante AsyncStorage.
- Comprender y controlar el proceso de hidratación del estado.
- Sincronizar los favoritos entre las diferentes pantallas.
- Gestionar errores de almacenamiento y permitir su recuperación mediante reintentos.
- Implementar pruebas automatizadas sobre el estado global y la persistencia.

## Funcionalidades

- Catálogo local de servicios de limpieza.
- Búsqueda por nombre, descripción y categoría.
- Navegación mediante Bottom Tabs y Native Stack.
- Consulta del detalle de cada servicio.
- Agregar y eliminar favoritos desde las tarjetas y el detalle.
- Sincronización de favoritos entre pantallas.
- Contador dinámico en la pestaña Favoritos.
- Persistencia de favoritos mediante AsyncStorage.
- Recuperación de favoritos al reiniciar la aplicación.
- Pantalla de carga durante la hidratación.
- Manejo de errores de lectura y opción de reintento.
- Estado vacío cuando no existen servicios favoritos.
- Identidad visual personalizada de CleanPro.

## Tecnologías

| Tecnología | Versión |
| --- | --- |
| Expo | 58.0.23 |
| React Native | 0.88.1 |
| React | 19.3.0 |
| TypeScript | 6.0.3 |
| Zustand | 5.0.16 |
| AsyncStorage | 2.2.0 |
| React Navigation Native | 7.5.1 |
| React Navigation Bottom Tabs | 7.21.0 |
| React Navigation Native Stack | 7.21.0 |

Las dependencias utilizan versiones exactas para garantizar una instalación reproducible.

## Arquitectura del proyecto

```text
desarrollo-movil-adso/
├── assets/
│   └── branding/
├── screenshots/
├── src/
│   ├── components/
│   ├── data/
│   ├── navigation/
│   ├── screens/
│   ├── stores/
│   ├── theme/
│   └── types/
├── tests/
├── App.tsx
├── app.json
├── package.json
├── pnpm-lock.yaml
└── README.md
```

### Responsabilidades

| Archivo o directorio | Responsabilidad |
| --- | --- |
| `App.tsx` | Control de hidratación y entrada a la navegación. |
| `assets/branding/` | Recursos gráficos e identidad visual. |
| `src/components/` | Componentes reutilizables y tarjetas de servicios. |
| `src/data/` | Catálogo local de servicios. |
| `src/navigation/` | Pestañas, rutas tipadas y contador de favoritos. |
| `src/screens/` | Pantallas de Inicio, Detalle y Favoritos. |
| `src/stores/` | Estado global y persistencia de favoritos. |
| `src/theme/` | Colores, tipografía y espaciados compartidos. |
| `src/types/` | Definiciones de tipos de TypeScript. |
| `tests/` | Pruebas del store real con AsyncStorage simulado. |
| `screenshots/` | Evidencias de funcionamiento de la aplicación. |

## Instalación

Clona el repositorio y selecciona la rama correspondiente:

```powershell
git clone https://github.com/brayan11-ga/desarrollo-movil-adso.git
cd desarrollo-movil-adso
git switch week-04
```

Instala las dependencias utilizando el lockfile:

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

Inicia el servidor de desarrollo:

```powershell
pnpm start
```

Abre el proyecto mediante Expo Go compatible con SDK 58.

También puedes utilizar una conexión mediante túnel:

```powershell
pnpm exec expo start --go --tunnel --clear
```

Para ejecutar la aplicación en Android mediante un dispositivo conectado por USB o un emulador compatible:

```powershell
pnpm android
```

## Decisiones técnicas

### Gestión del estado global

Zustand se utiliza como única fuente de estado para los servicios favoritos.

El store conserva los identificadores de los servicios mediante `favoriteIds` y proporciona acciones para agregar, eliminar y consultar favoritos.

Las actualizaciones se realizan de forma inmutable y evitan la duplicación de identificadores.

### Persistencia mediante AsyncStorage

El middleware `persist` de Zustand utiliza AsyncStorage para conservar los identificadores bajo la clave:

```text
cleanpro-favorites
```

Únicamente se almacena `favoriteIds`. Las acciones del store, los datos completos de los servicios y el estado temporal de hidratación no se persisten.

Esta decisión evita duplicar información del catálogo y permite reconstruir la lista de favoritos utilizando los servicios locales.

### Hidratación del estado

La aplicación distingue tres estados durante la recuperación de los favoritos:

| Estado | Descripción |
| --- | --- |
| `loading` | Se están recuperando los favoritos almacenados. |
| `ready` | La recuperación finalizó correctamente y puede mostrarse la navegación. |
| `error` | Ocurrió un problema durante la lectura de los datos persistidos. |

Mientras se realiza la hidratación, la aplicación muestra una pantalla de carga para evitar presentar temporalmente favoritos o contadores incorrectos.

Si ocurre un error, se muestra un mensaje y un botón **Reintentar**, que permite ejecutar nuevamente la hidratación.

El mecanismo protege los datos almacenados ante errores de lectura o contenido JSON inválido, evitando sobrescribirlos automáticamente.

### Sincronización de favoritos

Las pantallas de Inicio, Detalle y Favoritos consultan el mismo estado global.

Cuando se agrega o elimina un favorito, las pantallas y el contador reflejan el cambio correspondiente.

El contador de la pestaña Favoritos considera únicamente los identificadores que corresponden a servicios existentes en el catálogo local.

### Renderizado de listas

Las listas reciben los servicios correspondientes mediante arreglos derivados del catálogo y del estado de favoritos.

La actualización de los datos permite mantener sincronizada la interfaz sin utilizar propiedades `extraData` redundantes cuando no resultan necesarias.

### Identidad visual

La aplicación utiliza una identidad gráfica propia de CleanPro, compuesta por:

- Logotipo personalizado.
- Paleta de colores azules.
- Tarjetas con bordes redondeados.
- Botones con estados visuales diferenciados.
- Iconos de navegación y favoritos.
- Estados de carga, error y ausencia de favoritos.

Los colores, tamaños de texto y espaciados se centralizan en `src/theme/index.ts`.

## Pruebas

### Verificaciones técnicas

```powershell
pnpm typecheck
pnpm test
pnpm exec expo install --check
git diff --check
```

### Resultados

| Verificación | Resultado |
| --- | --- |
| Instalación con lockfile | Aprobada |
| TypeScript | Sin errores |
| Pruebas automatizadas | 8 de 8 aprobadas |
| Git diff check | Sin errores |
| Compatibilidad Expo | Recomendaciones de actualización |
| Validación web | Aprobada |
| Validación manual en Android | Aprobada |

### Pruebas automatizadas

Las ocho pruebas utilizan el ejecutor de Node.js, el store real de Zustand y una implementación simulada de AsyncStorage.

Se comprueban los siguientes comportamientos:

1. Inicialización e hidratación sin escrituras innecesarias.
2. Agregar y eliminar favoritos sin duplicados ni mutaciones de arreglos anteriores.
3. Persistencia exclusiva de los identificadores.
4. Recuperación de altas y bajas mediante una nueva instancia del store.
5. Conservación del estado de carga durante una lectura asíncrona.
6. Recuperación ante errores de lectura mediante reintentos.
7. Manejo de contenido JSON inválido sin sobrescribir los datos almacenados.
8. Actualización de las suscripciones al total de favoritos.

### Validación manual en Android

La aplicación fue ejecutada correctamente en un dispositivo Android físico mediante Expo Go compatible con SDK 58.

Se comprobaron los siguientes escenarios:

- Inicio correcto de la aplicación.
- Agregar y eliminar servicios favoritos.
- Actualización del contador de favoritos.
- Sincronización entre Inicio, Detalle y Favoritos.
- Recuperación de favoritos después de forzar la detención de Expo Go y abrir nuevamente la aplicación.
- Persistencia de la eliminación de favoritos después de reiniciar.
- Presentación correcta del estado vacío.

La validación nativa complementa las pruebas automatizadas de persistencia, hidratación y recuperación ante errores.

Los fallos de lectura de AsyncStorage fueron comprobados mediante pruebas automatizadas con almacenamiento simulado.

### Validación web

En Microsoft Edge se comprobó la incorporación de un servicio a favoritos y su recuperación después de recargar la página.

Esta verificación complementa las pruebas realizadas en Android.


## Evidencias

### Capturas actuales en Android

Capturas obtenidas en un dispositivo físico mediante Expo Go compatible con SDK 58.

#### 01 — Favoritos y contador

Servicios almacenados como favoritos y actualización del badge de navegación.

![Favoritos y contador](screenshots/week04-01-favoritos-badge-android.png)

#### 02 — Detalle del servicio

Sincronización del estado de favoritos desde la pantalla de detalle.

![Detalle del servicio favorito](screenshots/week04-02-detalle-favorito-android.png)

#### 03 — Persistencia de favoritos

Recuperación de los servicios favoritos después de forzar la detención de Expo Go y abrir nuevamente CleanPro.

![Persistencia mediante AsyncStorage](screenshots/week04-03-persistencia-android.png)

#### 04 — Estado vacío

Eliminación de favoritos, desaparición del contador y presentación del estado vacío.

![Favoritos vacíos](screenshots/week04-04-favoritos-vacios-android.png)

### Evidencias web complementarias

#### Favoritos y contador

![Favoritos en Microsoft Edge](screenshots/05-favoritos-badge-web.png)

#### Persistencia después de recargar

![Persistencia en Microsoft Edge](screenshots/06-persistencia-reinicio-web.png)

### Evidencias históricas

Capturas de versiones anteriores, conservadas como registro de la evolución del proyecto.

#### Pantalla de inicio

![Inicio](screenshots/01-home-tabs.png)

#### Detalle del servicio

![Detalle](screenshots/02-detalle-favorito.png)

#### Favoritos y contador

![Favoritos](screenshots/03-favoritos-badge.png)

#### Persistencia mediante AsyncStorage

![Persistencia](screenshots/04-persistencia-asyncstorage.png)


### Evidencias históricas

Capturas correspondientes a versiones anteriores de la aplicación, conservadas como registro de la evolución del proyecto:

- [Pantalla de Inicio](screenshots/01-home-tabs.png).
- [Detalle del servicio](screenshots/02-detalle-favorito.png).
- [Favoritos y contador](screenshots/03-favoritos-badge.png).
- [Persistencia mediante AsyncStorage](screenshots/04-persistencia-asyncstorage.png).

## Limitaciones conocidas

La comprobación de compatibilidad de Expo recomienda las siguientes versiones:

| Dependencia | Versión instalada | Versión recomendada |
| --- | --- | --- |
| Expo | 58.0.23 | ~58.1.0 |
| Expo Font | 58.0.11 | ~58.0.12 |
| Expo StatusBar | 58.0.4 | ~58.0.5 |

Se conservan las versiones exactas y el lockfile existente para mantener la reproducibilidad del proyecto.

Durante una verificación anterior, Expo Go presentó un error de ejecución `TypeError: property is not writable`. Posteriormente, la aplicación pudo iniciarse correctamente en Android y se completaron las comprobaciones manuales de favoritos y persistencia.

Los errores de lectura de AsyncStorage y la recuperación mediante reintentos se verificaron utilizando almacenamiento simulado en las pruebas automatizadas.

El catálogo utiliza datos locales de prueba y no requiere conexión a una API externa.
