## 3.12.0 — instaladores .exe grandes en Google Drive

- Nuevo campo `externos` en `version.json` (lista de `{nombre, url, size, sha256, nota}`): muestra un recuadro «Instalador para Windows (en Google Drive)» con el mensaje de que el servidor no deja subir archivos de más de 25 MB. Solo enlaces `https://`. Oculta el aviso «el .exe todavía no existe».
- Business 2.20.2 (27,8 MB) y ZYHT32 IDE 1.12.0 (54,7 MB) apuntan a su carpeta de Drive («Cualquier persona con el enlace»). Los .exe los sube el CEO a esas carpetas; si se reconstruyen, hay que actualizar `size` y `sha256`.
- Zyphora 2.1.0 y Grabador 1.0.1 también van por Drive: no se guardan .exe en la web para no llenar el espacio. Los 4 .exe viven en las carpetas de Drive del CEO (zyh/…), cada uno con su `size` y `sha256` en `externos`.

## 3.11.0 — instalador .exe de Zyphora 2.1.0

- `Zyphora_Setup_2.1.0.exe` (13,7 MB, SHA-256 28ec2bc0…ac386) en `productos/zyphora/2.1/paquete/`. Construido con Wine, sin firma digital, sin probar en un Windows real; el aviso de la ficha lo dice.
- Va en `paquetes/4_zyphora_exe.zip`; el de Grabador sigue en `paquetes/3_grabador_exe.zip` (cada .exe en su zip para no pasar los 25 MB de GitHub).
- Siguen pendientes por tamaño (Cloudflare no sirve archivos de más de 25 MiB): Business 27,8 MB y ZYHT32 IDE 54,7 MB; hay que reconstruirlos más livianos.

## 3.10.0 — instalador .exe de ZYH Grabador

- `ZYH_Grabador_Setup_1.0.1.exe` (22,9 MB, construido con Wine, sin firma digital, sin probar en un Windows real) en `productos/grabador/1.0.1/paquete/`. SHA-256 lo calcula la web sola.
- Va en un zip aparte (`paquetes/3_grabador_exe.zip`) porque junto con los demás productos pasaría los 25 MB por archivo de GitHub.
- Pendientes por tamaño (Cloudflare no sirve archivos de más de 25 MiB): `ZYH_Business_Setup_2.20.2.exe` (27,8 MB) y `ZYHT32_IDE_Setup_1.12.0.exe` (54,7 MB). Zyphora 2.1.0 .exe aún no recibido.

# ZYH Web — tu servidor gratis

Esta carpeta es la web de ZYH Studios: cuentas ZYH, paquetes y licencias. También es la
que responde a las apps cuando preguntan si tienes plan.

Corre en **Cloudflare Workers**, que tiene un plan **gratis de verdad** (no es una prueba de
30 días y no pide tarjeta para empezar). Con la base de datos D1, también gratis, no hay que
pagar nada para arrancar.

## Novedades de la 3.9.2
- **Windows (.exe y .msi) en la web.** Ponlos en `public/productos/<app>/<versión>/paquete/` y salen solos con tarjeta «Windows (instalador .exe/.msi)», tamaño y SHA-256. El filtro `soloInstaladores` ahora deja pasar `.msi`. Al aparecer un instalador de Windows, desaparecen solas las líneas «el .exe todavía no existe» de requisitos y limitaciones. `/api/avisos` y el asistente también los cuentan (una sola cifra por sistema).
- **APK de Android (Zyphora 2.1.0 y Business 1.20.1): NO están en esta web.** Vienen firmados con una llave de PRUEBA y su certificado lleva el correo personal; publicarlos lo dejaría visible. Cuando estén firmados con la llave oficial, van en `public/productos/zyphora/2.1/paquete/` y `public/productos/business/1.20/paquete/`.

## Novedades de la 3.9.1
- **Botones de PayPal creados** (en tu cuenta, 29-dic-2026): los 8 servicios y el paquete de ZYH Express ya tienen su ID en `express.json` (precios de «desde»: QR 0,50 · Afiches 1,25 · Logos 1,25 · Catálogos 2,50 · Video 2,00 · Excel 1,25 · Python 3,75 · Web 6,25 · Kit 2,50).
  Se comprobó en el navegador que un enlace de pago de PayPal también sirve como botón de carrito (mismo ID), así que los planes que tenían solo `boton` (Business Pro, Compressor Pro, Bridged) usan ese mismo ID como `carrito`. Esto último solo se probó con Business Pro y V-Pro.
- Donaciones: todavía sin botones de carrito, porque los montos los define el CEO. Cuando estén, se crean en PayPal y sus IDs van en `pagos.json › donaciones`.

## Novedades de la 3.9.0
- **Carrito de PayPal para todo.** Página `#/carrito` (enlace «🛒 Carrito» en la barra) con el carrito de PayPal, y botón «agregar al carrito» en ZYH Express y en las donaciones.
  Los botones de carrito se crean en PayPal (Enlaces y botones de pago › Botones de pago) y su ID se pone así:
  - ZYH Express: campo `"carrito": "ID"` de cada servicio y paquete en `public/express.json`.
  - Donaciones: `public/pagos.json` › `"donaciones": { "1": "ID", "3": "ID", "5": "ID", "10": "ID" }` (monto → ID). Los botones de PayPal.me siguen funcionando.
  - Planes: `"carrito"` de cada plan en el `config.json` de la app (Business Pro, Compressor Pro y los tres de Bridged todavía no lo tienen).
  Sin ID, el botón dice «Pago disponible pronto». Los pagos no se confirman solos: se pega el ID de la transacción en Mi cuenta (planes) o en «Pídenos algo» (Express).
