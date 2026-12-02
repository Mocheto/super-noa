# Qué permite el navegador de la tableta para una copia del progreso

Investigación de la issue [#570](https://github.com/Mocheto/super-noa/issues/570), del mapa [#564](https://github.com/Mocheto/super-noa/issues/564). Consultado el 02-12-2026 en fuentes primarias: MDN y sus datos de compatibilidad (`mdn/browser-compat-data`), web.dev, el código de Chromium, el blog y el Bugzilla de WebKit y la ayuda de Chrome. No se ha probado aún en la Xiaomi Pad 6 ni en un iPad: lo marcado como «a comprobar» pide una prueba en el dispositivo.

Contexto: el progreso vive en `localStorage` con la clave `super-noa-progress-v1` (unos 21 KB). La pregunta es qué protege ese dato y cómo sacar una copia fuera del navegador para volver a meterla.

## Resumen

- **`navigator.storage.persist()` no sirve como copia.** En Chrome y en Safari no pregunta nada: el navegador lo concede o lo niega en silencio según sus heurísticas. Si se concede, solo protege del **desalojo automático** por falta de espacio. No protege de «borrar datos de navegación», ni de «borrar y restablecer» el sitio, ni de que se pierda la tableta. Merece la pena pedirlo (es una línea y no molesta), pero no basta.
- **El límite de 7 días de Safari** (ITP borra `localStorage` tras siete días de uso de Safari sin interacción con el sitio) es el riesgo más serio en iPad/iPhone. Las apps de pantalla de inicio llevan su propio contador y WebKit dice que no espera borrarles los datos. Para Noa, que juega a menudo, el contador se reinicia al jugar; el riesgo es dejar el juego un par de semanas en Safari.
- **Descargar un archivo** generado con `Blob` + `<a download>` funciona en Chrome para Android y en Safari desde iOS/iPadOS 13 (va a la carpeta Descargas o a Archivos). El archivo queda fuera del navegador: borrar los datos del sitio no lo toca. **Volver a abrirlo** con `<input type="file">` funciona en los dos (abre el selector del sistema).
- **Web Share con archivos** existe en Chrome para Android (desde 76) y Safari (desde 14), pero **Chrome rechaza `.json`**: solo admite una lista cerrada de extensiones y tipos (texto plano `.txt` sí). Hay que compartir el progreso como `.txt` con tipo `text/plain`.
- **PWA o TWA** no cambian la copia: descargar, abrir y compartir siguen igual. En Android la app instalada comparte el almacenamiento de Chrome (borrar los datos de Chrome también la borra). En iPad, la app de pantalla de inicio tiene almacenamiento **propio**, separado de Safari, lo que la libra del límite de 7 días y suele conseguir `persist()`, pero **no hereda el progreso de Safari**: hay que llevarlo con la copia.
- **Recomendación**: copia por archivo que hace una persona adulta (botón «Guardar copia» que descarga y, si se puede, comparte un `.txt` con el JSON del progreso, y botón «Cargar copia» con `<input type="file">`), más `persist()` pedido en silencio al empezar. Detalle al final.

## 1. `navigator.storage.persist()`

### Qué hace

MDN: el almacenamiento por defecto es «best-effort» y dura mientras el origen no pase su cuota, el dispositivo tenga espacio y el usuario no lo borre. Con persistencia, los datos «only evicted, or deleted, if the user chooses to» ([MDN, cuotas y criterios de desalojo](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)). El desalojo por presión de espacio salta los orígenes persistentes. La lista de lo protegido incluye Local Storage, IndexedDB, Cache API y service workers ([web.dev, Persistent storage](https://web.dev/articles/persistent-storage)).

`persist()` devuelve una promesa con `true` o `false`; «The browser may or may not honor the request», solo va en contexto seguro (HTTPS, como GitHub Pages) y no en workers ([MDN, StorageManager.persist](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist)). Soporte según `browser-compat-data`: Chrome 55 (y Chrome para Android), Safari 15.2.

### Chrome en Android (Xiaomi Pad 6)

- **No pregunta.** Chrome «automatically handle[s] the permission request, and do not show any prompts to the user» ([web.dev](https://web.dev/articles/persistent-storage)).
- **Cuándo lo concede**: si el sitio se considera importante, por heurísticas: nivel de interacción con el sitio, si está **instalado o en marcadores**, y si tiene permiso de notificaciones. Si no, se niega en silencio y se puede volver a pedir más tarde con los mismos criterios (misma fuente). Para Super Noa: instalarlo como app o añadirlo a marcadores lo hace mucho más probable; jugar a menudo también suma.
- No sube la cuota (Chromium da el 60 % del disco en los dos modos) ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)). Con 21 KB la cuota no es un problema.

### Safari en iPad/iPhone

- **No pregunta** tampoco: Safari, como Chromium, aprueba o deniega según la interacción del usuario con el sitio ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)).
- WebKit (Safari 17, iOS/iPadOS 17) concede «based on heuristics like whether the website is opened as a Home Screen Web App» ([WebKit, Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/)). En la pestaña de Safari normal es probable que devuelva `false`; abierto desde la pantalla de inicio, es probable que `true` (a comprobar).
- Desalojo por espacio: por origen, el menos usado recientemente primero; los orígenes persistentes o con una página abierta pueden quedar fuera (misma fuente).

### Qué no protege

| Riesgo | ¿Lo evita `persist()`? | Fuente |
|---|---|---|
| Desalojo automático por falta de espacio | **Sí** | MDN, web.dev |
| La persona borra «cookies y datos de sitios» o los datos de navegación | **No**. Chrome borra con ello Web Storage e IndexedDB | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [Ayuda de Chrome](https://support.google.com/chrome/answer/2392709?hl=en&co=GENIE.Platform%3DAndroid) |
| Borrar y restablecer el sitio en su configuración | **No** («only deleted if the user chooses to remove it using their site settings») | [web.dev](https://web.dev/articles/persistent-storage) |
| Navegación privada | **No**: se borra al acabar | MDN |
| Desinstalar la PWA | **Depende** y no es fiable: «Deleting the icon may not clear the storage», varía por sistema y navegador. En Android el dato está en Chrome; en iPad, la app tiene su propio almacenamiento y se va con ella (a comprobar) | [web.dev, Learn PWA: installation](https://web.dev/learn/pwa/installation) |
| Límite de 7 días de Safari (ITP) | No está documentado que la persistencia lo evite; lo que lo evita es la app de pantalla de inicio (ver abajo) | WebKit |
| Tableta perdida, rota o restablecida, o cambio de tableta | **No** | — |

### El límite de 7 días de WebKit

Con la prevención de rastreo activada (lo normal), si un origen no tiene interacción (toque o clic) en los últimos siete días de uso de Safari, se borran sus datos creados por script ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)). Lo que se borra: IndexedDB, **LocalStorage**, SessionStorage, media keys y registros y caché de service workers. Se cuentan los días de uso de Safari, no días de calendario, y cualquier interacción con el sitio reinicia la cuenta ([WebKit, Full Third-Party Cookie Blocking and More](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)).

Las apps de pantalla de inicio «have their own counter of days of use» y WebKit dice «We do not expect the first-party in such a web application to have its website data deleted»; lo trataría como un fallo grave (misma fuente).

Consecuencia: en Safari, si Noa deja de jugar mientras se usa Safari para otras cosas una semana, el progreso se puede borrar. Abierto desde la pantalla de inicio, no.

## 2. Descargar un archivo generado

Generar el archivo en el navegador (`new Blob([json], { type })`, `URL.createObjectURL`, un `<a download="super-noa-progreso.txt">` y `click()`) no necesita servidor.

- **Chrome para Android**: el atributo `download` es compatible desde siempre (Chrome 14 en escritorio; Android lo hereda). La restricción de Chrome 65 es para descargas de otro origen, no para `blob:` del mismo ([browser-compat-data, `a.download`](https://github.com/mdn/browser-compat-data/blob/main/html/elements/a.json)). El archivo va a la carpeta Descargas del sistema y Chrome muestra el aviso de descarga.
- **Safari en iPad/iPhone**: `download` desde iOS/iPadOS 13 (`browser-compat-data`), que es cuando Safari para iPad estrenó «a download manager with background downloads» ([notas de Safari 13](https://developer.apple.com/documentation/safari-release-notes/safari-13-release-notes)). El archivo va a la carpeta Descargas de la app Archivos (configurable en los ajustes de Safari). Desde la pantalla de inicio hubo un fallo en que `download` no hacía nada ([WebKit bug 209407](https://bugs.webkit.org/show_bug.cgi?id=209407)); se cerró como resuelto en iOS 14.3, sin versión oficial: a comprobar en el iPad.
- **Qué sobrevive**: el archivo descargado es un archivo del dispositivo. La ayuda de Chrome lista lo que borra «borrar datos de navegación» (historial, cookies y datos de sitios, caché…) y no incluye los archivos descargados ([Ayuda de Chrome](https://support.google.com/chrome/answer/2392709?hl=en&co=GENIE.Platform%3DAndroid)). Sí se pierde con la tableta, salvo que se lleve a otro sitio (Drive, correo, ordenador).
- Debe llamarse en respuesta a un toque, para que el navegador no lo trate como descarga no pedida.

## 3. Volver a abrirlo con `<input type="file">`

`<input type="file">` abre el selector de archivos del sistema en los dos: en Android, el selector de documentos (Descargas, Drive…); en iPad, Archivos (y fotos). El archivo se lee con `file.text()` y se valida con la misma lectura y migración de `progress.ts`.

- El filtro `accept` puede ocultar el archivo si el sistema no reconoce su tipo. Lo prudente es `accept=".txt,.json,text/plain,application/json"` o ninguno, y validar el contenido (a comprobar en los dos dispositivos).
- No hay forma de abrir un archivo sin que la persona lo elija: la restauración siempre es manual.
- Al cargar una copia en otra pestaña abierta, `App.tsx` ya adopta los cambios con el evento `storage`.

## 4. Web Share con archivos

`navigator.share({ files: [file] })`, comprobando antes `navigator.canShare({ files })`, abre la hoja de compartir del sistema. Debe llamarse «in response to a user action such as a click» ([web.dev, Web Share](https://web.dev/articles/web-share)).

- **Soporte** (`browser-compat-data`): Chrome para Android, `share` desde 61 y archivos desde 76; Safari (iOS/iPadOS), `share` desde 12.1, `canShare` y archivos desde 14. En Android WebView **no** existe, lo que importa para una TWA mal configurada o una envoltura con WebView (ver punto 5).
- **Tipos admitidos en Chrome**: lista cerrada en el código de Chromium ([FILE_TYPES.md](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/modules/webshare/FILE_TYPES.md); en Android, `ShareServiceImpl.java`, que comprueba **extensión y tipo MIME**). Entran pdf, audio, imagen, vídeo y texto (`.txt`/`.text` como `text/plain`, `.csv`, `.css`, `.html`). **`.json` y `application/json` no están**: `canShare` devuelve `false` y `share` falla con permiso denegado. Por eso la copia debe ser `super-noa-progreso.txt` con tipo `text/plain` (su contenido puede ser JSON).
- **Safari**: WebKit no publica una lista equivalente; con `.txt` no debería haber problema (a comprobar). La hoja de iPad ofrece «Guardar en Archivos», AirDrop, Mensajes y Mail.
- **Ventaja**: lleva la copia directamente fuera del dispositivo (Drive, correo, WhatsApp a un adulto), que protege también de perder la tableta. **Inconveniente**: depende de las apps instaladas; en Android no siempre hay un destino «guardar en archivos» en la hoja.

## 5. PWA instalada y TWA

### Android (Chrome)

- **PWA instalada (WebAPK)**: es una envoltura fina que usa Chrome para pintar ([Chromium, arquitectura de webapps en Android](https://chromium.googlesource.com/chromium/src/+/main/components/webapps/docs/android_architecture.md)). Varias instalaciones del mismo sitio «use the same storage» ([web.dev, Learn PWA](https://web.dev/learn/pwa/installation)). En la práctica el progreso es el mismo que en la pestaña de Chrome: instalarla no lo pierde ni lo duplica, y borrar los datos de Chrome lo borra también.
- **TWA**: «share cookies and storage with the user's main Chrome profile» ([Chromium, arquitectura](https://chromium.googlesource.com/chromium/src/+/main/components/webapps/docs/android_architecture.md)). Por eso desinstalar la app de Play no borra el progreso (sigue en Chrome), y «borrar datos» de la app tampoco: se borra desde Chrome. Ninguna fuente oficial describe qué pasa con los datos al desinstalar; a comprobar.
- **Qué cambia**: estar instalada es una de las heurísticas de `persist()`, así que es más probable que lo conceda. Descargar, abrir y compartir funcionan igual porque lo pinta Chrome. Si una envoltura usara WebView en lugar de Chrome, Web Share no existiría.

### iPad/iPhone (app de pantalla de inicio)

- Tiene almacenamiento **aislado** de Safari: el sistema la ejecuta aparte, con «isolated storage», y cada instalación tiene el suyo ([web.dev, Learn PWA](https://web.dev/learn/pwa/installation)). **El progreso jugado en Safari no aparece en la app** y viceversa: hay que pasarlo con una copia. Al borrar el icono se borra su almacenamiento (a comprobar).
- Queda fuera del límite de 7 días de Safari (contador propio, ver punto 1) y es la heurística que WebKit cita para conceder `persist()`.
- Cuota: la misma que el navegador, en torno al 60 % del disco ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)).
- Descargar funciona desde iOS 14.3 (ver punto 2); Web Share y `<input type="file">`, igual que en Safari.

## 6. Recomendación para la copia del progreso

1. **Pedir `persist()` en silencio** al arrancar (y otra vez tras instalar). No pregunta nada en Chrome ni en Safari, no tiene coste y protege del desalojo por espacio. Guardar el resultado no hace falta; como mucho, mostrarlo en Ajustes para adultos.
2. **Copia por archivo en Ajustes, tras la puerta para adultos** (`puertaAdultos.ts`):
   - «Guardar copia»: genera `super-noa-progreso-AAAA-MM-DD.txt` (`text/plain`, el JSON del progreso con su `version`). Si `navigator.canShare({ files })` es `true`, abre la hoja de compartir (para mandarla a Drive, al correo o a Archivos); si no, o si se cancela, la descarga con `<a download>`.
   - «Cargar copia»: `<input type="file">` sin `accept` restrictivo, que lee, valida y migra con la lógica de `progress.ts` y pide confirmar antes de sustituir (o fusiona con `fusionarProgreso`, que nunca hace retroceder la campaña).
   - Usar `.txt` y no `.json`, porque Chrome no comparte `.json`.
3. **En iPad, instalar en la pantalla de inicio** y pasar a la app el progreso de Safari con «Guardar copia» y «Cargar copia». Así se evitan los 7 días.
4. Opcional: un recordatorio para adultos si la última copia tiene más de N semanas (fecha de la última copia guardada en el progreso, campo opcional).
5. Lo que queda por comprobar en los dispositivos: resultado de `persist()` en Chrome (pestaña e instalada) y en Safari (pestaña y pantalla de inicio); descarga desde la app de pantalla de inicio de iPad; que el selector muestre el `.txt`; y la hoja de compartir con `.txt` en los dos.

## Fuentes

- MDN, [Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) y [StorageManager.persist()](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist).
- MDN, [browser-compat-data](https://github.com/mdn/browser-compat-data): `api/Navigator.json` (`share`, `canShare`), `api/StorageManager.json` (`persist`), `html/elements/a.json` (`download`).
- web.dev, [Persistent storage](https://web.dev/articles/persistent-storage), [Integrate with the OS sharing UI with the Web Share API](https://web.dev/articles/web-share) y [Learn PWA: Installation](https://web.dev/learn/pwa/installation).
- WebKit, [Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/), [Full Third-Party Cookie Blocking and More](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) y [bug 209407](https://bugs.webkit.org/show_bug.cgi?id=209407).
- Apple, [Safari 13 Release Notes](https://developer.apple.com/documentation/safari-release-notes/safari-13-release-notes).
- Chromium, [Web Share: Permitted File Extensions](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/modules/webshare/FILE_TYPES.md), [`share_service_impl.cc`](https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/webshare/share_service_impl.cc) y [Android webapps architecture](https://chromium.googlesource.com/chromium/src/+/main/components/webapps/docs/android_architecture.md).
- Ayuda de Chrome, [Borrar datos de navegación (Android)](https://support.google.com/chrome/answer/2392709?hl=en&co=GENIE.Platform%3DAndroid).
