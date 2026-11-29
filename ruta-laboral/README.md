# Ruta Laboral — SkeletonAPP

Proyecto académico Ionic Angular para PGY4221, desarrollado desde cero a partir de la guía de semanas 1 a 6. Ruta Laboral ayuda a una persona que inicia su trayectoria profesional a reunir sus datos, experiencia y certificaciones, y organizar oportunidades en un tablero. El nombre técnico de Ionic es `SkeletonAPP`; la carpeta y el producto se llaman Ruta Laboral.

## Ejecutar en Windows

Requisitos: Node.js 24 y npm. Las versiones exactas están en `package-lock.json`.

```powershell
cd 'ruta-laboral'
npm ci
npm run api
```

Mantener esa terminal abierta. En otra terminal, desde la misma carpeta:

```powershell
npm run build
npm run preview
```

Abrir **http://localhost:4173**. Crear una cuenta en la app: usuario de 3 a 8 letras/números y contraseña de exactamente 4 dígitos. No hay credenciales predeterminadas. `0123` es una entrada válida. El usuario queda con sesión activa al registrarse.

Para desarrollo: `npm start` (http://localhost:4200). El arranque web sin Internet requiere la compilación de producción y `npm run preview`, porque el service worker se desactiva durante desarrollo. En Android los archivos web van incluidos en el APK.

## Funcionalidades

- Login, Registro, Home, Oportunidades, Detalle, Crear/Editar, Comunidad, Mapa, Ajustes y Page 404: diez Pages.
- Home con rutas hijas y segmentos Mis Datos, Experiencia Laboral y Certificaciones.
- Validaciones, MatDatepicker, mensaje Mostrar y Limpiar con animación Ionic de un segundo; segunda animación Ionic en el título de Home.
- SQLite real para cuentas, sesión y perfil; experiencias y certificaciones con CRUD y separación por usuario.
- Ionic Storage para sesión por clave/valor, respuestas HTTP y configuración del servidor.
- Route Guards que esperan la recuperación de sesión; cierre con actualización de SQLite y Storage y limpieza de la pila Ionic.
- API falsa `json-server`, CRUD de oportunidades y usuarios/contactos. Se conserva en `api/db.json`.
- JSONPlaceholder: listado, consulta por ID, POST, PUT y DELETE de posts. Las escrituras son simuladas por ese servicio; la app lo comunica y no las presenta como persistencia remota.
- Cámara Capacitor: foto del perfil; en navegador, selección de un archivo; recuperación de resultado si Android reinicia el proceso.
- Geolocalización Capacitor: mapa Google con marcador, coordenadas y precisión. Seguimiento detenido al salir o pasar a segundo plano. Última posición guardada identificada como anterior.
- Respuestas API disponibles sin red tras una consulta exitosa; estados de carga, error, vacío y copia local con fecha. Un HTTP 404 no se presenta como desconexión.

## Recorrido de comprobación

1. Abrir directamente `/opportunities` sin cuenta: vuelve a Login.
2. Intentar entradas inválidas; crear una cuenta válida.
3. Guardar perfil con fecha, recargar y comprobar recuperación. Mostrar abre mensaje; Limpiar vacía el formulario sin borrar el perfil ya guardado hasta volver a guardar.
4. Agregar, editar y eliminar experiencia y certificaciones; revisar que los campos de término/vencimiento dependan del checkbox y las fechas sean coherentes.
5. Con la API encendida, consultar, crear, editar y eliminar una oportunidad. En Ajustes, Cargar contactos permite el CRUD de usuarios de práctica de `/users`.
6. En Comunidad, consultar posts y enviar operaciones. Leer el mensaje que explica la simulación del servidor.
7. En Oportunidades, esperar a que cargue. En herramientas del navegador, Network → Offline. Recargar: reaparece el tablero y el aviso de copia local. Consultar un detalle y volver al perfil. Restablecer la conexión y actualizar.
8. Elegir foto y guardar el perfil. Obtener ubicación autorizando el permiso; ver marcador y coordenadas. Salir hacia Ajustes y comprobar “Sin seguimiento”.
9. Cerrar sesión. Abrir directamente `/home/experiencia`: vuelve a Login. Ingresar con la misma cuenta y contraseña.
10. Abrir una ruta inválida: muestra Page 404. Consultar `/opportunities/no-existe`: muestra HTTP 404 de la API, un caso distinto.

## Android físico

El APK de depuración se obtiene con JDK 21, SDK Android 36 y Gradle del proyecto:

```powershell
npm run android:sync
cd android
.\gradlew.bat :app:assembleDebug -Pandroid.overridePathCheck=true
```

Salida: `android/app/build/outputs/apk/debug/app-debug.apk`. El APK de debug permite probar; no es una publicación en Play Store. En este computador también puedes ejecutar `scripts/build-android.ps1` desde PowerShell: utiliza las herramientas locales ya preparadas y contempla la carpeta con acentos.

Instalar en el teléfono Android 7 o superior. Conectar computador y teléfono a la misma red. Ejecutar `npm run api` en el computador y configurar en Ajustes la URL `http://IP_DEL_COMPUTADOR:3001`. La dirección `10.0.2.2` predeterminada en Android corresponde a un emulador, no al teléfono. El navegador puede usar `http://localhost:3001`. Si Windows consulta por el firewall, habilitar el servidor Node solo en la red privada donde se realizará la prueba.

El mapa requiere Internet para sus imágenes; las coordenadas y los datos ya guardados se recuperan localmente. GPS puede funcionar sin datos móviles. Las pruebas del navegador con coordenadas simuladas no reemplazan comprobar GPS y captura de foto en el teléfono.

## Pruebas y organización

```powershell
npm test
npm run lint
```

Las pruebas Playwright usan Microsoft Edge instalado y arrancan la app de producción y la API. En otro equipo puede cambiarse `channel: 'msedge'` en `playwright.config.ts` o instalar el navegador correspondiente. Ejecutar antes `npm run build`. Capturas verificables en `evidence/`; reporte de ejecución en `playwright-report/` (no versionado).

`src/app/core`: modelos, DBTask, sesión, Guard, HTTP, Storage y plugins. `home`: componentes internos y sus rutas. `pages`: Pages cargados bajo demanda. `shared`: cabecera y contactos. `api`: datos ficticios del servidor. `scripts`: preparación, servidor de prueba, iconos y empaquetado.

Este diseño conserva NgModules, formularios clásicos e inyección por constructor para que el código corresponda al material del curso. Angular 22 usa OnPush por defecto; se configura detección Default y se marca la vista tras operaciones de plugins/persistencia. Las reglas de lint que solo prefieren otras formas de escribir esos patrones están adaptadas explícitamente.

## Alcance académico y entrega

El esquema `sesion_data(user_name TEXT(8), password INTEGER, active INTEGER)` reproduce la práctica docente. La contraseña se valida como texto de cuatro dígitos antes de convertirla para comparar; así `0123` funciona tras reiniciar. Es una autenticación local de demostración: el PIN no está cifrado y un Guard no autoriza operaciones del servidor. `json-server` no tiene autenticación. Usar exclusivamente datos ficticios. El HTTP de red local se habilita en Android para esta API de práctica.

No se incluyeron presentaciones ni video: se prepararán después de terminar y revisar la app, según el encargo. La publicación en GitHub queda para cuando exista el repositorio. La guía no aporta el `db.json` del docente; el archivo incluido es una propuesta propia de demostración y puede sustituirse cuando se entregue el oficial.

## Referencias de implementación

- [Ionic Angular y navegación](https://ionicframework.com/docs/angular/navigation).
- [SQLite: funcionamiento en web](https://github.com/capacitor-community/sqlite/blob/master/docs/Web-Usage.md). `sql.js` está fijado en 1.11.0 para coincidir con el JavaScript compilado de `jeep-sqlite` 2.8.0.
- [Capacitor Camera](https://capacitorjs.com/docs/apis/camera) y [Geolocation](https://capacitorjs.com/docs/apis/geolocation). Los README incluidos en los paquetes instalados documentan esas versiones concretas.
- [JSONPlaceholder: limitaciones de las escrituras](https://jsonplaceholder.typicode.com/guide/).
- [Herramientas Android](https://developer.android.com/studio) y [JDK 21 de Microsoft](https://learn.microsoft.com/en-us/java/openjdk/download-major-urls).