- **Novedades a mano:** `public/novedades-extra.json` (primera: ZYHT32 pasa a ARM, muy pronto). Salen arriba en «Últimas actualizaciones».

## Novedades de la 3.8.0
- **Zyphora 2.1.0 (beta, código 15)**: nueva carpeta `public/productos/zyphora/2.1/` con el `.deb`. Trae mensajes en paquetes de 200 comprimidos, envío por lotes y avisos de versión (usa las rutas de la 3.7.0).
  El `.deb` que llegó traía el correo personal como «Maintainer»; se rehízo solo con ese campo cambiado a `ZYH Studios <soporte@zyhstudios.invalid>`. Su SHA-256 es el que muestra la web, no el del zip original.
- **No se publicaron los APK**: vienen firmados con una llave de prueba y el certificado lleva el correo personal. Cuando haya APK con las llaves oficiales se ponen en `paquete/`.
- **Windows**: el `.exe` NO está construido ni probado. El kit para construirlo en GitHub Actions va aparte (`ZYH_Zyphora_Windows_para_construir.zip`).
- **Logos** (`public/productos/<app>/logo.png`): Business, Zyphora y Grabador usan el ícono real de la app. ZYHT32 IDE, Bridged, Browser, Compressor y ZVID tenían la Z de ZYH Studios y ahora tienen un logo propuesto (no es el de las apps: la IDE en la app sigue usando una Z, y de las otras no tengo los paquetes). Remote y ZYHT32 OS ya tenían el suyo.

## Novedades de la 3.7.0
- **Zyphora web y ZYH Business web apagadas por ahora.** Se quitaron los enlaces, los botones, la guía y los archivos (`public/business/app`, `public/zyphora/app`),
  y `/zyphora/app*` y `/business/app*` ya no pasan por el Worker. Para volver a encenderlas: `WEBAPPS_ON = true` en `src/worker.js`,
  `"webAppsActivas": true` en `package.json` y volver a poner las rutas en `run_worker_first` de `wrangler.jsonc`.
- **Mensajes rápidos.** Todo se descifra a la vez en memoria (la llave ya vive en RAM); no hay una consulta por mensaje.
  - `GET /api/zr/inbox?room=…&after=…&n=200` trae hasta 200 mensajes (antes 25) y dice `more` y `last` para pedir el siguiente paquete.
  - `&pack=gz` devuelve el paquete comprimido en gzip (`content-type: application/gzip`, cabeceras `x-zyh-count` y `x-zyh-more`); dentro va el mismo JSON.
  - `POST /api/zr/send-batch` con `{"items":[{"room","id","blob"},…]}` (hasta 100) guarda todo el paquete en una sola ida a la base.
  - Las apps de celular/PC deben llamar a estas rutas para «Traer mensajes»: la web solo guarda y entrega los mensajes cifrados.
- Medido en local (Wrangler, sin red): lote de 100 guardado ≈ 0,3 ms por mensaje; 100 entregados ≈ 0,1 ms por mensaje; 25 del chat de la web ≈ 0,7 ms por mensaje.
  En producción suma el viaje por internet de cada petición (decenas de ms), pero va **una** petición por paquete y no una por mensaje.

## Novedades de la 3.6.0
- **Asistente ZYH 💬** (`public/asistente.js`, se carga solo desde `comun.js`): botón flotante abajo a la izquierda en TODAS las páginas, para cualquier visitante, con o sin cuenta y en cualquier rol. Es de reglas (sin IA) y solo usa datos reales: `/manifiesto.json` (apps, versiones, pesos, planes y precios), `/api/avisos` y `/api/donaciones`. Botones y también texto libre («precios», «android»…). No inventa ofertas ni dice «la mejor del día».
- Recomienda plan según el número de equipos (lee «hasta N dispositivos» de cada plan). Si no hay descargas de una plataforma (hoy, Windows .exe) lo dice.

## Novedades de la 3.5.1
- **Donaciones con imagen y componentes:** en Administrar › Donaciones el CEO sube una imagen del servidor (PNG, JPG, WEBP o GIF, máximo 2 MB) y escribe hasta 6 componentes («Disco de 1 TB» + para qué sirve). Se ven en «Apoyar el servidor» bajo «¿Qué tendrá el servidor?». La imagen solo es pública mientras las donaciones estén activas; si la cambias o la quitas, la anterior se borra. La imagen y los componentes se guardan al tocar «Guardar».

