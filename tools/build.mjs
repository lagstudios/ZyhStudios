// ZyhStudios — arma el manifiesto leyendo las carpetas. Se corre solo en Cloudflare (npm run build).
//   public/videos/                      -> videos del inicio (+ config.json opcional)
//   public/productos/<producto>/config.json
//   public/productos/<producto>/<version>/{imagenes,videos,paquete}/ y notas.txt
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");

// ---- paquetes comprimidos: todo .zip de la carpeta /paquetes (en el repo) se abre dentro de /public antes de armar la web.
// Así en GitHub subes pocos .zip en vez de cientos de archivos. Se abren en orden alfabético (01_, 02_…) y lo de después reemplaza a lo de antes.
// Cada .zip trae las rutas tal como van dentro de public (por ejemplo productos/business/1.5/notas.txt); si trae una carpeta "public/" arriba, se ignora.
function abrirZip(file, dest) {
  const buf = fs.readFileSync(file);
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error(path.basename(file) + ": no es un .zip válido");
  const n = buf.readUInt16LE(e + 10);
  let off = buf.readUInt32LE(e + 16), count = 0, total = 0;
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) throw new Error(path.basename(file) + ": zip dañado");
    const method = buf.readUInt16LE(off + 10), csize = buf.readUInt32LE(off + 20), usize = buf.readUInt32LE(off + 24);
    const nlen = buf.readUInt16LE(off + 28), elen = buf.readUInt16LE(off + 30), clen = buf.readUInt16LE(off + 32), lho = buf.readUInt32LE(off + 42);
    let name = buf.toString("utf8", off + 46, off + 46 + nlen).replace(/\\/g, "/");
    off += 46 + nlen + elen + clen;
    name = name.replace(/^public\//, "");
    if (!name || name.endsWith("/") || name.startsWith("__MACOSX/") || /(^|\/)\.DS_Store$/.test(name)) continue;
    const out = path.resolve(dest, name);
    if (!out.startsWith(path.resolve(dest) + path.sep)) throw new Error(path.basename(file) + ": ruta no permitida " + name);
    const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28), raw = buf.subarray(start, start + csize);
    const data = method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null;
    if (!data || data.length !== usize) throw new Error(path.basename(file) + ": no pude abrir " + name);
    total += data.length; if (total > 300 * 1048576) throw new Error(path.basename(file) + ": demasiado grande");
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, data); count++;
  }
  return count;
}
fs.mkdirSync(PUB, { recursive: true });
const PAQ = path.join(ROOT, "paquetes");
if (fs.existsSync(PAQ)) for (const f of fs.readdirSync(PAQ).filter((x) => /\.zip$/i.test(x)).sort()) console.log("paquetes/" + f + ": " + abrirZip(path.join(PAQ, f), PUB) + " archivos");

