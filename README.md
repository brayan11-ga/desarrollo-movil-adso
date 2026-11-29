# CleanPro — Semana 01

## Descripción

Catálogo móvil de servicios de limpieza residencial y comercial. Cada tarjeta presenta una imagen, una descripción, el precio en pesos colombianos y la duración.

## Objetivos de aprendizaje

- Componer una pantalla con componentes básicos de React Native y propiedades tipadas.
- Renderizar un catálogo local en un `ScrollView` y gestionar la interacción con `Pressable`.
- Usar imágenes empaquetadas y estilos locales con `StyleSheet`.

## Funcionalidades

- Pantalla de inicio con identidad gráfica de CleanPro y cuatro servicios.
- Tarjetas con retroalimentación visual al presionar y registro de la selección en la consola.
- Encabezados accesibles y columna centrada con ancho máximo para pantallas amplias.

## Tecnologías

Expo 58.1.0, React Native 0.88.1, React 19.3.0, Expo StatusBar 58.0.5 y TypeScript 6.0.3.

## Arquitectura del proyecto

```text
App.tsx          Punto de entrada de la pantalla
src/screens/     Inicio y composición del catálogo
src/components/  Tarjeta reutilizable ItemCard
src/data/        Catálogo local
src/types/       Tipo Service
assets/          Marca e imágenes de servicios
```

## Instalación

```powershell
pnpm install --frozen-lockfile
```

## Ejecución

```powershell
pnpm start
```

Abre el proyecto con Expo Go compatible con SDK 58. Con Android conectado por USB, también puedes ejecutar `pnpm android`.

## Decisiones técnicas

`ScrollView` renderiza el catálogo completo de cuatro elementos. `ItemCard` recibe un `Service` y encapsula la presentación y la interacción. Las imágenes locales mantienen el catálogo disponible sin conexión a un servicio remoto.

## Pruebas

```powershell
pnpm exec tsc --noEmit
pnpm exec expo install --check
git diff --check
```

Las tres comprobaciones pasaron en Windows con la instalación del lockfile. Esta semana no incluye un script de pruebas automatizadas.

## Evidencias

Capturas nativas en Android con Expo Go 58.0.5.

- [Inicio y catálogo](screenshots/01-inicio-catalogo-android.png) con el encabezado y el contador de servicios.
- [Tarjetas](screenshots/02-tarjetas-android.png) con imágenes y datos del catálogo durante el desplazamiento.

## Limitaciones conocidas

La acción de la tarjeta solo registra la selección en la consola. El catálogo se modifica en el código fuente.

## Autor

Brayan David García Vera.<br>
Tecnólogo en Análisis y Desarrollo de Software — SENA.<br>
[GitHub](https://github.com/brayan11-ga)
