# Examen final — semana 9

Versión actual: **2.1.0**, código Android **3**. Proyecto de Vicente Sanhueza Mella, PGY4221, profesor Miguel Puebla Cuero.

La [guía de entrega S9](docs/GUIA_ENTREGA_FINAL_S9.md) relaciona los requisitos con sus archivos y explica cómo ejecutar y verificar el proyecto. Los registros actuales están en `evidence/examen-final`; los de S8 se conservan como antecedentes.

Inicio: `npm ci`, `npm run api` y, en otra terminal, `npm start`. Crear una cuenta desde Registro. Para el teléfono, `npm run api:telefono` muestra la dirección de la API que debe configurarse en Ajustes.

Verificaciones: `npm run lint`, `npm run test:unit`, `npm run build`, `npm run test:e2e`, `npm run verify:distribution`. Distribución: `npm run android:release`. Empaquetado: `npm run package:final`; sin video crea un paquete de preparación. El PPT y los binarios se guardan en `../entregables/examen-final`.

La comprobación en Android físico y el video se realizan después. Las capturas E2E corresponden a Edge con vista móvil, geolocalización simulada y selección de archivo; no equivalen a pruebas de hardware. La ficha de tienda es una simulación académica y no una publicación en Google Play.

---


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

`npm test` ejecuta las unitarias de Angular/Vitest y después los recorridos E2E de Playwright. Por separado: `npm run test:unit` y `npm run test:e2e`. Los specs unitarios están junto a los servicios en `src/app/core`; los E2E están en `e2e/src`, como solicita la evaluación 3.

Playwright usa Microsoft Edge instalado y arranca la app de producción y la API. En otro equipo puede cambiarse `channel: 'msedge'` en `playwright.config.ts` o instalar el navegador correspondiente. Ejecutar antes `npm run build`. Capturas verificables en `evidence/`; reporte de ejecución en `playwright-report/` (no versionado).

`src/app/core`: modelos, DBTask, sesión, Guard, HTTP, Storage y plugins. `home`: componentes internos y sus rutas. `pages`: Pages cargados bajo demanda. `shared`: cabecera y contactos. `api`: datos ficticios del servidor. `scripts`: preparación, servidor de prueba, iconos y empaquetado.

Este diseño conserva NgModules, formularios clásicos e inyección por constructor para que el código corresponda al material del curso. Angular 22 usa OnPush por defecto; se configura detección Default y se marca la vista tras operaciones de plugins/persistencia. Las reglas de lint que solo prefieren otras formas de escribir esos patrones están adaptadas explícitamente.

## Alcance académico y entrega

El esquema `sesion_data(user_name TEXT(8), password INTEGER, active INTEGER)` reproduce la práctica docente. La contraseña se valida como texto de cuatro dígitos antes de convertirla para comparar; así `0123` funciona tras reiniciar. Es una autenticación local de demostración: el PIN no está cifrado y un Guard no autoriza operaciones del servidor. `json-server` no tiene autenticación. Usar exclusivamente datos ficticios. El HTTP de red local se habilita en Android para esta API de práctica.

La evaluación 2 cuenta con código, APK de depuración, presentación, guion y video de 6:47 en la carpeta `entregables` del workspace. El repositorio es https://github.com/venuriano/ruta-laboral. La guía no aporta el `db.json` del docente; el archivo incluido es una propuesta propia de demostración y puede sustituirse cuando se entregue el oficial.

## Evaluación 3 / Semana 8

Versión Android 2.0.0, código 2, manteniendo `cl.vicente.rutalaboral`. La rama de trabajo es `evaluacion-3`. La fecha mostrada en AVA al revisar la pauta es 14 de diciembre de 2026, 23:59 de Chile.

- `npm run verify:distribution`: comprueba identidad, versión y SDK entre `config.xml`, Capacitor, Gradle, package.json y manifest web.
- `npm run android:release`: sincroniza Android, genera APK y AAB sin firmar, crea una clave si aún no existe, firma ambos formatos y verifica sus resultados. Requiere JDK 21 y SDK 36. Con las herramientas locales preparadas, usa `.tools` del workspace. `-Offline` solo sirve cuando todas las dependencias están en caché.
- `publicacion/ficha-play-store.html`: abrir en Edge para demostrar el borrador de ficha y sus validaciones. No envía datos a Google ni publica la app.
- `publicacion/PRIVACIDAD_BORRADOR.txt`: explica el tratamiento local y los servicios externos. Aún requiere alojamiento público y revisión antes de publicar.
- `docs/AVANCE_EVALUACION_3.txt`: comparación de entregas, matriz de requisitos y límites de las evidencias.

Capacitor no utiliza `config.xml` como motor nativo. Ese archivo reproduce el contrato exigido por la pauta y un script comprueba los valores efectivos. El módulo raíz adapta el modo de Ionic para iOS, Android y web. La configuración iOS está declarada; no se ha compilado ni probado iOS desde Windows.

Los binarios de release se guardan en `entregables/evaluacion3/android`, fuera del proyecto. La clave de firma y su contraseña están en `.signing`, excluidas de Git y del ZIP. Respaldar ambos archivos en un lugar privado. El APK firmado de release usa una clave distinta de la APK de debug anterior: Android no permite actualizar directamente entre firmas distintas. Para conservar datos de una prueba previa, mantener la app anterior hasta haberlos respaldado; una desinstalación borra los datos locales.

La pauta pide excluir `e2e` y `node_modules` del ZIP. El repositorio conserva `e2e/src`; el empaquetado incluye una referencia de texto de ese spec en `docs/PRUEBAS_E2E_S8.txt`. Al ejecutar `npm run test:e2e` en una copia extraída del ZIP, el script restaura la carpeta desde esa referencia. No sobreescribe pruebas existentes.

Las guías S7/S8 describen herramientas históricas. La implementación usa Vitest y Playwright compatibles con el proyecto existente, conserva la estructura de specs solicitada y documenta los comandos actuales. Keytool crea la clave, `zipalign` alinea el APK antes de firmarlo, `apksigner` firma/verifica el APK y `jarsigner` firma/verifica el AAB. No se usa SHA-1 para las nuevas firmas.

## Referencias de implementación

- [Ionic Angular y navegación](https://ionicframework.com/docs/angular/navigation).
- [SQLite: funcionamiento en web](https://github.com/capacitor-community/sqlite/blob/master/docs/Web-Usage.md). `sql.js` está fijado en 1.11.0 para coincidir con el JavaScript compilado de `jeep-sqlite` 2.8.0.
- [Capacitor Camera](https://capacitorjs.com/docs/apis/camera) y [Geolocation](https://capacitorjs.com/docs/apis/geolocation). Los README incluidos en los paquetes instalados documentan esas versiones concretas.
- [JSONPlaceholder: limitaciones de las escrituras](https://jsonplaceholder.typicode.com/guide/).
- [Herramientas Android](https://developer.android.com/studio) y [JDK 21 de Microsoft](https://learn.microsoft.com/en-us/java/openjdk/download-major-urls).
