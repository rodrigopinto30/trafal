# Guía de desarrollo

Cómo levantar, probar y entender el código de Tradfal. Qué hace la aplicación está en el [README](../README.md); la arquitectura de alojamiento de juegos, en [ARQUITECTURA.md](ARQUITECTURA.md).

## Levantarlo

Lo único que necesitás instalado es **Docker** (con Compose v2) y unos 4 GB de RAM libres. Node, pnpm y el CLI de Supabase corren dentro de contenedores o se descargan solos.

```bash
./start.sh        # la primera vez baja imágenes (unos minutos)
```

| Qué | Dónde |
|---|---|
| **Web** | http://localhost:3000 (el idioma sale de tu navegador; se cambia en *Configuración*, o con `/en`) |
| Correo de pruebas — acá llegan los mails de confirmación | http://localhost:54324 |
| Supabase Studio (explorar la base) | http://localhost:54323 |
| API de Supabase | http://127.0.0.1:54321 |
| Servidor de juegos — cada juego vive en `http://<id>.games.localhost:4000` (los navegadores resuelven `*.localhost` solos; con `curl` hay que mandar la cabecera `Host`) | http://games.localhost:4000 |

**Cuentas de prueba** (contraseña `tradfal123`): `valen@tradfal.test` (@valen_makes), `mateo@tradfal.test` (@mateo_g) y `admin@tradfal.test` (@equipo_tradfal, admin). Hay otras siete (`sofi@`, `nacho@`, `juli@`, `caro@`, `tomi@`, `male@`, `santi@` + `tradfal.test`) que son creadoras de los **16 juegos de ejemplo** que llenan la portada. Son datos de desarrollo: `./start.sh --reset` los carga.

**Para ver el flujo completo de un registro nuevo:** *Crear cuenta* (hay que tener 18 años o más y repetir la contraseña) → abrí http://localhost:54324 → tocá el link del mail → elegí tu @usuario (si está libre, es tuyo: no hacen falta números) → ya tenés perfil. Después, desde el menú de tu cuenta, entrá a *Configuración*: ahí cambiás tu **foto**, tus datos, los **géneros** que te gustan (tocá para elegir, tocá de nuevo para sacar) y el **idioma**. Probá también *Seguir* en el perfil de otra persona.

```bash
./stop.sh                 # baja todo y conserva tus datos
./stop.sh --purge         # baja todo y BORRA la base (empezar de cero)
./start.sh --reset        # recrea la base desde las migraciones + seed
./start.sh --prod         # la web compilada, como en producción
```

## Verificar que todo anda

```bash
./check.sh                # lint + tipos + tests unitarios + worker de Python + tests de la base (RLS/permisos) + tipos de la DB al día
./check.sh --e2e          # además, pruebas de punta a punta con Playwright (~2 min)
./check.sh --build        # además, comprueba que la web compila para producción (next build, en una imagen aparte)
./pnpm test               # solo los tests unitarios
tools/worker-check.sh     # solo el worker de Python (ruff, mypy estricto, pytest), en Docker
tools/check-media-headers.sh <url>   # comprueba que el dominio público de medios sirva nosniff (ver «Medios en producción»)
tools/validate-zip.sh juego.zip   # valida un zip con las reglas de subida y muestra el resultado en JSON
tools/lighthouse.sh               # Lighthouse (rendimiento, accesibilidad, buenas prácticas, SEO) de la versión de producción; --mobile, --pages "/ /explore", --runs 5, --keep
docker compose logs -f worker      # qué está haciendo el worker de juegos (qué versión toma, qué rechaza y por qué)
docker compose logs -f gateway     # qué pide el navegador al servidor de juegos
./pnpm add <paquete>      # pnpm dentro del contenedor (no hace falta Node en tu máquina)
```

Qué cubren los tests:

