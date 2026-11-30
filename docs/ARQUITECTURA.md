# Arquitectura y seguridad

Cómo se aloja, se sirve y se protege un juego subido por alguien desconocido, y qué límites tiene la plataforma.

## Arquitectura de alojamiento de juegos (Fase 2)

```
Navegador ──▶ Next.js (Vercel) ──▶ Supabase: Postgres+RLS · Auth · Realtime
   │  1 pide URL firmada ┘                       ▲  cola = tabla game_versions
   │  2 PUT del .zip directo                     │  (FOR UPDATE SKIP LOCKED)
   ▼                                             │
R2 quarantine (privado, vence a las 24 h)        │
   │  3 descarga el zip                          │
   ▼                                             │
Worker Python (Docker) ──────────────────────────┘
   │  4 valida → descomprime → sube con Content-Type/Encoding
   ▼
R2 games (privado) ◀─ S3 ─ Gateway (Docker + Cloudflare Tunnel) ◀─ 5 <iframe sandbox>
                                {id}.GAMES_DOMAIN → games/{id}/v{n}/…
```

- **Python solo en el worker de subidas** (y herramientas de seed). Cola en Postgres con polling; rol de Postgres mínimo; contenedor endurecido.
- **R2 en 3 buckets**: `quarantine` (privado, expira en 24 h), `games` (privado: solo lo lee el gateway) y `media` (público, solo imagen/GIF/MP4, nunca HTML). Credenciales separadas.
- **R2 no soporta presigned POST**: se firma un PUT con tipo y tamaño y el worker **re-verifica el tamaño real** antes de descargar. El navegador pre-chequea con las mismas reglas (solo UX).
- **Gateway** (`apps/gateway`; un contenedor Node, en local y en producción, donde corre en el servidor de juegos detrás de un Cloudflare Tunnel: ver `docs/DESARROLLO.md` → «Servidor de juegos en producción»; pasarlo a un Cloudflare Worker queda para cuando haga falta, con un adaptador que lea el bucket por binding): `*.GAMES_DOMAIN` → `games/{id}/v{n}/…`; aplica CSP, `Content-Type/Encoding` y bloquea la navegación directa. En local corre el mismo handler en Node contra un S3 local. *(Spike del S3 local **resuelto el 2026-11-04**: se usa el endpoint S3 de Supabase Storage, que ya viene en la pila local; MinIO quedó descartado por estar en modo mantenimiento. Verificado: PUT firmado desde el host, CORS, lectura pública, `Content-Type`/`Cache-Control`/`Content-Encoding`, borrado y tipos MIME por bucket. Detalles y la rareza del puerto en [DECISIONS](DECISIONS.md).)*

## Seguridad del alojamiento de juegos

- **Origen**: dominio registrable distinto + subdominio por juego (no por versión: las partidas guardadas sobreviven a las versiones). Pedir alta en la Public Suffix List cuando exista el dominio. **Elegir bien el dominio de juegos: cambiarlo resetea las partidas guardadas.**
- **iframe**: `sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-modals"` + `allow="fullscreen; autoplay; gamepad"`. Sin `allow-top-navigation`, `allow-popups`, `allow-forms` ni `allow-downloads`. `allow-same-origin` es necesario (IndexedDB/localStorage de los motores) y es seguro **solo porque** el origen del juego nunca es el del sitio.
- **Puente de la plataforma**: el HTML que se entrega dentro del marco lleva un script en línea (`apps/gateway/src/bridge.ts`) que solo atiende mensajes de la ventana padre y permite silenciar cualquier juego; no se agrega a rangos, archivos codificados ni a los `fetch` del propio juego, y cambia el ETag de esas páginas.
- **Anti-phishing**: solo se sirve `games/…`; el HTML solo con `Sec-Fetch-Dest: iframe` (abrir la URL directo redirige a Tradfal); CSP `connect-src 'self'; form-action 'none'; base-uri 'self'; object-src 'none'; frame-ancestors <SITE_URL>` (+ allowlist de CDNs), `nosniff`, sin CORS, Permissions-Policy cerrado, `410` inmediato al ocultar/eliminar.
- **Riesgo residual (se documenta)**: un juego puede navegar su propio iframe a otro sitio y mostrar un login falso dentro del marco. Mitigación: marco fijo de Tradfal, reportes y baja rápida.
- **Prueba obligatoria**: `examples/malicious-game` + test e2e (cookies, localStorage, `window.top`, `fetch` con credenciales, popups, formularios, service workers).

## Reglas de subida (fuente única `packages/shared/upload-rules.json`)

