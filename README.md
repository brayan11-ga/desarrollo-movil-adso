# CleanPro — Semana 08

## Descripción

CleanPro es el catálogo de servicios de limpieza residencial y comercial del proyecto integrador. En la semana 08 se incorpora autenticación JWT con DummyJSON, un perfil de cuenta y navegación protegida. [Guía del proyecto](https://github.com/ergrato-dev/bc-reactnative/tree/main/bootcamp/week-08-autenticacion/3-proyecto).

## Objetivos de aprendizaje

- Consumir una API de autenticación JWT con Axios y validar sus respuestas con Zod.
- Gestionar el estado de sesión con Zustand y almacenar los tokens en SecureStore.
- Restaurar una sesión verificando el perfil antes de abrir las rutas privadas.
- Renovar credenciales ante un 401 y coordinar solicitudes simultáneas.
- Integrar un formulario de login accesible con React Hook Form y manejar el teclado en Android e iOS.

## Funcionalidades

- Login con validación de campos, mensajes de error en español y control de visibilidad de contraseña.
- Perfil con avatar, nombre, usuario, correo y estado de sesión.
- Restauración al volver a abrir la aplicación y reintento ante fallos temporales.
- Renovación automática ante un 401 en las consultas autenticadas de DummyJSON.
- Cierre de sesión con confirmación, eliminación de los tokens y retiro del historial privado.
- Acceso autenticado a Inicio, Favoritos, Configuración y las rutas de detalle, creación y edición del catálogo.

## Tecnologías y versiones

| Tecnología | Versión |
| --- | --- |
| Expo SDK, Expo Dev Client | 58.0.17, 58.0.22 |
| React Native, React, TypeScript | 0.88.0, 19.3.0, 6.0.3 |
| React Navigation Native, Native Stack, Bottom Tabs | 7.5.1, 7.30.0, 7.21.0 |
| Axios, Zustand, Expo SecureStore | 1.21.0, 5.0.16, 58.0.3 |
| React Hook Form, resolvers de Hook Form, Zod | 7.72.1, 5.4.0, 4.4.3 |
| TanStack Query, AsyncStorage | 5.106.1, 2.2.0 |
| MMKV, Nitro Modules | 4.3.2, 0.37.2 |
| Expo Vector Icons, Safe Area Context, React Native Screens | 15.1.1, 5.10.1, 4.30.0 |
| Expo Asset, Expo Font, Expo StatusBar | 58.0.18, 58.0.9, 58.0.4 |

## Arquitectura del proyecto

| Módulo | Responsabilidad |
| --- | --- |
| `App.tsx` | Provee el cliente de consultas, las áreas seguras y un único contenedor de navegación. |
| `src/navigation/RootNavigator.tsx` | Inicia la restauración y elige entre el estado de carga, el flujo público y el privado. |
| `src/navigation/AuthNavigator.tsx`, `src/navigation/AppNavigator.tsx` | Definen el stack de login y las pestañas privadas con las rutas del catálogo. |
| `src/screens/LoginScreen.tsx`, `src/screens/ProfileScreen.tsx` | Capturan credenciales, presentan el perfil verificado y confirman el cierre. |
| `src/components/FormField.tsx`, `src/hooks/useFormKeyboard.ts` | Reutilizan los campos del formulario y mantienen visible el campo enfocado. |
| `src/schemas/authSchema.ts`, `src/types/auth.ts` | Definen los esquemas de credenciales, perfil y tokens, y los tipos y errores del flujo. |
| `src/services/authApi.ts` | Define los clientes Axios de DummyJSON, valida respuestas e intercepta el 401 de las consultas del perfil activo. |
| `src/services/authService.ts` | Coordina login, verificación del perfil, renovación y restauración. |
| `src/services/tokenService.ts` | Lee, guarda y elimina el par de tokens en SecureStore. Ordena las escrituras y recupera cambios parciales. |
| `src/stores/authStore.ts` | Gestiona el perfil, el access token en memoria, la hidratación, los errores y las acciones de sesión. |
| `src/services/api.ts`, `src/services/servicesApi.ts`, `src/services/servicesQueries.ts` | Consultan el catálogo de MockAPI y coordinan sus consultas y caché. |
| `src/storage/`, `src/stores/favoritesStore.ts` | Gestionan el respaldo del catálogo, las preferencias, el PIN y los favoritos del dispositivo. |
| `tests/` | Contiene las pruebas de Node con sustitutos de red, almacenamiento y partes de la interfaz. |

## Instalación

Usa Node 24 y pnpm 12. Instala las versiones fijadas en el archivo de bloqueo.

```powershell
pnpm install --frozen-lockfile
```

## Ejecución en Android

Instala el [APK del cliente de desarrollo existente](https://expo.dev/accounts/brayan-11ga/projects/proyecto-empresa-limpieza/builds/cf23c0a2-c350-4935-9e1c-98bb2e60a384) y abre el proyecto desde CleanPro. El APK corresponde a `com.brayan11ga.cleanpro` y necesita Metro para cargar el código.

```powershell
pnpm exec expo start --dev-client --lan --clear
```

Si el teléfono no puede acceder a Metro por LAN, inicia Expo con túnel.

```powershell
pnpm exec expo start --dev-client --tunnel --clear
```

### Cuenta pública de prueba

| Usuario | Contraseña |
| --- | --- |
| `emilys` | `emilyspass` |

### Endpoints de DummyJSON

| Método | Ruta en `https://dummyjson.com` | Uso |
| --- | --- | --- |
| POST | `/auth/login` | Autentica con usuario y contraseña. Devuelve perfil, access token y refresh token. |
| GET | `/auth/me` | Verifica el access token con `Authorization: Bearer` y devuelve el perfil de la cuenta. |
| POST | `/auth/refresh` | Recibe el refresh token y devuelve el par renovado. |

[Documentación de autenticación de DummyJSON](https://dummyjson.com/docs/auth).

## Flujo de autenticación

1. El login valida ambos campos, conserva la contraseña tal como se escribió y envía las credenciales a DummyJSON. El estado se habilita después de validar la respuesta y guardar el par de tokens.
2. Al abrir CleanPro, el store recupera los tokens de SecureStore y verifica el perfil con `/auth/me`. Si el access token es rechazado, intenta renovar y verifica el perfil con el nuevo token. Cuando hay un fallo temporal, muestra una opción de reintento y conserva los tokens.
3. El navegador raíz monta el stack de login cuando falta sesión y el árbol privado cuando la cuenta está verificada. El cambio de árbol tras el logout retira las rutas privadas del historial.
4. Durante una sesión activa, el cliente de Perfil añade el access token vigente. Ante un 401, llama a `refreshTokens()`. Las solicitudes que esperan la renovación comparten una promesa. Tras guardar el par, el cliente reenvía la consulta original una vez. El login, el refresh y la verificación de tokens durante la restauración o renovación usan un cliente sin ese interceptor.
5. El logout cancela el trabajo asociado a la sesión, limpia el perfil y el token en memoria, y solicita borrar ambos tokens de SecureStore. Si falla el borrado, el flujo público muestra un reintento. Las respuestas tardías de la sesión anterior se descartan.

### Zustand y almacenamiento seguro

`useAuthStore` mantiene el usuario, el access token, el estado de hidratación y los errores en memoria. Sus acciones incluyen `login()`, `restoreSession()`, `refreshTokens()`, `loadProfile()` y `logout()`.

**Los tokens solo se persisten en SecureStore**, con claves exclusivas de autenticación. Las contraseñas se usan en el formulario y la petición de login. El acceso privado depende de una sesión verificada. Un rechazo definitivo del refresh cierra la sesión. Los fallos de red o lectura permiten reintentar.

### Separación de servicios y datos

DummyJSON autentica la cuenta y proporciona su perfil. **MockAPI no está protegido mediante los tokens de DummyJSON** y su cliente no recibe esos tokens. Favoritos, preferencias, PIN operativo y caché del catálogo pertenecen al dispositivo y se comparten entre las cuentas que usan esa instalación. El PIN operativo **no es un mecanismo de autenticación**.

## Pruebas automatizadas

```powershell
pnpm typecheck
pnpm test
git diff --check
git status --short
```

La suite incluye 104 pruebas: 54 previas y 50 añadidas en la semana 08. Cubre validación, sesión y almacenamiento, restauración y reintentos, navegación protegida, teclado, renovación concurrente y respuestas tardías. Las pruebas usan sustitutos controlados y no ejecutan mutaciones contra MockAPI.

## Validación manual en Android

La validación manual reportada cubrió el login, la navegación protegida, el teclado, la persistencia de sesión, el logout y las funciones previas del catálogo.

Para obtener las evidencias se usó el cliente instalado en un dispositivo Android conectado por USB. Con el teclado abierto quedaron visibles el campo de contraseña y el botón de acceso. Después de autenticar la cuenta pública, se detuvo el proceso con `adb shell am force-stop com.brayan11ga.cleanpro` y se reabrió CleanPro. La aplicación volvió al catálogo sin pedir credenciales. Tras confirmar el logout, regresó al formulario público.

## Evidencias

### 01. Inicio de sesión

![Pantalla de inicio de sesión de CleanPro en Android](screenshots/week08-01-login-android.png)

### 02. Validación de campos

![Mensajes de validación para usuario y contraseña vacíos](screenshots/week08-02-validacion-campos-android.png)

### 03. Credenciales inválidas

![Mensaje de credenciales incorrectas con la contraseña borrada](screenshots/week08-03-credenciales-invalidas-android.png)

### 04. Teclado en el login

![Campo de contraseña y botón Iniciar sesión visibles con el teclado abierto](screenshots/week08-04-teclado-login-android.png)

### 05. Catálogo autenticado

![Catálogo de servicios y pestañas privadas de CleanPro](screenshots/week08-05-catalogo-autenticado-android.png)

### 06. Perfil

![Perfil de la cuenta pública de DummyJSON con sesión activa](screenshots/week08-06-perfil-android.png)

### 07. Sesión restaurada

![Catálogo visible tras reabrir CleanPro sin ingresar credenciales](screenshots/week08-07-sesion-restaurada-android.png)

### 08. Confirmación de cierre de sesión

![Diálogo para confirmar el cierre de sesión desde Perfil](screenshots/week08-08-confirmacion-logout-android.png)

### 09. Sesión cerrada

![Formulario público después de cerrar la sesión](screenshots/week08-09-sesion-cerrada-android.png)

## Limitaciones conocidas

- Si CleanPro arranca sin conexión y no puede verificar la sesión, las pantallas privadas permanecen bloqueadas hasta reintentar con conexión.
- Una sesión activa conserva el acceso al catálogo previamente almacenado. El respaldo requiere una descarga válida anterior.
- DummyJSON y MockAPI son servicios de prueba separados. No hay aislamiento de los datos del dispositivo por cuenta.
- Registro, OAuth y ejercicios independientes quedan fuera del entregable del dominio.
- El APK existente es un cliente de desarrollo y requiere Metro.

## Autor

Brayan David García Vera.

Tecnólogo en Análisis y Desarrollo de Software — SENA.

[GitHub](https://github.com/brayan11-ga)
