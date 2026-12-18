# Registro de comprobaciones

Registro histórico de la evaluación 2. La evaluación 3 tiene sus resultados del 13/12/2026 en `evidence/evaluacion3/` y su comparación en `docs/AVANCE_EVALUACION_3.txt`. El código E2E se movió de `tests/app.spec.ts` a `e2e/src/app.e2e-spec.ts`.

Fecha: 29 de noviembre de 2026. Datos y cuentas creados para las pruebas son ficticios.

## Aplicación web

Se compiló la aplicación de producción y se ejecutó en Microsoft Edge mediante Playwright. Las comprobaciones usan SQLite WASM con persistencia real en IndexedDB, Ionic Storage, la API local `json-server` y solicitudes reales a JSONPlaceholder. El GPS se prueba con coordenadas controladas y la cámara mediante selección de un archivo; esto no prueba el hardware de un teléfono.

| Recorrido                                | Resultado observado                                                                                                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login inválido y ruta privada sin sesión | No permite ingresar con formatos inválidos y redirige a Login.                                                                                                                                    |
| Registro, cierre y nuevo acceso          | Cuenta creada, sesión persistida y contraseña `0123` aceptada tras recargar/cerrar sesión. Contraseña incorrecta rechazada.                                                                       |
| Perfil, Material, Mostrar y Limpiar      | MatDatepicker selecciona fecha; Mostrar presenta nombre/apellido; guardar y recargar recupera el perfil; Limpiar vacía el formulario.                                                             |
| Experiencia laboral                      | Creación, edición, consulta y eliminación; recuperación tras recargar; año de término aparece cuando corresponde.                                                                                 |
| Certificaciones                          | Creación, edición, consulta y eliminación; fecha de vencimiento condicional; datos recuperados después de recargar.                                                                               |
| Separación de cuentas                    | Una cuenta nueva no ve la certificación guardada por la cuenta anterior.                                                                                                                          |
| Oportunidades por HTTP                   | GET listado/ID, POST, PUT y DELETE comprobados contra json-server. Se vuelve a las seis oportunidades iniciales.                                                                                  |
| Usuarios/contactos por HTTP              | GET listado/ID, POST, PUT y DELETE comprobados; se conserva solo el usuario de demostración inicial.                                                                                              |
| JSONPlaceholder                          | Ocho posts obtenidos; consulta por ID y respuestas de POST/PUT/DELETE verificadas. La UI informa que las escrituras son simuladas.                                                                |
| Ruta Angular inexistente                 | Page 404 con regreso controlado.                                                                                                                                                                  |
| Recurso HTTP inexistente                 | Mensaje HTTP 404 independiente del caso sin red.                                                                                                                                                  |
| Recuperación sin Internet                | Después de una consulta exitosa, desconectar realmente el navegador y recargar recupera oportunidades, detalle y perfil; los posts también conservan su copia. Al reconectar vuelve a actualizar. |
| Sin red y sin copia anterior             | Muestra error y no inventa oportunidades disponibles.                                                                                                                                             |
| Cámara web                               | El archivo elegido aparece en el perfil.                                                                                                                                                          |
| Geolocalización web                      | Coordenadas de prueba y precisión visibles; al salir, Ajustes muestra “Sin seguimiento”.                                                                                                          |
| Diseño                                   | Capturas inspeccionadas en 1440×1100 y 390×844; barra móvil desplazable sin desbordamiento del documento.                                                                                         |
| Código                                   | Compilación de producción y lint pasan; se conserva un lockfile de dependencias.                                                                                                                  |

La ejecución final de `npm test` completó los **cuatro recorridos: 4/4 aprobados**. `npm run build` y `npm run lint` también finalizaron correctamente. El registro está en `evidence/pruebas-web.txt` y el código de pruebas en `tests/app.spec.ts`. Las capturas en `evidence/` son de la aplicación ejecutada, no mockups de funciones futuras.

## Android

La compilación Android terminó con **BUILD SUCCESSFUL** y se generó `app-debug.apk`. `apksigner verify --verbose` confirmó una firma APK v2 válida. `aapt dump badging` confirmó `cl.vicente.rutalaboral`, nombre Ruta Laboral, versión 1.0, mínimo API 24 (Android 7), objetivo API 36 y arquitecturas arm64-v8a, armeabi-v7a, x86 y x86_64. Es un APK de depuración.

Todavía no se ha comprobado un teléfono físico: ADB no encontró dispositivos conectados. No se debe presentar la prueba de coordenadas simuladas como GPS real ni la selección web como captura nativa.

Comprobación que debe realizarse con el teléfono del estudiante:

1. Instalar el APK de debug, abrir y crear una cuenta nueva.
2. Guardar perfil/experiencia/certificaciones, cerrar la app desde recientes y abrir: confirmar que se recuperan.
3. Iniciar la API en el computador, conectar ambos equipos a la misma Wi-Fi y configurar su IP en Ajustes. Probar GET/POST/PUT/DELETE de una oportunidad ficticia.
4. Tomar una foto con la cámara del teléfono, guardarla y reabrir la app para confirmar recuperación. Cancelar una segunda captura y comprobar que no se pierde el perfil.
5. Autorizar GPS, verificar mapa/marcador/coordenadas, salir a Ajustes y comprobar seguimiento detenido. Repetir denegando el permiso: debe mostrar un mensaje y permitir continuar usando la app.
6. Consultar oportunidades con conexión, cerrar, desactivar Wi-Fi/datos y abrir: confirmar copia local y navegación. El mapa puede necesitar conexión para su imagen, aunque las coordenadas anteriores siguen disponibles.
7. Cerrar sesión, volver a abrir y comprobar que las rutas privadas no dejan entrar. Volver a ingresar con la misma cuenta.

## Pendientes que no se declaran realizados

- Prueba física de cámara, GPS y ciclo de vida Android.
- Ejecución de Ionic Labs como herramienta histórica del ejercicio inicial; se usó la vista móvil real del navegador en esta implementación.
- Repositorio remoto: se integrará cuando el estudiante lo cree, según su indicación.
- PPT y video: etapa posterior al desarrollo, solicitada expresamente por el estudiante.
- Envío a AVA: no se ha realizado ni se ha comprobado la fecha vigente en la plataforma durante esta tarea.