const PROD = path.join(PUB, "productos");
const IMG = /\.(jpe?g|png|webp|gif|avif)$/i, VID = /\.(mp4|webm|mov|m4v)$/i;
const exists = (p) => fs.existsSync(p);
const dirs = (p) => exists(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name)).map((e) => e.name) : [];   // carpetas que empiezan con _ o . se ignoran (plantillas)
const files = (p, re) => exists(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.isFile() && re.test(e.name)).map((e) => e.name).sort() : [];
const readJson = (p, def) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return def; } };
const vkey = (v) => v.split(".").map((x) => parseInt(x, 10) || 0);
const vcmp = (a, b) => { const x = vkey(a), y = vkey(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
const nice = (f) => f.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
const _sha = new Map();
const sha = (f) => { if (!_sha.has(f)) _sha.set(f, crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")); return _sha.get(f); };
const url = (...parts) => "/" + parts.map((p) => p.split("/").map(encodeURIComponent).join("/")).join("/");

const shell = (slug, ver) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ZYH Studios</title><meta name="theme-color" content="#0e0b1a"><link rel="icon" href="/logo.png"><link rel="stylesheet" href="/styles.css"></head>
<body><header class="top"><a class="brand" href="/"><img src="/logo.png" alt="" width="34" height="34"><span>Zyh<b>Studios</b></span></a>
<button id="menu-btn" class="menu-btn" aria-label="Menú" aria-expanded="false"><i></i><i></i><i></i></button><nav id="nav"></nav></header>
<main id="view" tabindex="-1" data-slug="${slug}" data-version="${ver}"><p class="muted">Cargando…</p></main>
<footer>© ZyhStudios · <a href="/#/terminos">Términos</a> · <a href="/#/creditos">Créditos</a></footer><div id="toast" role="status" aria-live="polite"></div>
<noscript>Esta página necesita JavaScript.</noscript><script src="/comun.js"></script><script src="/producto.js"></script></body></html>
`;

// ---- videos del inicio
const vcfg = readJson(path.join(PUB, "videos", "config.json"), {});
const videos = { config: { titulo: "Mira ZYH en acción", autoplay: true, loop: true, muted: true, ...vcfg },
  items: files(path.join(PUB, "videos"), VID).map((f) => ({ archivo: f, titulo: vcfg.titulos?.[f] || nice(f), url: url("videos", f) })) };
delete videos.config.titulos;

// ---- anuncios del inicio: pon imágenes o videos en public/anuncios/ y salen arriba en el inicio (se van rotando).
// Opcional public/anuncios/config.json: {"titulos": {"archivo.jpg": "Texto"}, "enlaces": {"archivo.jpg": "/productos/zyphora/"}, "orden": ["b.jpg", "a.mp4"]}
const acfg = readJson(path.join(PUB, "anuncios", "config.json"), {});
const aFiles = files(path.join(PUB, "anuncios"), new RegExp(IMG.source + "|" + VID.source, "i"));
const aOrden = Array.isArray(acfg.orden) ? acfg.orden : [];
aFiles.sort((a, b) => (aOrden.includes(a) ? aOrden.indexOf(a) : 999) - (aOrden.includes(b) ? aOrden.indexOf(b) : 999) || a.localeCompare(b));
const anuncios = aFiles.map((f) => ({ tipo: VID.test(f) ? "video" : "imagen", url: url("anuncios", f), titulo: acfg.titulos?.[f] || "",
  enlace: typeof acfg.enlaces?.[f] === "string" && /^(\/|https:\/\/)/.test(acfg.enlaces[f]) ? acfg.enlaces[f] : "" }));

// ---- productos
const productos = [];
const updates = {};
const noVenta = {};   // apps "no disponible": el servidor conoce sus planes (licencias viejas, admin) pero no acepta compras nuevas   // para /api/update/<producto>: solo si la versión trae "versionCode" en version.json
for (const slug of dirs(PROD)) {
  const base = path.join(PROD, slug);
  const cfg = readJson(path.join(base, "config.json"), {});
  const versiones = [];
  for (const ver of dirs(base).filter((d) => /^\d/.test(d)).sort(vcmp)) {
    const vd = path.join(base, ver), meta = readJson(path.join(vd, "version.json"), {});
    const notas = exists(path.join(vd, "notas.txt")) ? fs.readFileSync(path.join(vd, "notas.txt"), "utf8").trim() : (meta.notas || "");
    // "soloInstaladores": true en config.json → solo se publican .deb, .exe, .msi y .apk (nada de .py, .zip con Python, AppImage ni .rpm)
    const pk = files(path.join(vd, "paquete"), /./).filter((f) => !f.startsWith(".") && (!cfg.soloInstaladores || /\.(deb|exe|msi|apk)$/i.test(f)));
    if (cfg.soloInstaladores && !pk.length) continue;   // versión vieja que solo tenía .py/.zip: ya no se muestra
    const fileInfo = (f) => ({ nombre: f, url: url("productos", slug, ver, "paquete", f), size: fs.statSync(path.join(vd, "paquete", f)).size, sha256: sha(path.join(vd, "paquete", f)) });
    const paquete = pk.length ? { ...fileInfo(pk[0]), otros: pk.slice(1).map(fileInfo) } : null;
    versiones.push({ version: ver, vreal: String(meta.version || ""), vpc: String((meta.pc && meta.pc.version) || ""), notas, fecha: meta.fecha || "", nueva: !!meta.nueva, beta: !!meta.beta, aviso: meta.aviso || "", externos: (Array.isArray(meta.externos) ? meta.externos : []).filter((x) => x && /^https:\/\//.test(x.url || "")).slice(0, 6).map((x) => ({ nombre: String(x.nombre || "Descargar").slice(0, 80), url: x.url, size: Number(x.size) || 0, sha256: /^[0-9a-f]{64}$/i.test(x.sha256 || "") ? x.sha256.toLowerCase() : "", nota: String(x.nota || "").slice(0, 300) })), paquete,
      imagenes: files(path.join(vd, "imagenes"), IMG).map((f) => url("productos", slug, ver, "imagenes", f)),
      videos: files(path.join(vd, "videos"), VID).map((f) => ({ titulo: meta.titulos?.[f] || nice(f), url: url("productos", slug, ver, "videos", f) })) });
    fs.writeFileSync(path.join(vd, "index.html"), shell(slug, ver));
    // las versiones beta ("beta": true en version.json) se pueden descargar, pero NO se ofrecen como actualización automática
    if (meta.versionCode != null && pk.length && !meta.beta) {
      const hash = (f) => sha(path.join(vd, "paquete", f));
      const dl = (f) => ({ url: url("productos", slug, ver, "paquete", f), sha256: hash(f), sizeBytes: fs.statSync(path.join(vd, "paquete", f)).size });
      const apk = pk.find((f) => /\.apk$/i.test(f)), py = pk.find((f) => /\.py$/i.test(f)), downloads = {};
      const pcZip = py ? null : pk.find((f) => /\.zip$/i.test(f) && /pc/i.test(f));   // sin .py: el .zip de PC (ej. ZYHT32 IDE)
      if (apk) downloads.android = dl(apk);
      if (py || pcZip) { downloads.windows = dl(py || pcZip); downloads.linux = downloads.windows; }
      const cur = updates[slug];
      if (!cur || meta.versionCode >= cur.versionCode) updates[slug] = { version: meta.version || ver, versionCode: meta.versionCode, releaseDate: meta.fecha || "", ...(meta.pc ? { pc: { version: String(meta.pc.version || meta.version || ver), ...(meta.pc.versionCode != null ? { versionCode: meta.pc.versionCode } : {}) } } : {}),
        changelog: notas.split("\n").map((l) => l.replace(/^[-•\s]+/, "").trim()).filter((l) => l && !/^novedades/i.test(l)).slice(0, 30), downloads };
    }
  }
  if (!versiones.length && !cfg.estado) continue;
  // "disponible": false en config.json → la app sale como "En pruebas · no disponible": sin descargas ni planes
  const noDisp = cfg.disponible === false;
  if (noDisp) { versiones.length = 0; delete updates[slug]; noVenta[slug] = true; }
  // ejemplos de la app (sirven para todas las versiones): public/productos/<app>/ejemplos/ con imágenes y videos
  const ecfg = readJson(path.join(base, "ejemplos", "config.json"), {});
  const ejemplos = { imagenes: files(path.join(base, "ejemplos"), IMG).map((f) => url("productos", slug, "ejemplos", f)),
    videos: files(path.join(base, "ejemplos"), VID).map((f) => ({ titulo: ecfg.titulos?.[f] || nice(f), url: url("productos", slug, "ejemplos", f) })) };
  fs.writeFileSync(path.join(base, "index.html"), shell(slug, ""));
  productos.push({ slug, nombre: cfg.nombre || slug, descripcion: cfg.descripcion || "", orden: cfg.orden ?? 99, gratis: !!cfg.gratis,
    compatible: cfg.compatible || ["Windows", "Linux"], zyhos: !!cfg.zyhos, planes: noDisp ? [] : cfg.planes || [], extras: noDisp ? [] : cfg.extras || [], planGratis: noDisp ? null : cfg.planGratis || null,
    logo: exists(path.join(base, "logo.png")) ? url("productos", slug, "logo.png") : "/logo.png", versiones, ejemplos,
    movidoA: cfg.movidoA || "", estado: cfg.estado || (noDisp ? "En pruebas · no disponible" : ""), disponible: !noDisp, lema: cfg.lema || "", destacados: cfg.destacados || [], requisitos: cfg.requisitos || [], limitaciones: cfg.limitaciones || [],
    preguntas: cfg.preguntas || [], guias: cfg.guias || [], aviso: cfg.aviso || "", privacidad: cfg.privacidad || "", creditos: cfg.creditos || [], web: cfg.web || null,
    // descarga que vive afuera de la web (ej. la carpeta de Google Drive del OS): un solo botón, sin copias aquí
    descargaExterna: cfg.descargaExterna && /^https:\/\//.test(cfg.descargaExterna.url || "") ? { nombre: String(cfg.descargaExterna.nombre || "Descargar").slice(0, 80), url: cfg.descargaExterna.url, nota: String(cfg.descargaExterna.nota || "").slice(0, 300) } : null });
}
// ---- apps web: la MISMA interfaz de la app de Android, sacada del .apk de la última versión.
// config.json: "web": { "carpeta": "assets/biz/", "ruta": "business/app", "nombre": "ZYH Business web" }
// Se sirve en /<ruta>/ con un pequeño puente (web-puente.js) en lugar del puente de Android.
function leerZip(file, prefix) {
  const buf = fs.readFileSync(file), out = {};
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error(path.basename(file) + ": no es un .zip válido");
  let off = buf.readUInt32LE(e + 16);
  for (let i = 0, n = buf.readUInt16LE(e + 10); i < n; i++) {
    const method = buf.readUInt16LE(off + 10), csize = buf.readUInt32LE(off + 20), usize = buf.readUInt32LE(off + 24);
    const nlen = buf.readUInt16LE(off + 28), elen = buf.readUInt16LE(off + 30), clen = buf.readUInt16LE(off + 32), lho = buf.readUInt32LE(off + 42);
    const name = buf.toString("utf8", off + 46, off + 46 + nlen); off += 46 + nlen + elen + clen;
    if (!name.startsWith(prefix) || name.endsWith("/")) continue;
    const rel = name.slice(prefix.length);
    if (!/^[\w./-]+$/.test(rel) || rel.split("/").includes("..")) continue;
    const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28), raw = buf.subarray(start, start + csize);
    const data = method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null;
    if (data && data.length === usize) out[rel] = data;
  }
  return out;
}
const HOST_APPS = /"https:\/\/zyhstudios\.lagstudiosceo\.workers\.dev/g;   // en la web se usa el mismo servidor que sirve la página
const webApps = [];
const WEBAPPS_ON = readJson(path.join(ROOT, "package.json"), {}).webAppsActivas === true;   // Zyphora web y Business web: apagadas por ahora (package.json › webAppsActivas)
for (const p of productos) {
  const w = p.web; if (!w || !w.carpeta || !w.ruta || !p.versiones.length) continue;
  if (!WEBAPPS_ON) { if (w.ruta) fs.rmSync(path.join(PUB, ...w.ruta.split("/")), { recursive: true, force: true }); continue; }
  const st = p.versiones.filter((v) => !v.beta), lv = [...(st.length ? st : p.versiones)].sort((a, b) => vcmp(a.version, b.version)).pop();   // la web usa la versión estable
  const apk = [lv.paquete, ...(lv.paquete?.otros || [])].find((f) => f && /\.apk$/i.test(f.nombre));
  if (!apk) continue;
  const meta = readJson(path.join(PROD, p.slug, lv.version, "version.json"), {});
  const files2 = leerZip(path.join(PROD, p.slug, lv.version, "paquete", apk.nombre), w.carpeta);
  if (!files2["index.html"]) { console.log("web " + p.slug + ": el .apk no trae " + w.carpeta + "index.html"); continue; }
  const dest = path.join(PUB, ...w.ruta.split("/"));
  fs.rmSync(dest, { recursive: true, force: true });
  for (const [rel, data] of Object.entries(files2)) {
    let d = data;
    if (/\.js$/.test(rel)) d = Buffer.from(data.toString("utf8").replace(HOST_APPS, 'location.origin+"').replace('"Zyphora (PC)"', '(window.ZY_WEB?"Zyphora (web)":"Zyphora (PC)")'));
    if (rel === "index.html") { const h = data.toString("utf8"), tag = '<script src="web-puente.js"></script><link rel="icon" href="' + p.logo + '">';
      d = Buffer.from(/<meta charset="utf-8">/i.test(h) ? h.replace(/<meta charset="utf-8">/i, (x) => x + tag) : h.replace("<head>", "<head>" + tag)); }
    fs.mkdirSync(path.dirname(path.join(dest, rel)), { recursive: true }); fs.writeFileSync(path.join(dest, rel), d);
  }
  fs.writeFileSync(path.join(dest, "web-puente.js"), puente(meta.version || lv.version, meta.versionCode || 0, w.tipo || "app"));
  webApps.push({ slug: p.slug, nombre: w.nombre || p.nombre + " web", url: "/" + w.ruta + "/", version: meta.version || lv.version });
  p.webUrl = "/" + w.ruta + "/";
  console.log(`web ${p.slug}: ${Object.keys(files2).length} archivos de ${apk.nombre} en /${w.ruta}/`);
}
function puente(version, code, tipo) {
  // Lo mínimo que la interfaz le pide al teléfono, hecho con el navegador. Igual que en la versión de PC.
  return `"use strict";window.ZY_WEB=true;${tipo === "zyphora" ? "window.ZY_PC=true;" : ""}
(function(){
var save=function(n,m,b){try{var bin=atob(String(b||"")),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([u],{type:m||"application/octet-stream"}));a.download=String(n||"archivo");document.body.appendChild(a);a.click();
setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);}catch(e){}};
var open=function(u){u=String(u||"");if(/^https?:\\/\\//.test(u))window.open(u,"_blank","noopener");};
window.Android={version:function(){return ${JSON.stringify(String(version))};},versionCode:function(){return ${Number(code) || 0};},openUrl:open,
${tipo === "zyphora" ? `notify:function(t,b){try{if(window.Notification&&Notification.permission==="granted"&&document.hidden)new Notification(String(t||"Zyphora"),{body:String(b||""),icon:"icons/i0.png"});}catch(e){}},
askNotify:function(){try{if(window.Notification&&Notification.permission==="default")Notification.requestPermission();}catch(e){}},secure:function(){},saveFile:save,
share:function(t){t=String(t||"");if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t);},` : ""}
};
${tipo === "business" ? `// en pantallas grandes se ve como la app: una columna centrada
var st=document.createElement("style");st.textContent="@media (min-width:760px){html{background:#060a14}body{max-width:620px;margin:0 auto!important;box-shadow:0 0 0 1px #1c2a48,0 30px 80px #000c}}";document.head.appendChild(st);` : ""}
})();
`;
}
productos.sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre));
fs.writeFileSync(path.join(PROD, "index.html"), shell("", ""));
// página genérica para las fichas creadas desde Administrar › Apps (no tienen carpeta): /productos/ficha/?app=<slug>
fs.mkdirSync(path.join(PROD, "ficha"), { recursive: true });
fs.writeFileSync(path.join(PROD, "ficha", "index.html"), shell("", ""));
// ---- tienda de apps ZYHT32: public/tienda/<slug>/{icono.png, imagenes/, videos/}  (solo medios; la app vive en la base de datos)
const tienda = {};
for (const slug of dirs(path.join(PUB, "tienda"))) {
  const b = path.join(PUB, "tienda", slug), m = readJson(path.join(b, "medios.json"), {});
  tienda[slug] = { icono: exists(path.join(b, "icono.png")) ? url("tienda", slug, "icono.png") : "",
    imagenes: files(path.join(b, "imagenes"), IMG).map((f) => url("tienda", slug, "imagenes", f)),
    videos: files(path.join(b, "videos"), VID).map((f) => ({ titulo: m.titulos?.[f] || nice(f), url: url("tienda", slug, "videos", f) })) };
}
// ---- planes para el servidor (licencias y pagos): salen de config.json de cada app
const planes = {};
const nDev = (pl) => Number.isFinite(pl.equipos) ? pl.equipos : /m[aá]s|ilimit/i.test(pl.dispositivos || "") ? 999 : parseInt((String(pl.dispositivos || "").match(/\d+/) || [1])[0], 10);
for (const p of productos) { const pls = noVenta[p.slug] ? readJson(path.join(PROD, p.slug, "config.json"), {}).planes || [] : p.planes;
  if (pls.length && !p.gratis) planes[p.slug] = { name: p.nombre, cycle: pls[0].ciclo || "mes", ...(noVenta[p.slug] ? { off: true } : {}),
    plans: Object.fromEntries(pls.map((pl) => [pl.id, [pl.nombre, pl.usd, nDev(pl)]])) }; }
// ---- cuánto pesa la web (para Administrar › Recursos): archivos y bytes por carpeta
{ const por = {}; let n = 0, tot = 0;
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f); else { const sz = fs.statSync(f).size, top = path.relative(PUB, f).split(path.sep)[0]; const k = top.includes(".") ? "(archivos sueltos)" : top; por[k] = por[k] || { archivos: 0, bytes: 0 }; por[k].archivos++; por[k].bytes += sz; n++; tot += sz; } } };
  walk(PUB);
  fs.writeFileSync(path.join(path.dirname(PUB), "src", "sitio.json"), JSON.stringify({ generado: new Date().toISOString(), archivos: n, bytes: tot, carpetas: por, apps: productos.length, versiones: productos.reduce((s, p) => s + p.versiones.length, 0) })); }
fs.writeFileSync(path.join(path.dirname(PUB), "src", "update.json"), JSON.stringify(updates, null, 1));
fs.writeFileSync(path.join(path.dirname(PUB), "src", "planes.json"), JSON.stringify(planes, null, 1));
const pagos = readJson(path.join(PUB, "pagos.json"), {});
const historial = readJson(path.join(PUB, "historial.json"), { web: [], apps: [] });
fs.writeFileSync(path.join(PUB, "manifiesto.json"), JSON.stringify({ generado: new Date().toISOString(), web: readJson(path.join(ROOT, "package.json"), {}).webVersion || "", pagos, anuncios, videos, productos, tienda, webApps, historial }, null, 1));
console.log(`manifiesto: ${productos.length} productos, ${anuncios.length} anuncios, ${videos.items.length} videos, ${Object.keys(tienda).length} apps de tienda`);