## Novedades de la 3.5.0
- **Términos y condiciones al primer ingreso** (con o sin cuenta): ventana con lo más importante, «Acepto y continuar» / «No acepto». Se guarda en el navegador (`zyh-terminos`); si cambias `TERMINOS_V` en `public/comun.js` se vuelven a mostrar. No sale en la página de términos, y el popup de TikTok espera a que aceptes. Los términos completos (`#/terminos`) ganaron los puntos 8 (Donaciones) y 9 (Navegador).
- **Donaciones para el servidor:** página `#/donar`, tarjeta en el inicio y enlaces en «Más» y el pie. Barra de progreso con lo recaudado, la meta y el número de aportes; nunca nombres. API pública `GET /api/donaciones`.
- **Solo el CEO** (cuenta dueña o rol CEO; el rol Administrador NO) cambia lo de donaciones: nuevo permiso `donaciones.gestionar`, panel Administrar › Donaciones: activar/ocultar, título, texto, meta en USD, tu enlace `https://www.paypal.me/tuusuario`, hasta 3 opciones de qué donar con sus montos. Los botones abren PayPal.me con el monto puesto, y hay «Otro valor».
- **Importante:** PayPal.me no avisa a la web cuando alguien dona. Cada aporte que recibas lo registras tú en el mismo panel («Registrar un aporte recibido», solo monto y nota privada) y la barra se calcula con esos registros. Hasta que actives las donaciones, la web no muestra nada (nace apagada y con meta 0). Tabla nueva `donaciones_reg` (aditiva).

## Novedades de la 3.4.1
- **Avisos de versión nueva** («Ya salió X 1.2. ¡Ve a probarla! Pesa 1,1 MB (Linux)»): `GET /api/avisos` (público, `?desde=AAAA-MM-DD`) y los campos nuevos `mensaje`, `peso`, `plataformas` y `nombre` en cada versión de `/api/novedades` (solo se añaden campos; nada cambia para el OS ni el Grabador). El peso sale del tamaño real de cada archivo publicado; si una versión no tiene archivos en la web (como el OS en Drive) el aviso no dice el peso.
- **Campanita 🔔 en la barra de la web**, con el número de avisos sin ver (últimos 14 días).
- Para que **Windows, Linux, Android y ZYHT32 OS** muestren el aviso, cada app debe leerlo: ver `AVISOS_PARA_LAS_APPS.txt`. Esta web solo lo publica.

## Novedades de la 3.4.0
- **Apps al día (20-dic):** Business Android 1.20.1 (código 32) / PC 2.20.2 Plus (código 26), Zyphora 2.0.1 (código 14), ZYHT32 IDE PC 1.12.0 y ZYH Grabador 1.0.1. Los APK siguen sin firmar, así que no hay descarga para Android; la ficha lo dice. Los `.exe` de Windows salen de GitHub Actions y todavía no están publicados.
- **Solo instaladores también en ZYHT32 IDE y ZYH Grabador** (`soloInstaladores`): se quitaron sus `.py` y `.zip` con Python.
- **Exportar e importar para desarrolladores** (Administrar › Apps): `GET /api/admin/apps/_exportar` y `POST /api/admin/apps/_importar`. El .zip trae `productos/<app>/config.json` y `<versión>/{version.json,notas.txt,DESCARGAS.txt}` solo de lo que NO está ya en el repositorio, más `apps_export.json` para importar. Importar no repite lo que ya existe (opción «Reemplazar las que ya existen»). Los archivos subidos (APK, .deb) no viajan en el json.
- **Sigue pendiente:** el servidor de ZYH Express, la tienda con carrito, las licencias con ID y los premios (`INSTRUCCIONES_WEB_TIENDA_LICENCIAS_PREMIOS_EXPRESS.txt`) NO están en esta web. ZYHT32 OS 1.0.1: el zip no traía ni la ISO ni `zyht32-sistema_1.0.1_all.deb`, así que la ficha del OS sigue como estaba.

## Novedades de la 3.3.5 (sobre la 3.3.4)
- ZYH Express muestra los precios en dólares (USD) con botón para ver pesos (COP, tasa fija `tasa_cop` en `public/express.json`); `/express.json` se guarda 5 minutos en la memoria del navegador y de Cloudflare.

## Novedades de la 3.3.4
- **«ZYH Express» en la barra de arriba:** página `#/express` con servicios y precios de partida en dólares con botón USD/COP (se editan en `public/express.json`; la tasa COP es fija, `tasa_cop`) y cómo pedir. Aviso visible: los pedidos y pagos todavía no funcionan (falta el servidor de Express).

## Novedades de la 3.3.3
- **Zyphora 2.0.0 (código 13) y ZYH Business 1.20.0 (código 31) / PC 2.20.0 Plus (código 24)**, versiones beta con el contacto oficial «ZYH Express» (carpetas `productos/zyphora/2.0/` y `productos/business/1.20/`). Son beta porque los APK siguen sin firmar y los `.exe` no se han construido: solo se publica el `.deb`, y no llegan como actualización automática.
- **Solo instaladores:** en `config.json` de Zyphora y Business, `"soloInstaladores": true` hace que la web publique solo `.deb`, `.exe` y `.apk`. Se quitaron los `.py` y los `.zip` con Python de esos dos productos (versiones viejas incluidas; las que solo traían eso, como Business 1.0, ya no se listan). Los demás productos no cambiaron.
- **ZYH Express NO funciona todavía en el servidor.** Esta web no trae `/api/express/v1`, ni bot, ni cobros PayPal, ni archivos protegidos. Las apps lo detectan y dicen «ZYH Express todavía no está disponible». Eso es el trabajo grande que describe `PROMPT_CLAUDE_2.txt` (necesita secretos de PayPal y almacenamiento privado).
- Guía «Instalar en Windows» reescrita: ya no manda a instalar Python.