- **Base de datos (pgTAP, 1061 aserciones):** quién puede leer/escribir cada tabla, por rol (visitante, dueño, otra persona, admin, cuenta suspendida). Un test de invariantes falla si alguien agrega una tabla sin RLS o abre una columna protegida al cliente. Se probó rompiendo permisos a propósito: los tests lo detectan.
- **Worker de Python (pytest, 150):** el validador de zips contra archivos armados a mano a nivel de bytes: rutas con `..`, absolutas, con barra invertida, con caracteres de control o de dirección; symlinks y archivos especiales; ejecutables (por extensión y por bytes iniciales, también disfrazados); zips anidados; cifrados; zip-bombs (tamaño declarado falso, entradas que se pisan, millones de entradas); nombres duplicados por mayúsculas o Unicode; `index.html` obligatorio. Más la paridad entre el JSON de reglas y los códigos de error, y el worker de punta a punta con un almacenamiento y una cola simulados: publica cada archivo con su tipo y codificación, no publica nada de un zip rechazado, devuelve a la cola lo que falla por infraestructura sin dejar archivos a medias, detecta el motor y vacía su carpeta de trabajo.
- **Unitarios (Vitest: 590 de la web y 72 del servidor de juegos):** esquemas de **Zod** y saneado de texto, reglas del @usuario (con paridad contra la migración), **inspección de imágenes** (PNG/JPEG/WebP manipulados, animados, con datos pegados), recorte de la foto, i18n (paridad es/en, voseo), seguridad de redirecciones, **contraste de colores ≥ 4,5:1 de toda la paleta** y que no haya caracteres invisibles en el código.
- **Elegir el juego de la semana:** `tools/featured-game.sh show | set <id> [--week] [--quote] | clear [--week]` (con `ADMIN_EMAIL` y `ADMIN_PASSWORD`; en local el admin de ejemplo es `admin@tradfal.test` / `tradfal123`). Siempre pasa por las funciones auditadas de la base.
- **Lighthouse (`tools/lighthouse.sh`, versión de producción, mediana de 3 corridas):** en **celular** (la medición exigente) la portada da 93, Explorar 89, Creadores 95, un perfil 90, la página de un juego 87 y la Comunidad 74 (la limita una imagen de 500 KB de los datos de prueba, ver «Limitaciones» en `docs/DECISIONS.md`); en **escritorio** 95–100. **Accesibilidad 100, SEO 100 y CLS 0** en todas. «Buenas prácticas» marca 79 en local por medirse sin HTTPS. El criterio de la fase (≥ 85 en la portada y en la página de un juego) se cumple y la herramienta lo exige.
- **Punta a punta (Playwright, 662 = 331 × 2 tamaños; las 17 que miden el cursor o las barras de scroll reales solo corren en escritorio y las 8 del captcha se saltean si el sitio no tiene claves de Turnstile):** registro (18+, contraseña repetida) → mail → onboarding (@usuario libre sin números, sugerencias) → configuración (foto, géneros, idioma) → seguir → cerrar sesión; **jugar un juego publicado en un marco aislado** (atributos del marco, pantalla completa, reiniciar, conteo de partidas, reportar, cabeceras del servidor de juegos y que una dirección abierta directo lleve a Tradfal); **un juego malicioso que ataca al sitio y a quien juega (cookies, `top`, popups, formularios, descargas, red, service worker, cámara…) sin conseguir nada**; **me gusta y guardar en juegos y avances (contador real, estado que persiste, «Guardados», visitantes llevados al login)**; **publicar un avance con imagen, GIF y video, rechazar archivos falsos o disfrazados, editar todo (tipo, juego, texto y archivos: quitar, agregar, reordenar) y borrarlo con sus archivos sin que otra persona vea esas opciones**; **comentar un juego y un avance, responder (un nivel), editar y borrar lo propio y que otra persona no pueda tocarlo**; **las preguntas del creador (responder una sola vez, editar la respuesta) y que solo el creador marque «Me sirvió»**; **el feed de la comunidad (filtros por tipo, páginas más antiguas, «A quienes seguís», direcciones con valores raros) y compartir (menú del dispositivo o enlace copiado)**; **explorar con filtros por género, motor y celular, orden (nuevos, tendencia, más jugados, relevancia), texto y filtros juntos, direcciones con valores raros y páginas que no existen**; **«Sorprendeme» (lleva a un juego al azar, nunca al actual, respeta el idioma y no se deja engañar por valores raros)**; **el directorio de creadores (búsqueda por nombre, filtros por motor y género, orden, seguir desde la tarjeta, direcciones con valores raros)**; **el juego de la semana (el admin elige y saca, la portada lo muestra, una semana futura no cambia la de hoy, y nadie más puede)**; **reportar un avance, un comentario y un perfil (motivos según el tipo, una sola vez, nada en lo propio) y que la administración los vea con su evidencia**; **los documentos legales (los cuatro, en español e inglés, con su marca de borrador, un índice que lleva a cada sección y sin ningún {dato} sin completar)**; **eliminar la cuenta (hay que escribir el @usuario, cancelar no borra nada, el servidor lo vuelve a comprobar, y después desaparecen el inicio de sesión, el perfil, el avance y los archivos; la administración no puede)**; **el captcha (se corre con las claves de prueba de Cloudflare: el registro y los reclamos esperan a que se resuelva, y el servidor rechaza el reclamo si la comprobación falla)**; **los reclamos de derechos de autor (formulario público sin cuenta, solo lo publicado del sitio, la administración lo toma, oculta lo reclamado con un motivo y lo restaura, y queda en el registro)**; **los topes de uso (la base rechaza el comentario que pasa el límite, la pantalla lo explica, no afecta a otra persona y la administración no tiene tope)**; **las notificaciones (la campanita se actualiza sola, avisos de comentario, me gusta y seguidor, abrir un aviso lo marca como leído, lleva al comentario y lo resalta, marcar y quitar, y que nadie toque los de otra persona)**; **suspender y levantar una cuenta (aviso en todas las páginas, no puede reportar, vuelve a poder, la administración no se suspende y queda en el registro)**; **el panel de administración (solo admins, un reporte pasa por tomar / ocultar y resolver / restaurar, todo queda en el registro, y el juego de la semana se elige desde su pantalla)**; **SEO (metadatos, canónicas e idiomas de cada tipo de página, vistas filtradas que no figuran, `robots.txt` cerrado en un sitio no público, `sitemap.xml` con traducciones, tarjetas PNG de 1200 × 630 y datos estructurados que no se dejan cerrar por la bio de nadie)**; **subir versiones nuevas de un juego, elegir cuál se juega (el servidor de juegos la sirve de verdad), editar su nombre y sus cambios y ver la lista pública**; **el buscador de la portada** (sugerencias, teclado, tildes, texto hostil, inglés) y que **el menú de la cuenta y los avisos de «guardado» no muevan ni repitan nada**; **el servidor rechaza fotos manipuladas** (HTML disfrazado, SVG, tamaño o tipo falso, animadas, con datos pegados); el idioma sale del sistema y se cambia en Configuración; la **manito en todo lo clickeable** (se mide el cursor real); rutas protegidas; sin scroll horizontal a 360 px; objetivos táctiles ≥ 44 px; auditoría de accesibilidad **axe WCAG 2.2 AA** en las pantallas de `helpers/pages.ts`, en escritorio y celular; **HTML válido para el validador de la W3C** en esas mismas pantallas (`w3c.spec.ts`; `e2e/run.sh` levanta el validador en `127.0.0.1:8888` y lo baja al terminar); y **lo que WCAG 2.2 pide y axe no mide** (`wcag.spec.ts`: reflujo a 320 px, espaciado de texto, foco visible y no tapado por la barra, sin trampas de teclado, «reducir movimiento», avisos anunciados, login que deja pegar).