- **Límites**: 200 MB el zip · 1 GB descomprimido · 5.000 archivos · 500 MB por archivo · rutas ≤ 240 caracteres. Se cuentan los bytes **realmente** descomprimidos.
- **Orden**: se valida el directorio central **antes de extraer**; solo si pasa todo se escribe en `games`. Un zip rechazado nunca toca el bucket público.
- **Rechazo**: `..`, rutas absolutas o con unidad, `\`, caracteres de control, symlinks, entradas cifradas, nombres duplicados por mayúsculas/Unicode, ejecutables (por extensión **o por magic bytes** MZ/ELF/Mach-O), zips anidados y extensiones fuera de la lista. Se ignoran sin error `__MACOSX/`, `.DS_Store`, `Thumbs.db`, `._*`. Si todo viene en una carpeta, se aplana; se exige `index.html` en la raíz.
- **Extensiones permitidas**: código y datos (`html htm js mjs cjs css json map wasm xml txt csv webmanifest`) · imágenes (`png jpg jpeg webp gif svg avif bmp ico cur ktx2 basis dds`) · audio/video (`mp3 ogg opus wav m4a aac flac mid mp4 webm ogv m4v`) · fuentes (`ttf otf woff woff2 eot`) · 3D (`glb gltf obj mtl bin`) · datos de motor (`data dat pck unx mem bytes unityweb unity3d`) · mapas/atlas (`atlas fnt tmx tsx`) · compresión (`br`/`gz` solo como segunda extensión, p. ej. `*.wasm.br`, servidos con `Content-Encoding`).
- **Errores** con código estable (`NO_INDEX_HTML`, `UNSAFE_PATH`, `TOO_LARGE`…) y mensaje para principiantes en es/en (el texto vive en i18n).
- **Escaneo básico**: magic bytes de ejecutables, heurísticas de phishing/minería en html/js (marcan `scan_flags` y van a la cola de admin sin bloquear), ClamAV opcional (apagado por defecto).

## Godot con hilos

Godot ≥ 4.3 puede exportar sin hilos (lo recomendado); 4.0–4.2 siempre los usan. Si el juego los necesita (`needs_isolation`), el botón pasa a «Abrir en pantalla completa»: ruta `/play/[slug]` de Tradfal con COOP `same-origin` + COEP que embebe el juego (el gateway agrega COEP/CORP con un token firmado de vida corta). Plan B: abrir `{id}.GAMES_DOMAIN` en pestaña nueva con ese token. Se valida con un export real de Godot 4.2.

## Límites de los planes gratis (verificados en nov-2026)

| Servicio | Gratis incluye | Lo que limita |
|---|---|---|
| Cloudflare R2 | 10 GB-mes, 1 M escrituras, 10 M lecturas, descarga sin costo | Los juegos se guardan **descomprimidos**; luego ≈ US$0,015/GB-mes → cupos por usuario |
| Supabase | 500 MB de base, 2 proyectos | Se pausa tras 1 semana sin actividad; el mail integrado tiene tope por hora → SMTP propio al lanzar |
| Vercel Hobby | gratis | Solo uso personal/no comercial: al monetizar hace falta Pro |
| Servidor de juegos (worker + gateway + túnel) | — | No tienen hogar gratis en Vercel/Cloudflare: un VPS chico con Docker (desde el 2026-11-30, Hostinger KVM 1 en São Paulo); el túnel de Cloudflare es gratis |
| Dominios | — | 2 dominios (sitio y juegos), pago anual |

## Decisiones menores adoptadas

Marca (wordmark `tradfal.` + monograma pixel) · landing con datos reales (sin «38 creando ahora» ni toasts simulados; «Novedades» estático; el destacado lo elige el equipo) · jugar sin cuenta (me gusta, comentar, guardar y seguir requieren cuenta) · cupos por defecto configurables: 5 subidas/día, 10 juegos/usuario, 1 GB/usuario, imágenes ≤ 5 MB, GIF/MP4 ≤ 20 MB · versiones: `number` entero en la ruta (`v1`, `v2`…) y `label` editable («v0.3») · reproductor: aviso de sonido y botón de silencio propio de la plataforma (mediante el puente que el gateway agrega al HTML del marco; ver DECISIONS «Controles del reproductor»), marco 16:9 que se ajusta a la ventana, overlay a pantalla completa donde no haya Fullscreen API · «no funciona» va al creador, el resto a la cola de admin · captcha Cloudflare Turnstile en registro y formulario de copyright.

## Riesgos que se validan primero (Fase 2)

1. ~~Un S3 local con PUT firmado, CORS y metadatos `Content-Encoding`~~ ✔ resuelto con Supabase Storage. Falta probar el worker Python (`boto3`) contra ese endpoint y crear el bucket `games` **sin** lista de tipos MIME (los juegos llevan `.wasm`, `.js`, `.html`…).
2. COOP/COEP con Godot 4.2 dentro de `/play`.
3. La CSP estricta contra exports reales (Phaser con CDN, Scratch, Twine, Construct).
4. Safari puede borrar el storage de un origen embebido tras ~7 días sin interacción: las partidas guardadas podrían perderse (se documenta).
