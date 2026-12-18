# Ruta Laboral — examen final PGY4221

Vicente Sanhueza Mella · Profesor Miguel Puebla Cuero · Semana 9

Versión 2.1.0 (código Android 3). La aplicación utiliza Ionic Angular y Capacitor. Es un prototipo académico con cuentas locales y oportunidades ficticias.

## Ejecutar el proyecto

Requisitos: Node.js 24 y npm; Microsoft Edge para E2E. Para compilar Android: JDK 21, Android SDK 36 y herramientas de compilación compatibles con el proyecto.

1. `npm ci`
2. En una terminal, `npm run api`.
3. En otra terminal, `npm start` y abrir la dirección indicada.
4. Crear una cuenta desde Registro; no se necesita una contraseña predefinida.

En un teléfono Android: ejecutar `npm run api:telefono` en el PC y configurar la dirección que muestra ese comando en Ajustes de la app. Ambos dispositivos deben estar en la misma red. La API de oportunidades es local; JSONPlaceholder proporciona una demostración independiente de HTTP externo.

## Relación con la pauta

| Criterio | Implementación que revisar | Evidencia reproducible |
| --- | --- | --- |
| Entorno | `package.json`, `angular.json`, `ionic.config.json`, `capacitor.config.ts` | `npm ci`, `npm run build` |
| Framework móvil | `src/app/app.module.ts`, `shared/header.component.ts`, `global.scss` | Ionic Angular con barra superior y área segura |
| Cinco Pages mediante CLI | Módulos y rutas de Login, Register, Opportunities, Opportunity Detail y Map | `evidence/examen-final/generacion-pages.txt`; también existen Home, Perfil, Cámara, Ajustes y API externa |
| Componentes y animaciones | Plantillas de Pages, `home/home.page.ts` y `home/mis-datos.component.ts` | Ionic: ion-input, ion-button, ion-segment, ion-toolbar; animaciones del título y los campos del perfil |
| Experiencia de uso | Formularios, errores, navegación, estados de carga y mapa | E2E con vista móvil; validación física pendiente |
| Estado y persistencia | Servicios de sesión, perfil, SQLite y Storage en `src/app/core` | Recuperación de sesión y perfil tras recarga |
| API REST | `core/api.service.ts`, `api/db.json`, Pages de oportunidades y API externa | GET/POST/PUT/DELETE de oportunidades ficticias y errores HTTP |
| Plugins | `core/device.ts`, Pages de cámara y mapa | Permisos, captura y ubicación; el funcionamiento en hardware debe comprobarse en el teléfono |
| Distribución | `config.xml`, `android/app/build.gradle`, `scripts/build-release.ps1` | APK/AAB y verificaciones de firma; no implica publicación en Play Store |
| Asincronía y datos locales | Caché de API, guards, SQLite y Storage | Unitarias y E2E con desconexión y restauración de sesión |

## Verificaciones

`npm run lint`, `npm run test:unit`, `npm run build`, `npm run test:e2e` y `npm run verify:distribution`.

E2E utiliza Edge, una API de prueba y geolocalización simulada. Sus capturas no acreditan un teléfono físico. El ZIP de código excluye la carpeta `e2e` según la instrucción académica; conserva su contenido en `docs/PRUEBAS_E2E_S9.txt`, que el comando E2E restaura automáticamente.

`npm run android:release` genera APK/AAB y reutiliza la clave privada local cuando existe. Nunca incluir `.signing`, contraseñas o almacenes de claves en GitHub ni en la entrega.

## Antes de enviar

- Instalar el APK firmado y comprobar registro, sesión, perfil persistente, cámara, GPS y desconexión en Android.
- Revisar las capturas del PPT después de esa prueba, sin presentar las imágenes web como hardware.
- Grabar un video de hasta 10 minutos y subirlo por el mecanismo Kaltura indicado en AVA.
- Crear el ZIP final con el proyecto, el PPT y el video. Sin video, el empaquetador produce un ZIP llamado `preparacion`.
- Confirmar que el enlace de GitHub muestra esta versión y que AVA contiene todos los archivos antes del cierre.

La ficha `publicacion/ficha-play-store.html` es una simulación académica con validación de campos. No publica la app. La política de privacidad se conserva como borrador y debe revisarse antes de un lanzamiento real.