## Variables de entorno

`./start.sh` crea `.env` desde [`.env.example`](../.env.example) la primera vez. Todo tiene un valor que funciona en local.

| Variable | Para qué | Por defecto |
|---|---|---|
| `SITE_URL` | URL pública del sitio (links de los mails, redirecciones, metadatos) | `http://localhost:3000` |
| `WEB_PORT` | Puerto donde se publica la web | `3000` |
| `WEB_BIND` / `GAMES_BIND` | En qué interfaz se publican la web y los juegos: `0.0.0.0` para abrirlos desde el celular por la red | `127.0.0.1` (solo esta máquina) |
| `CLAIMS_SERVER_KEY` | Clave con la que la web firma los reclamos de derechos de autor (la base solo los acepta con ella); en local la genera `start.sh` | generada |
| `S3_BUCKET_MEDIA_HIDDEN` | Bucket **privado** donde van los archivos de lo que la moderación oculta | `media-hidden` |
| `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` / `_SECRET` | Login con Google (opcional) | vacío (botón oculto) |
| `SUPABASE_AUTH_EXTERNAL_DISCORD_CLIENT_ID` / `_SECRET` | Login con Discord (opcional) | vacío (botón oculto) |
| `LEGAL_CONTACT_EMAIL` | Email de contacto que ofrecen los documentos legales, además de los canales del sitio. Es texto público y entra **al compilar** (argumento de build) | vacío (esas frases no aparecen) |
| `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Captcha de Cloudflare Turnstile del registro y de los reclamos (la clave del sitio es pública; la secreta la ve solo el servidor) | vacías (sin captcha, solo en un sitio no público) |
| `GAMES_BASE_URL` | Origen del dominio de juegos sin el id; cada juego se sirve en `<id>.<ese host>`, que tiene que ser **otro sitio** que `SITE_URL` | `http://games.localhost:4000` (lo escribe `./start.sh`; el puerto sale de `GAMES_PORT`) |
| `WORKER_DATABASE_URL` | Conexión del worker de juegos a Postgres con el rol mínimo `game_worker` (solo puede llamar a las funciones del esquema `worker`) | la genera `./start.sh`, con una contraseña propia de tu máquina (`WORKER_DB_PASSWORD`, en `.env.supabase`) |
| `S3_*`, `MEDIA_PUBLIC_URL` | Dónde se guardan las imágenes y los zips de juegos (S3 compatible: en producción, Cloudflare R2). `S3_PUBLIC_ENDPOINT` es el mismo endpoint visto desde el navegador (firma las subidas); `S3_BUCKET_QUARANTINE` es el bucket de los zips sin revisar y `S3_BUCKET_GAMES` el de los juegos publicados (la web lo usa solo para borrar los archivos de una cuenta eliminada) | las genera `./start.sh` (S3 de Supabase Storage); ver `.env.example` para producción |