## Novedades de la 3.3.2
- **Zyphora web y Business web solo para el equipo.** Los archivos de `/zyphora/app/` y `/business/app/` ya no los sirve el hosting directo: pasan por el servidor, que deja entrar solo a cuentas con el permiso `webapps.usar` (el dueño y el CEO lo tienen; el rol Desarrollador también; en Administrar › Roles se puede dar a otros). Los demás ven una página «solo para el equipo». Los enlaces, la guía de Business web y el botón «Abrir en la web» solo aparecen para el equipo. El chat de Zyphora (API) y las apps no cambian.
- **ZYHT32 OS 1.3.0-1:** una sola descarga, la carpeta de Google Drive (`descargaExterna` en `productos/zyht32-os/config.json`). La web no guarda copias de la ISO. Para cambiar el enlace edita ese campo.
- **Avisos de actualización del OS:** `/api/novedades?app=zyht32-os` ahora trae `externa` (nombre y enlace de Drive) en lugar de archivos. El OS puede AVISAR que hay una versión nueva, pero no puede bajar el `.deb` solo desde Drive (exige https del mismo servidor y SHA-256). Si quieres que el OS se actualice solo, el `.deb` (menos de 200 MB) se puede subir en Administrar › Subir versión (app «zyht32-os»).
- ZYH Business PC 2.13.2 Plus (versionCode 23) en la beta 1.18.0. Los APK siguen sin firmar, así que Android sigue sin descarga hasta que los firmes.

## Novedades de la 3.3.1 (parche 1)
- **Administrar › Subir versión (OS y apps):** subes el archivo desde la web (hasta 450 MB cada uno). Se guarda en la base de datos por partes de 900 KB y se descarga en `/api/descarga/<id>`. Eliges si es OS, app, herramienta u otro, y para qué es (Linux, Windows, Android, PC virtual, USB…). Si la app estaba «no disponible», al subirle una versión pasa a disponible.
- **Límite honesto:** la base D1 del plan gratis ronda los 500 MB en total. Un ISO grande puede no caber: para eso sigue la carpeta `productos/<app>/<versión>/paquete/` (GitHub) o un enlace externo.
- **Administrar › Recursos y espacio:** peso de la carpeta pública por carpeta, uso de la base, registros, y tu equipo en vivo (CPU, RAM, disco y GPU de tu navegador). El consumo del *servidor* (peticiones y CPU por petición) sale solo si agregas en Cloudflare `CF_ACCOUNT_ID` y el secreto `CF_API_TOKEN` (permiso «Account Analytics: Read»). Cloudflare no da RAM ni GPU de servidor.
- **Navidad automática:** `tema_modo` = auto (cada año 1 dic – 6 ene), navidad (siempre) o ninguno, desde Administrar › Recursos.
- **Avisos de actualización (OS y apps):** `GET /api/novedades?app=<app>&v=<versión instalada>` responde `hay` (estable más nueva), `hayBeta`, y los datos y enlaces de descarga con su SHA-256. La respuesta sale de la memoria rápida de Cloudflare y se renueva cada 60 s (al subir o borrar una versión se renueva al instante en esa ciudad), así que 100 equipos por segundo no tocan la base de datos. Cada OS debe consultar cada 30–60 min empezando en un momento al azar. Sin parámetros devuelve todas las apps. No cuenta cuántos equipos preguntan (contarlos uno a uno gastaría la base).
- **Panel rápido en el inicio** para el equipo (según sus permisos).
- Permisos nuevos: `versiones.subir` y `recursos.ver` (el dueño los tiene; el rol Desarrollador recibe `versiones.subir`).

## Qué incluye el plan gratis (al 10 de noviembre de 2026)

| | Gratis |
|---|---|
| Peticiones al servidor | 100 000 al día |
| Tiempo de CPU | 10 ms por petición |
| Base de datos D1 | 5 GB · 5 millones de filas leídas y 100 000 escritas al día |
| La web en sí (HTML, CSS, imágenes) | gratis e ilimitada |

Para una tienda que empieza, eso sobra. Si algún día se queda corto, el plan de pago
arranca en US$5 al mes.

---

## 1. Conseguir el servidor (10 minutos)

1. Crea una cuenta en <https://dash.cloudflare.com/sign-up>. Es gratis.
2. Instala Node.js (versión 20 o más nueva) desde <https://nodejs.org>.
3. Abre una terminal en esta carpeta y escribe:

   ```bash
   npm install
   npx wrangler login
   ```

   Se abre el navegador para que autorices tu cuenta.

4. Publica:

   ```bash
   npm run deploy
   ```

   Wrangler crea sola la base de datos D1 y te da una dirección tipo
   `https://zyh-web.TU-USUARIO.workers.dev`. Esa es tu web.

> Si tu versión de wrangler pide el `database_id`, créala a mano con
> `npx wrangler d1 create zyh-web` y pega el id que te dé en `wrangler.jsonc`.

### Probar antes, en tu propio equipo

```bash
npm run dev
```

Abre <http://localhost:8787>. Todo funciona igual, con una base de datos local.

---

## 2. La primera cuenta es la tuya

Entra a tu web y crea una cuenta en **Entrar → Crear una cuenta ZYH**.

**La primera cuenta que se registra queda como administrador.** Créala tú antes de
compartir la dirección con nadie. Desde "Administrar" puedes:

- darle un plan a cualquier usuario (producto, plan, días y dispositivos extra),
- liberar los equipos de una licencia o quitarla,
- publicar o rechazar los paquetes que suba la gente,
- bloquear cuentas o hacer administrador a alguien más.

