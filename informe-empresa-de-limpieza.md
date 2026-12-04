# Informe de rescate — Empresa de limpieza

| Dato | Valor |
|---|---|
| Slug | empresa-de-limpieza |
| Entidad | Servicio (/servicios): descripcion, precio, categoria |
| Inicio | 4/12/2026, 8:11:34 |
| Generado | 4/12/2026, 9:07:56 |
| XP / nivel | 1050 XP · 🏆 Leyenda de la demo |
| Insignias | 🧱 Maestro Flexbox, 📜 Domador de listas, 🧭 Navegante, 🐻 Oso de Zustand, 📡 Señal clara, 📝 Validador, 💾 Memoria de elefante, 🔐 Guardián de tokens, 👾 Cazajefes, 🎯 Francotirador, ⚡ Relámpago, 📓 Cronista |
| Jefe final | 5.6 min |
| Huella del código | 742ea2cefaffe008 |
| API | 196 peticiones · 1 registros creados · 49 refresh |
| Variantes | 21200220 |

## Misiones

| # | Misión | Superada | Pistas |
|:---:|---|---|:---:|
| 1 | Tarjeta en forma | ✅ 4/12/2026, 8:26:39 (min 15) | 0 |
| 2 | Lista y buscador | ✅ 4/12/2026, 8:30:39 (min 19) | 0 |
| 3 | Rutas perdidas | ✅ 4/12/2026, 8:37:33 (min 26) | 0 |
| 4 | Estrella rebelde | ✅ 4/12/2026, 8:41:19 (min 30) | 0 |
| 5 | Datos frescos | ✅ 4/12/2026, 8:47:44 (min 36) | 0 |
| 6 | Formulario blindado | ✅ 4/12/2026, 8:52:52 (min 41) | 0 |
| 7 | Memoria de favoritos | ✅ 4/12/2026, 8:56:20 (min 45) | 0 |
| 8 | Sesión inmortal | ✅ 4/12/2026, 9:00:05 (min 49) | 0 |
| 👾 | Jefe final: la API hostil | ✅ 4/12/2026, 9:07:43 (min 56) | 0 |

## Bitácora

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `servicios`,
> `descripcion`, `precio` o `categoria`. Las líneas que empiezan con ">" no cuentan.

### Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?
Las propiedades de Flexbox que estaban mal eran `alignItems` y `justifyContent`. Antes, la inicial del avatar de los servicios de limpieza estaba alineada abajo a la izquierda. Después de corregir ambas propiedades con el valor `center`, quedó centrada dentro de su contenedor.

### Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?
El buscador no filtraba los servicios de limpieza porque faltaba la propiedad `onChangeText`, que permite actualizar el estado al escribir. Después de agregarla, el buscador funcionó correctamente. La key es importante porque permite identificar cada servicio de manera única y evita problemas al renderizar la lista.

### Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?
El error de navegación era que la pestaña Panel del jugador no estaba registrada en `AppTabs.tsx`. Lo detecté al revisar la barra de navegación de la aplicación de servicios de limpieza y ejecutar el verificador. Después de registrar la pestaña, pude acceder al panel y visualizar mi puntuación.

### Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?
La estrella de favoritos de los servicios de limpieza no reaccionaba correctamente porque se utilizaba `push()` para modificar directamente el arreglo de favoritos. Esto rompía la regla de inmutabilidad de Zustand. Lo solucioné utilizando el operador spread para crear un nuevo arreglo y permitir que la interfaz detectara los cambios.

### Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?
TanStack Query utilizaba la misma `queryKey` para consultar el detalle de todos los servicios de limpieza, lo que provocaba que compartieran la misma caché. Lo solucioné incluyendo el ID del servicio en la clave. Comprobé la solución abriendo dos servicios diferentes y verificando que cada uno mostrara su información correspondiente.

### Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.
El formulario permitía enviar datos sin pasar por las validaciones de Zod porque el botón Guardar llamaba directamente a `onSubmit`. Lo solucioné utilizando `handleSubmit`. Comprobé que los campos vacíos fueran rechazados y creé un servicio llamado Limpieza profunda, con descripción Limpieza general de apartamentos, precio de 85 y categoría residencial.

### Misión 7

> ¿Por qué se perdían los favoritos al recargar?
Los favoritos de los servicios de limpieza se perdían al recargar porque en `App.tsx` se ejecutaba un `useEffect` que limpiaba el arreglo de favoritos cada vez que iniciaba la aplicación. Eliminé ese bloque de código y comprobé que los servicios marcados como favoritos permanecieran guardados después de recargar la página.

### Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.
Al consultar los servicios de limpieza con un token expirado, la API respondía con un error 401. El interceptor de Axios realizaba una petición a `/auth/refresh`, obtenía un nuevo token y reintentaba la petición original, recibiendo una respuesta 200. Comprobé este flujo dos veces en la terminal de la API y pude seguir consultando los servicios sin volver a iniciar sesión.

### Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?
Para que la aplicación de servicios de limpieza resistiera la API hostil, configuré TanStack Query con tres reintentos automáticos. Comprobé que al consultar los servicios 5, 6, 7 y 15, la API respondía inicialmente con un error 500 y posteriormente con un 200. También observé que los tokens expiraban, pero el interceptor de Axios los renovaba y permitía continuar utilizando la aplicación sin perder la sesión.

Sello: d944cbe5c176a6c5bd42f35f90d7a87d