Las claves y URLs de Supabase **no** se configuran a mano: `start.sh` las lee de Supabase y las deja en `.env.supabase` (generado, ignorado por git; incluye las credenciales del almacenamiento local). El navegador usa `http://127.0.0.1:54321`; el servidor de Next, dentro de Docker, usa la red interna (`SUPABASE_INTERNAL_URL`) y, para guardar imágenes, `host.docker.internal:54321`.

### Login con Google

1. En [Google Cloud Console](https://console.cloud.google.com/apis/credentials) creá un *ID de cliente de OAuth* de tipo **Aplicación web**.
2. Agregá como URI de redirección autorizado: `http://127.0.0.1:54321/auth/v1/callback`.
3. Pegá el ID y el secreto en `.env` (`SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` y `…_SECRET`).
4. Reiniciá: `./stop.sh && ./start.sh`. El botón «Continuar con Google» aparece solo.

### Login con Discord

1. En el [Discord Developer Portal](https://discord.com/developers/applications) creá una aplicación (**New Application**).
2. En **OAuth2** copiá el *Client ID* y generá el *Client Secret* (**Reset Secret**).
3. En **OAuth2 → Redirects** agregá `http://127.0.0.1:54321/auth/v1/callback` y guardá.
4. Pegá los dos valores en `.env` (`SUPABASE_AUTH_EXTERNAL_DISCORD_CLIENT_ID` y `…_SECRET`).
5. Reiniciá: `./stop.sh && ./start.sh`. El botón «Continuar con Discord» aparece solo.

En producción, la dirección de retorno es la de tu proyecto de Supabase (`https://<proyecto>.supabase.co/auth/v1/callback`), en Google y en Discord, y las credenciales se cargan en el panel de Supabase (*Authentication → Providers*). Discord pide los permisos `identify` y `email`: quien entra por primera vez pasa por el onboarding (elige su @usuario, confirma los 18+ y acepta los términos), igual que con Google.

### Captcha (Turnstile)

1. En el panel de Cloudflare → **Turnstile** creá un widget con el dominio del sitio; te da una **clave del sitio** y una **clave secreta**. Pegalas en `.env` (`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) y reiniciá la web.
2. **En producción, además**, activá el captcha en Supabase (Authentication → Attack Protection → *Enable CAPTCHA protection*, proveedor Turnstile, con la **misma clave secreta**): así el registro, el login, la recuperación de contraseña y el borrado de cuenta quedan protegidos también contra llamadas directas a la API (los cuatro formularios mandan su captcha). En local, para probarlo: `[auth.captcha]` en `supabase/config.toml` (`enabled = true`, `provider = "turnstile"`, `secret = "env(…)"`).
3. **Probarlo en local sin cuenta**: Cloudflare publica claves de prueba. Sitio `1x00000000000000000000AA` con secreta `1x0000000000000000000000000000000AA` (siempre pasa) o `2x0000000000000000000000000000000AA` (la comprobación del servidor siempre falla). Con ellas, `E2E_TURNSTILE=pass ./e2e/run.sh tests/turnstile.spec.ts` (o `=fail`, con la otra secreta) corre la prueba que habla con Cloudflare de verdad; sin esa variable se saltea.

### Medios en producción (R2): `nosniff`

Las imágenes y los videos que sube la gente se sirven desde el dominio público del bucket de medios (`MEDIA_PUBLIC_URL`). Ese dominio tiene que responder `X-Content-Type-Options: nosniff`: sin esa cabecera, un navegador puede «adivinar» el tipo de un archivo y tratar como otra cosa uno que tiene forma de imagen. R2 no deja fijar cabeceras de respuesta por objeto, así que se pone con una regla de Cloudflare (una vez, al montar el dominio):

1. Cloudflare → el dominio de medios → **Rules → Transform Rules → Modify Response Header → Create rule**.
2. Condición: *Hostname* **equals** el dominio de medios (por ejemplo `media.tu-dominio.com`).
3. Acciones, las dos con *Set static*: `X-Content-Type-Options` = `nosniff` (obligatoria) y `Content-Security-Policy` = `default-src 'none'; sandbox` (recomendada: si algún archivo se abriera como documento, no podría ejecutar nada). La CSP no afecta a las imágenes y videos que Tradfal muestra: se aplica solo a lo que se abre directo desde ese dominio.
4. Comprobarlo con un archivo real: `tools/check-media-headers.sh https://media.tu-dominio.com/avatars/<id>/<archivo>.webp`. Sale con error si falta `nosniff`, si el tipo no es de imagen o video, o si no responde 200, y avisa si falta la CSP.

En local no hace falta: Supabase Storage no manda `nosniff` y `tools/check-media-headers.sh` (sin argumentos, prueba la última foto de la base local) lo marca como faltante; es esperable.

### Servidor de juegos en producción

La web vive en Vercel, pero el **worker** (revisa los `.zip`) y el **gateway** (sirve cada juego en `<id>.<dominio de juegos>`) necesitan un programa prendido todo el tiempo: corren con Docker en un servidor propio (un VPS con Ubuntu 24.04), junto con un **Cloudflare Tunnel** que conecta el dominio de juegos con el gateway. Todo está en [`deploy/games-server/`](../deploy/games-server/).

- **Nada escucha en un puerto público.** El firewall del servidor solo deja entrar SSH (con clave, sin contraseña); los juegos llegan por el túnel, que sale del servidor hacia Cloudflare. Cloudflare pone el certificado de `*.<dominio de juegos>`.
- **Configuración en `/opt/tradfal/.env` del servidor** (modelo: `deploy/games-server/server.env.example`). Las claves no se escriben a mano ni pasan por un chat: las pide `set-secrets.sh` en el propio servidor.
- **Tres tokens de R2 distintos, cada uno con lo mínimo**: la web (*Object Read & Write* sobre los cuatro buckets), el worker (*Object Read & Write* solo sobre cuarentena y juegos) y el gateway (*Object Read only* solo sobre juegos).
- **La base**: el worker entra como `game_worker` por la dirección directa de Supabase (`db.<ref>.supabase.co`, que solo tiene IPv6: la red de Docker lo tiene habilitado) con `sslmode=verify-full` y el certificado raíz de Supabase.

Tareas comunes (desde la raíz del repo; `<servidor>` es `root@<ip>`):

```bash
deploy/games-server/deploy.sh <servidor>                       # sube el código del worker y el gateway, reconstruye y reinicia lo que cambió
ssh <servidor> docker logs -f tradfal-worker-1                  # qué revisa el worker (y por qué rechaza un zip)
ssh <servidor> docker logs -f tradfal-gateway-1                 # qué pide el navegador al servidor de juegos
ssh <servidor> docker ps                                        # estado de los tres contenedores (worker, gateway, tunnel)
ssh -t <servidor> /opt/tradfal/app/deploy/games-server/set-secrets.sh worker    # cambiar la clave de R2 del worker
ssh -t <servidor> /opt/tradfal/app/deploy/games-server/set-secrets.sh gateway   # cambiar la clave de R2 del gateway
```

Montarlo en un servidor nuevo (una vez):

1. Ubuntu 24.04 con tu clave SSH. Endurecerlo: SSH solo con clave, `ufw` con solo `OpenSSH`, `unattended-upgrades`, Docker desde su repositorio oficial con logs acotados.
2. Escribir `/opt/tradfal/.env` con los valores de `server.env.example` y correr `deploy.sh`: sube el código y avisa que faltan las claves.
3. `set-secrets.sh worker` (pide el token del worker, genera la contraseña de `game_worker` y muestra el `alter role … with login password …` que hay que correr una vez en el SQL Editor de Supabase) y `set-secrets.sh gateway`.
4. El túnel: en el servidor, `cloudflared tunnel login` (se autoriza en el navegador, eligiendo **solo** el dominio de juegos), `cloudflared tunnel create tradfal-games` y `cloudflared tunnel route dns tradfal-games "*.<dominio de juegos>"` (y el dominio pelado). La credencial queda en `/opt/tradfal/cloudflared/<id>.json` y su id va en `TUNNEL_ID`. Después se borra `cert.pem`: el túnel no lo necesita.
5. `COMPOSE_PROFILES=games` en el `.env` y `deploy.sh` otra vez: levanta el gateway y el túnel.
6. En Vercel, `NEXT_PUBLIC_GAMES_BASE_URL=https://<dominio de juegos>` y un deploy nuevo (sin caché).

**Ojo con las migraciones**: el despliegue de la web en Vercel no toca la base. Después de mergear una migración hay que aplicarla en producción (`.tools/supabase migration list --linked` muestra cuáles faltan, `.tools/supabase db push --linked` las aplica). Si falta una, la web falla en silencio: el 2026-11-30 la lista de juegos salía vacía porque la base no tenía la columna del GIF.

## Cómo está armado

```
tradfal/
├─ start.sh · stop.sh · check.sh · pnpm        scripts (todo corre en Docker)
├─ docker-compose.yml · docker/{web,worker}.Dockerfile
├─ apps/web/                                   Next.js 16 · TypeScript estricto · Tailwind 4 · shadcn
│  ├─ src/app/[lang]/…                         páginas (el idioma es el segmento raíz)
│  ├─ src/proxy.ts                             idioma (es sin prefijo, /en) + refresco de la sesión
│  ├─ src/components/{ui,brand,layout,auth,profile,settings}
│  ├─ src/i18n/                                i18n propio (plurales ICU, rutas con idioma)
│  ├─ src/messages/{es,en}.json                textos (español rioplatense con voseo + inglés)
│  └─ src/lib/{supabase,auth,profile,settings} clientes, capa de acceso a datos, Server Actions
│     └─ {validation,media,storage}            Zod + saneado · fotos (recorte, inspección) · cliente S3
├─ supabase/
│  ├─ migrations/                              esquema completo + RLS (7 migraciones)
│  ├─ tests/database/                          pgTAP: permisos de cada tabla
│  ├─ templates/                               mails bilingües con la identidad de Tradfal
│  └─ seeds/                                   10 cuentas, 16 juegos, 30 avances y comentarios de ejemplo
├─ apps/gateway/                               Node 24 + TypeScript: servidor de juegos (<id>.games…) con cabeceras de seguridad; el handler usa Request/Response estándar
├─ worker/                                     Python 3.13: valida y publica los zips de juegos (boto3 + psycopg; el validador usa solo la biblioteca estándar)
│  ├─ src/tradfal_worker/                       reglas, validador, cola (Postgres), almacenamiento (S3), procesador, bucle del worker, CLI
│  └─ tests/                                   pytest (con un armador de zips a mano para los casos maliciosos)
├─ packages/shared/upload-rules.json           reglas de subida: fuente única (límites, extensiones, códigos de error)
├─ e2e/                                        Playwright (corre en la imagen oficial)
├─ tools/                                      db-types.sh (tipos desde el esquema) · worker-check.sh · validate-zip.sh · lighthouse.sh · featured-game.sh
└─ docs/                                       ARQUITECTURA.md · DATABASE.md · DECISIONS.md · DESARROLLO.md
```

- **Next.js 16 con Cache Components + prefetch parcial:** cada página tiene un caparazón estático (nav, footer, marco) que llega al instante y lo que depende de la sesión llega por *streaming* dentro de `<Suspense>`. El `next build` falla si algo lee cookies/params fuera de un `<Suspense>`.
- **La seguridad vive en la base de datos:** RLS en todas las tablas y permisos por columna, no en la interfaz. Detalle en [docs/DATABASE.md](DATABASE.md).
- **Diseño:** tokens en [`globals.css`](../apps/web/src/app/globals.css) (colores de la marca, Oxanium / Space Grotesk / Pixelify Sans, brillo neón, cursor pixelado, aurora y píxeles flotantes que se apagan en celular y con `prefers-reduced-motion`).

Las decisiones de diseño y por qué se tomaron están en [docs/DECISIONS.md](DECISIONS.md).

## Seguridad

La revisión completa, cada falla con su arreglo y los **pasos de producción** (captcha en Supabase, clave de reclamos, bucket privado, TLS del worker, límites en Cloudflare) están en [SEGURIDAD.md](SEGURIDAD.md). Lo que conviene saber al tocar el código:

- La **Content-Security-Policy** del sitio la arma `lib/security/csp.ts` y la pone el proxy (necesita la dirección de subida, que se conoce al arrancar). Si agregás un origen nuevo (un CDN, otro proveedor), va ahí; `quality.spec.ts` falla si una página viola la CSP.
- Las **dependencias del worker** se instalan desde `worker/requirements.lock`, con hashes. Si cambiás `requirements.txt`: `docker run --rm -v "$PWD/worker":/w -w /w python:3.13.18-slim-bookworm sh -c "pip install -q pip-tools && pip-compile --generate-hashes --strip-extras --no-header -o requirements.lock requirements.txt"` (un test exige que coincidan).
- **pnpm** no instala versiones publicadas hace menos de 7 días ni paquetes que perdieron su procedencia (`pnpm-workspace.yaml`). Si una dependencia legítima queda frenada, revisala y agregala a `trustPolicyExclude` con su versión exacta.
- **Los puertos de Supabase** (54321–54324) quedan abiertos a la red local: el CLI no deja limitarlos. La regla de firewall para cerrarlos está en SEGURIDAD.md.
- **Admins:** en local ya existe `admin@tradfal.test`. Los demás se nombran desde *Administración → Cuentas* («Hacer admin» / «Quitar admin», con motivo; función `set_account_role`). El primer admin de una instalación nueva se nombra a mano, una vez: el SQL está en SEGURIDAD.md → Pasos de producción.

## Si algo falla

| Síntoma | Qué hacer |
|---|---|
| «Docker no responde» | Arrancá Docker; en Linux tu usuario tiene que estar en el grupo `docker`. |
| Un puerto está ocupado (3000, 54321–54324) | Cambiá `WEB_PORT` en `.env`; para Supabase, cerrá lo que use esos puertos. |
| `invalid cluster node while attaching to network` al arrancar (después de reiniciar la máquina) | Los contenedores apagados de Tradfal apuntaban a la red de Supabase anterior (el CLI la crea de nuevo al arrancar). `./start.sh` ya los borra antes de levantar; si apareciera igual: `docker rm tradfal-web-1 tradfal-gateway-1 tradfal-worker-1 && ./start.sh` (no guardan datos). Ese mensaje raro sale cuando Docker quedó como nodo de un Swarm roto: `docker swarm leave --force`. |
| Quedó un estado raro | `./stop.sh --purge && ./start.sh` (empieza de cero). |
| El login con Google o con Discord no aparece | Revisá que las dos variables de ese proveedor estén en `.env` y reiniciá (`./stop.sh && ./start.sh`: Supabase lee los proveedores al arrancar). |
| «No pudimos guardar la foto» | El servidor guarda las imágenes en el S3 de Supabase Storage: tiene que estar corriendo (`./start.sh`) y el contenedor web necesita `host.docker.internal` (ya está en `docker-compose.yml`). `./start.sh` también crea el bucket `media`. |

> **Aviso (solo desarrollo):** Supabase local publica sus puertos en todas las interfaces y Studio no tiene contraseña. No lo uses en redes que no sean de confianza.