Cómo cobras: el cliente paga con los botones de PayPal de la página del producto, indicando su usuario
ZYH y el plan; tú le activas el plan en "Administrar". La app lo detecta sola.

---

## 3. Conectar las apps con tu web

Cada app trae un botón **"Entrar con cuenta ZYH"** en su pantalla de planes. Abajo de ese
cuadro hay un campo **Servidor**: pega ahí la dirección de tu web y pulsa Guardar.

Para que las apps salgan ya apuntando a tu web (y no haya que escribirla), cambia esta
línea antes de repartirlas, en `apps/_core/zyhcore/account.py`:

```python
BASE_DEFAULT = "https://zyh-web.TU-USUARIO.workers.dev"
```

Lo que viaja entre la app y la web:

- la contraseña **nunca** sale del equipo: se deriva con PBKDF2 (200 000 vueltas) y solo
  viaja el resultado;
- del equipo solo se manda un **hash**, nunca la identificación del dispositivo;
- la sesión se guarda cifrada en el equipo (formato `.zyhd`).

Si te quedas sin internet, las apps siguen funcionando con la licencia guardada
(hasta 7 días de gracia).

---

## 4. Subir el código a GitHub (opcional pero recomendado)

```bash
git init
git add .
git commit -m "ZYH Web"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/zyh-web.git
git push -u origin main
```

Después, en el panel de Cloudflare → Workers & Pages → tu worker → **Settings → Builds**,
conecta el repositorio. A partir de ahí, cada `git push` publica la web sola.

---

## 5. Tu dominio propio (opcional)

Con un dominio (unos US$10 al año) puedes usar `zyhstudios.com` en vez de
`workers.dev`: panel de Cloudflare → tu worker → **Settings → Domains & Routes → Add**.
El certificado HTTPS es automático y gratis.

---

## Qué hay en cada archivo

```
src/worker.js      El servidor: cuentas, sesiones, paquetes, licencias y administración.
public/index.html  La página.
public/app.js      La interfaz (sin librerías externas).
public/styles.css  Los estilos.
wrangler.jsonc     La configuración de Cloudflare.
```

Las subidas (icono, imágenes y archivo del paquete) se guardan en la propia base de datos
en trozos de 512 KB. Límites: icono 512 KB, imagen 2 MB, paquete 15 MB. Si un paquete pesa
más, se pone un enlace de descarga `https://` (por ejemplo, a una release de GitHub).

## Cosas que conviene saber

- El plan gratis da 10 ms de CPU por petición, por eso la contraseña se deriva en el
  navegador y la app, no en el servidor.
- Si borras el worker, se borra la base de datos. Haz copias con
  `npx wrangler d1 export zyh-web --output respaldo.sql`.
- La primera cuenta es administrador: no publiques la dirección antes de crearla.

---

## Carpetas: tú solo subes archivos

La web se arma sola leyendo las carpetas. En Cloudflare, en Settings → Build configuration, el **Build command** es `node tools/build.mjs` (ya configurado).

```
public/videos/                       videos del inicio (cualquier .mp4)  + config.json (título, autoplay, loop, muted)
public/productos/<producto>/
    config.json                      nombre, descripción, orden, planes, extras, "compatible", "zyhos"
    logo.png
    <version>/                       ejemplo 1.0  (cada versión nueva es una carpeta nueva: 1.1, 2.0…)
        notas.txt                    qué trae esta versión
        imagenes/                    capturas (jpg/png/webp)
        videos/                      videos de esta versión
        paquete/                     el .zip que se descarga
```

- Una carpeta de producto nueva = página nueva (`/productos/<producto>/<version>/`) y su zona en el inicio.
- Una versión nueva = carpeta nueva; la web ofrece las versiones en un selector y deja la última por defecto.
- `"zyhos": true` en `config.json` añade "incluyendo ZYH OS" al texto de compatibilidad (hoy está en `false`).
- Los pagos están en `config.json` de cada producto: `boton` (enlace de pago de PayPal) y `carrito` (artículo del carrito).
- No pongas tu correo ni tu número en videos, imágenes ni textos: todo lo de `public/` es público.

---

## Añadir una app a la web (sin tocar código)
La web trae las 6 apps; para añadir otra una app copia `public/productos/_plantilla` con el nombre corto de tu app (sin `_`),
llena `config.json` (nombre, descripción, planes y botón de PayPal) y pon `logo.png`, `1.0/paquete/<app>.zip`, `1.0/imagenes/` y `1.0/videos/`.
Al desplegar, la app sale sola en el menú **Apps**, en la portada y con su página; sus planes y precios se activan en el servidor.

---

## Zyphora en la web (v1.5)
Entra a **#/zyphora** con tu Cuenta ZYH: sala general, chats privados, grupos, notificaciones (sin leer), 8 temas y 9 fondos
(los 6 de Zyphora, los 6 fondos de pantalla del ZYHT32 y tu propia imagen). El botón 🔗 da un código de 6 dígitos para vincular un ZYHT32.
La API para el aparato está en `ZYHT32_API.txt`.

## Zyphora v1.6 (compatible con ZYHT32 OS 1.0.14 "nuevo2")
- Notas de voz (la web graba y envía MP3 mono 16 kHz 64 kbps igual que el ZYHT32; se oyen en los dos lados), emojis, avisos del navegador con sonido, buscador de chats, borrar tus mensajes y separadores de día.
- El ZYHT32 manda los destinos sin @ ni #: el servidor lo entiende. Todo el protocolo está en `ZYHT32_API.txt`.
- Los audios usan el codificador lamejs (LGPL) incluido en `public/vendor/`.

## 1.7 — ZYH Business conectado
- Buzón /api/zr/* (chat PC<->celular cifrado, opiniones, solicitudes, avisos).
- Business 1.1 con el APK de Android y el .py nuevo (public/productos/business/1.1/paquete).
- Panel: Administrar > "ZYH Business (avisos y opiniones)".

## 1.8 — apps conectadas al servidor
- ZYH Business (PC y celular): /api/login, /api/license, /api/zr/* (chat, pedidos, opiniones, avisos, solicitudes) y /api/update/business.
  Las actualizaciones se arman solas: pon "versionCode" (y "version") en public/productos/business/<version>/version.json y deja en paquete/ el .py (PC) y el .apk (Android). El build calcula el SHA-256.
- ZYH Remote: relay por Internet en wss://TU-WEB/ws (Durable Object "ZyhRelay", ya declarado en wrangler.jsonc). En la app, Ajustes > Internet (relay): escribe  wss://zyhstudios.lagstudiosceo.workers.dev
  Opcional: crea el secreto RELAY_TOKEN en Cloudflare (Variables y secretos) y pon el mismo texto en «Token del relay» de la app para que solo tú lo uses.
- ZYHT32 IDE Android 3.2: usa /api/login, /api/logout y la Tienda ZYHT32 (/api/store/*), que ya existían.
- Productos nuevos en la web: ZYH Remote (1.0) y ZYHT32 IDE 3.2 (Android).

## Subir a GitHub con pocos archivos (carpeta /paquetes)
Todo .zip que pongas en la carpeta `paquetes/` del repo se abre solo dentro de `public/` cuando Cloudflare arma la web (lo hace `tools/build.mjs`).
- Los .zip llevan las rutas tal como van dentro de public (por ejemplo `productos/remote/1.0/notas.txt`). Se abren en orden alfabético y lo de un zip posterior reemplaza lo anterior.
- Para añadir o cambiar un producto: crea un .zip con su carpeta (`productos/<nombre>/…`), llámalo por ejemplo `04_remote.zip` y súbelo a `paquetes/`.
- Los .zip de este repo: 01_web (páginas, estilos, scripts), 02_videos, 03_productos.

## 1.9
- Business 1.6 (Android 1.6.2, PC 2.6.0 Plus) con plan Gratuito y lo que incluye cada plan.
- /api/update/<producto> responde la versión de PC al programa de PC (si version.json trae "pc": {version, versionCode}).
- Zyphora para Android 1.1 (producto nuevo, gratis) y ZYH Remote 1.0.1.

## 1.9.1 — recuperar cuenta
- Administrar > cuenta > "Recuperar cuenta": genera una contraseña temporal (se crea en tu navegador; al servidor solo llega la clave derivada). Cierra las sesiones de la persona y la web le obliga a poner una nueva. Queda en el historial. Permiso nuevo: cuentas.restablecer (el dueño y Administrador lo tienen).

## 2.0 — verificación en dos pasos y recuperación de cuenta
- Verificación en dos pasos (TOTP, Google Authenticator/Aegis/Authy) en Mi cuenta. Al entrar se pide el código o uno de los 8 códigos de respaldo.
  API: POST /api/2fa/setup → {secret, uri}; POST /api/2fa/enable {code} → {backup_codes}; POST /api/2fa/disable {code}.
  /api/login: si la cuenta la tiene y falta el código responde 401 {need_2fa:true, error}; se reintenta con el mismo cuerpo + "code".
- Recuperar cuenta: /#/recuperar. La persona escribe su usuario, correo, una contraseña nueva y cómo contactarla, y recibe un número de solicitud.
  El equipo la aprueba en Administrar > Recuperar cuentas (puede quitar también la verificación en dos pasos). Vence a los 7 días.
- Business 1.8.0 (Android, código 19) y Zyphora 1.3.0 con chat compartido.

## 2.1 — soporte de cuentas y llamadas de Zyphora
### Soporte de cuentas (Administrar > Soporte de cuentas)
- Desbloquear (intentos fallidos), poner contraseña nueva, cambiar el nombre de usuario (con contraseña nueva), quitar dos pasos y cerrar sesiones.
- Cada acción pide un código de la herramienta de PC `ZYH_Soporte.py`: 5 códigos de 5 caracteres que cambian cada minuto; cada uno sirve una vez.
- El dueño crea la «clave de soporte» en esa pestaña (o pon el secreto SUPPORT_KEY en Cloudflare). La herramienta la guarda cifrada con un PIN.
- La herramienta también hace las acciones directo (POST /api/support-tool firmado con HMAC-SHA256 de "ts\ncuerpo", cabeceras X-ZYH-TS y X-ZYH-Sig), aunque nadie pueda entrar a la web.
- Las contraseñas no se pueden ver: el servidor no las guarda.

### Llamadas de Zyphora (solo el puente)
- WebSocket: wss://TU-WEB/call?room=<id de la llamada, 16-64 letras/números/-/_>&token=<token de sesión de la app>
  - El servidor responde {"t":"hola","id":"<tu id>","user":"<tu usuario>","peers":[{id,user}…]}.
  - Cuando alguien entra o sale llega {"t":"entra"|"sale","id","user"}.
  - Lo que mandes como JSON llega a los demás con "from" (id) y "user" puestos por el servidor. Si pones "to":"<id>", llega solo a esa persona.
    Úsalo para la señalización WebRTC: {"t":"offer"|"answer"|"ice", …}. {"t":"ping"} responde {"t":"pong"}.
  - Mensajes binarios (máx. 64 KB) se reenvían tal cual a los demás: sirven de respaldo para el audio si no hay conexión directa.
  - Máximo 8 personas por llamada.
- GET /api/call/ice (con sesión) → {"iceServers":[…]} con STUN. Si pones los secretos TURN_URLS, TURN_USER y TURN_PASS, también devuelve tu servidor TURN.
- Para timbrar: quien llama crea un id al azar y lo manda por el chat cifrado (por ejemplo {"tipo":"llamada","room":"…"}). El otro entra a la misma sala.
- Se activa con el Durable Object "ZyhCall" (ya declarado en wrangler.jsonc, migración v2-call).

## 2.2
- Business 1.9.0 (Android, código 20) y Zyphora 1.4.0, con llamadas por el puente /call.

## 2.3 — los mismos chats en todas las apps y agregar por usuario o ID
- Bóveda de chats: GET /api/zr/vault → {v, blob, updated_at} ({v:0, blob:null} si no hay). PUT /api/zr/vault {blob, v_prev} → {v}; si otra app guardó antes: 409 {error, v, blob} para fusionar y reintentar. Máx. 700 000 caracteres. La llave sale de la contraseña en el teléfono (PBKDF2 "zyh-vault:usuario"); el servidor nunca la ve.
- Llaves públicas: PUT /api/zr/pubkey {pub} (P-256 raw de 65 bytes en base64).
- Buscar: GET /api/zr/user?q=<usuario o ID> → {username, code, pub|null}; 404 si no existe.
- Invitar: POST /api/zr/invite {to, blob} (403 si te bloqueó). Recibir: GET /api/zr/invites?after=<seq> → {items:[{seq, from, from_code, blob, at}]}. Se guardan 30 días.
- Bloquear: POST /api/zr/block {user}; DELETE /api/zr/block/<usuario>; GET /api/zr/block → {blocked:[…]}.
- Business 1.10.0 (código 21) y Zyphora 1.5.0.

## 2.4 — anuncios, novedades y ejemplos (sin tocar código)
- Anuncios del inicio: imágenes o videos en `public/anuncios/` (ver su LEEME.txt). Salen arriba en el inicio y rotan.
- Ejemplos de cada app: imágenes y videos en `public/productos/<app>/ejemplos/`. Salen en la página de la app para todas sus versiones.
- "Actualización de <app> <versión>": sale sola en el inicio (Últimas actualizaciones) y en la página de la app cuando agregas una carpeta de versión con `notas.txt` y `version.json` con "fecha".
- Servidor: GET /api/zr/news devuelve can_post; POST /api/zr/news (con permiso) publica desde las apps; /api/zr/proposals (POST cualquiera con cuenta, GET el equipo); /api/update/zyphora.
- Business 1.12.0 (código 23) y Zyphora 1.6.0 (código 7).

## ZYH Web 1.2.0 (repo 3.3) — 3-dic-2026 (noche, 2.ª)
- Administrar › «Apps (crear, editar, habilitar)»: tabla D1 `app_overrides`. Habilitar/deshabilitar (una app deshabilitada no se descarga ni se
  vende; el servidor rechaza «Ya pagué»), ocultar, cambiar textos y crear fichas «próximamente» (`/productos/ficha/?app=<id>`).
  También arma `version.json` + `notas.txt` para una versión nueva. Los archivos (APK/.deb/.zip) se siguen subiendo a GitHub. Permiso: `apps.gestionar`.
- «Pídenos algo» (#/peticiones): peticiones, ideas, errores y apps nuevas de los usuarios (tabla `peticiones`, máx. 6 al día).
  El CEO las ve en Administrar › «Peticiones de usuarios» (permiso `peticiones.ver`) con estado y respuesta.
- Inicio sin estadísticas; apps en bloques (bento). Santa y gorro en SVG/PNG (`public/tema/`). La nieve cae solo arriba, con colores ZYH.
- Guías ampliadas y agrupadas (cuenta, planes, betas, Business, Zyphora, IDE, Grabador).

## ZYH Web 1.1.0 (repo 3.2) — 3-dic-2026 (noche)
- Beta nuevas (sustituyen a las anteriores): Business 1.18.0 (30) / PC 2.13.0 Plus (22), Zyphora 1.9.0 (12) / PC 1.9.0 (12),
  ZYHT32 IDE 3.6.0 (210) / PC 1.11.0 (con ZVID adentro). Los APK vinieron «sin firmar» y NO se instalan, así que las betas salen
  SOLO con .deb y PC; `version.json` lleva `"aviso"` (se muestra en la página). Cuando tengas el APK firmado: ponlo en `paquete/`
  y quita `"beta": true`.
- App nueva: ZYH Grabador 1.0.0 (carpeta `grabador`, Linux y Windows).
- ZVID: `"movidoA": "zyht32-ide"` en su config → la página dice «ZVID ahora vive dentro de ZYHT32 IDE».
- ZYHT32 OS: sigue «no disponible» (`"disponible": false`) pero con la ficha nueva (Ubuntu 24.04, requisitos, límites, créditos).
  Cuando haya ISO: quita `disponible:false` y publica `GET /api/update/zyht32-os` (lo usa el Grabador; ISO en R2, no en el Worker).
- Tema navideño automático (1 dic – 6 ene) en `comun.js`: nieve, gorro en el logo y botón 🎄 para quitarlo. Tabla `TEMPORADAS` editable.
- Pendiente cuando haya APK firmados: rutas `/api/update/zyh-business-deb`, `zyphora-deb`, `zyht32-ide-deb`, `zyh-grabador-deb`
  ({version,url,sha256}) para «Actualizar apps ZYH» del OS. No se crearon todavía.

## ZYH Web 1.0.1 (repo 3.1) — versiones beta del 3-dic-2026
- Versiones BETA: pon `"beta": true` en version.json. La versión se puede descargar y sale con la etiqueta BETA y un aviso,
  pero NO entra en /api/update/<app> (la actualización automática sigue en la estable) ni en la web de la app (/business/app/,
  /zyphora/app/ se sacan de la última estable). La página de la app abre por defecto la estable; la beta se elige en «Elige otra versión».
  Cuando el APK esté firmado con las llaves oficiales: cambia el APK de prueba por el firmado y quita "beta" (o pon false).
- ZYH Business 1.17.0 (29) / PC 2.12.0 Plus (21) y Zyphora 1.8.0 (11) / PC 1.8.0 (11) publicados como BETA con el APK «PRUEBA»
  (solo se instala en un celular que no tenga la app; no se instala encima de la oficial).
- Apps "no disponibles": `"disponible": false` en config.json → página «En pruebas · no disponible», sin descargas ni planes.
  El servidor conserva sus planes (licencias viejas, panel del CEO) pero no acepta compras nuevas («Ya pagué»). Así están
  ZYH Bridged, Compressor, Browser, Remote y ZVID. Para volver a venderlas, quita "disponible": false.
- config.json acepta "privacidad" (texto) y "creditos" ([nombre, texto, enlace]); los créditos de todas las apps salen en #/creditos.
- Panel del CEO (Administrar > Opiniones): los reportes de tiendas del mapa de Zyphora (product "zyphora-tiendas") salen aparte.

## ZYH Web 1.0 (repo 3.0) — lanzamiento del 1-dic-2026
- Apariencia nueva con animaciones (respeta «reducir movimiento» del sistema). Partes compartidas en public/comun.js.
- Barra de arriba: tu foto de perfil y tu nombre de usuario, con menú (Mi cuenta, Administrar, Cerrar sesión).
  Foto: PUT/DELETE /api/avatar (JPG/PNG/WEBP, máx. 200 KB; la web la recorta a 256×256) y GET /api/avatar. /api/me trae "avatar".
- Zyphora web (/zyphora/app/) y ZYH Business web (/business/app/): tools/build.mjs saca la interfaz del .apk de la última
  versión (config.json → "web") y le pone web-puente.js en lugar del puente de Android. Al subir un .apk nuevo, la web se actualiza sola.
  ZYH Business web guarda los datos en el navegador (igual que el celular) y pide plan activo, como la app.
  El chat viejo de la web (para hablar con el ZYHT32) sigue en #/zyphora-zyht32.
- Versiones: Business 1.15.0 (27) / PC 2.10.0 Plus (19), Zyphora 1.7.1 (9) + PC, ZYHT32 IDE 3.5.1 (209) / PC 1.10.0, con .deb.
  Cada descarga muestra tamaño y SHA-256. ZYH Audio salió de la web. ZYHT32 OS tiene página "En desarrollo" (config "estado").
- Página de cada app: destacados, descargas, requisitos, videos, guías, preguntas, limitaciones e historial (todo desde config.json).
- Guías (#/guias) e historial (#/historial, desde public/historial.json).

## 2.6 — versiones del 1-dic-2026
- ZYH Business 1.14.0 (Android, versionCode 26) y 2.9.0 Plus (PC, versionCode 18). La PC se actualiza sola con ZYH_Business_PC.py.
- Zyphora 1.7.1 (versionCode 9) y la NUEVA Zyphora para PC 1.7.1 (zip para Windows y Linux).
- ZYHT32 IED 3.5.1 (versionCode 209) e IDE de PC 1.9.1.
- Los botones de descarga dicen para qué sistema es cada archivo.

## 2.5 — hiperactualización del 29-nov-2026
- ZYH Business 1.13 (Android, código 24) y PC 2.8.0 Plus (código 16), Zyphora 1.7.0 (8), ZYHT32 IDE: IED Android 3.5.0 (208) + IDE de PC 1.9.0, y ZYH Audio 1.1.0 (producto nuevo).
- /api/update/business, /zyphora, /zyht32-ide y /audio salen solos de version.json (el .zip de PC se usa para Windows/Linux cuando no hay .py).
- Noticias: GET /api/zr/news trae "left" (segundos que quedan) y "can_post"; POST y DELETE /api/zr/news/<id> solo CEO/admin. En Administrar > ZYH Business: "Solo ZYH Business" = app "phone".
- Propuestas: GET /api/zr/proposals trae user y status; el equipo marca nueva / en estudio / hecha / descartada.
- GET /api/zr/blocks (lista de bloqueados).
- version.json acepta "nueva": true para que la web diga «Nueva app».
- Pendiente (opcional): /api/zr/push para avisos con la app cerrada (necesita un servicio de push).
