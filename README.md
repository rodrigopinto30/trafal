# Tradfal

La red social para quienes hacen videojuegos que se juegan en el navegador. Subís tu juego, mostrás cómo lo hacés con avances (devlogs), y la comunidad lo juega gratis, lo comenta y te da feedback. No es una tienda ni una competencia: es un lugar para quienes están empezando a crear y quieren que alguien juegue lo que hicieron.

Para levantar el proyecto y correr las pruebas: [docs/DESARROLLO.md](docs/DESARROLLO.md).

En esta guía, **Hoy** es lo que ya funciona y **Próximamente** lo que está planificado.

## Qué hace Tradfal

### Cuentas y acceso

**Hoy**
- **Crear cuenta con email y contraseña.** La contraseña tiene entre 8 y 72 bytes e incluye letras y números; hay que escribirla dos veces. Es obligatorio tildar «tengo 18 años o más y acepto los Términos y la Política de privacidad». No se pide fecha de nacimiento: queda guardada la versión de los términos aceptada y cuándo se aceptó.
- **Confirmación por email.** Llega un mail bilingüe con un link que funciona aunque lo abras en otro dispositivo o navegador.
- **Entrar con Google o con Discord** (opcionales: cada botón aparece al configurar sus credenciales).
- **Completar el perfil al entrar por primera vez**: elegís tu @usuario y tu nombre. Quien llega con Google o Discord confirma ahí los 18+ y los términos.
- **Iniciar y cerrar sesión**, **cambiar la contraseña** desde *Configuración → Cuenta* (pide la actual) y **recuperarla** con un link por mail. La pantalla de recuperación responde igual exista o no la cuenta, para no revelar qué emails están registrados.
- **Pantallas protegidas**: si no tenés sesión te mandan a iniciar sesión y, al entrar, volvés a donde ibas. Solo se aceptan destinos internos del sitio, nunca links a otras páginas. Quien ya tiene sesión no ve el login ni el registro.
- **Errores claros y sin perder lo escrito**: si algo falla, el formulario conserva el email, las contraseñas y la casilla de términos.

### Perfiles

**Hoy**
- **@usuario** de 3 a 30 caracteres con letras, números, punto y guion bajo. **No hace falta ningún número**: si está libre, es tuyo. Podés escribirlo con mayúsculas o acentos y se guarda normalizado («Ñandú» pasa a `nandu`). El punto no puede ir al principio, al final ni repetido.
- **Disponibilidad en vivo** mientras escribís. Si el nombre está ocupado, te sugiere alternativas libres sin números (`_dev`, `_games`, `.codes`…). Hay una lista corta de nombres reservados para que nadie se haga pasar por el equipo. El @usuario no se puede cambiar, así los links nunca se rompen.
- **Datos del perfil**: nombre (hasta 50 caracteres), bio (hasta 280), ciudad, país (lista de 249 países en tu idioma) y los **géneros de juegos que te gustan**.
- **Géneros favoritos**: una grilla de 17 géneros con ícono (plataformas, arcade, puzzle, narrativo, roguelike, cozy, terror, ritmo, carreras, aventura, estrategia, disparos, simulación, deportes, lucha, incremental y otro). Tocás uno para elegirlo y lo tocás de nuevo para sacarlo; se muestran en tu perfil.
- **Foto de perfil** que reemplaza la letra de colores. Elegís una imagen (JPG, PNG o WebP, hasta 15 MB), la encuadrás arrastrándola con el dedo o el mouse, o con las flechas del teclado, y hacés zoom. Se guarda cuadrada de 256 px, en WebP (o JPEG si tu navegador no sabe generar WebP). El servidor la vuelve a verificar: formato real, tamaño exacto, que no sea animada y que no traiga datos escondidos. Al cambiarla o quitarla, la anterior se borra. Si no subís foto, tu avatar es tu inicial sobre un degradé único.
- **Página pública del perfil**: avatar, nombre, @usuario, bio, ubicación y géneros; contadores de seguidores, seguidos, juegos y avances; pestañas con **tus juegos** y **tus avances**. Si te falta la foto o los géneros, te aparece un aviso para terminar el perfil.
- **Seguir y dejar de seguir** a otras personas con respuesta inmediata y contador actualizado. Las listas de seguidores y seguidos muestran avatar, nombre y bio, y **un botón de seguir o dejar de seguir en cada persona** (menos en tu propia cuenta), sin tener que entrar a su perfil; al cambiarlo la persona queda en su lugar, así se puede volver a seguir. Quien no tiene cuenta, al tocar «Seguir» pasa por el login y vuelve al perfil.

### Avances

**Hoy**
- **Publicar un avance** (botón en tu perfil y en la página de tus juegos): cuatro tipos (**Avance**, **Nuevo juego**, **Pide feedback** y **Hito**, este con un dato destacado de hasta 12 caracteres), texto de hasta 2000 caracteres, un juego tuyo ya publicado (obligatorio para «Nuevo juego») y hasta **4 archivos**: imágenes PNG, JPG o WebP de hasta 5 MB, GIF de hasta 8 MB y videos MP4 de hasta 20 MB, cada uno con una descripción para quien no puede verlo.
- **El servidor no se fía de los archivos**: lee el formato real de los bytes (no el nombre ni el tipo declarado), rechaza lo que no sea exactamente un archivo bien formado (nada pegado atrás), las imágenes animadas que no sean GIF y las dimensiones desmedidas, y **saca los datos de la foto** (EXIF y XMP de los JPEG, como la ubicación GPS). Si algo falla a mitad de camino, no queda nada publicado.
- **Editar todo lo propio**: desde el menú del avance se abre una pantalla con el mismo formulario donde cambia **el tipo, el juego, el texto, el dato destacado y los archivos** (quitar, agregar, reordenar con flechas y cambiar la descripción). Se guarda todo junto o nada: si algo falla, el avance queda como estaba. **Borrar** elimina el avance con sus me gusta, comentarios y archivos. Nadie más ve esas opciones, y la base tampoco se lo permite.
- Los avances se ven en el perfil, en la página del juego y en «Guardados», con sus imágenes, GIF y videos (los videos no se descargan hasta que apretás play).

### Comentarios

**Hoy**
- **Comentar un juego** (sección «Comentarios» de su página) y **un avance** (cada avance tiene su propia página, `/posts/<id>`, a la que lleva su contador de comentarios). Hasta 1000 caracteres; un comentario es solo texto, sin tipo ni etiqueta.
- **Responder** a un comentario, en **un solo nivel** (no se responde a una respuesta) y sin etiqueta. Quien no tiene cuenta ve la invitación a iniciar sesión y vuelve al mismo lugar.
- **Editar y borrar lo propio**: el texto y la etiqueta se pueden cambiar mientras el comentario esté publicado (si moderación lo oculta, deja de poder tocarlo), y se puede borrar con sus respuestas. Nadie edita ni borra comentarios ajenos; la base tampoco se lo permite.
- Los contadores de comentarios de juegos y avances son los reales (los mantiene la base).

### Rendimiento

**Hoy**
- Se **mide** con Lighthouse sobre la versión de producción (`tools/lighthouse.sh`): en celular, la portada y la página de un juego dan **93 y 87** de rendimiento (el mínimo exigido es 85); en escritorio, 95–100; accesibilidad y SEO, 100, y sin saltos de diseño (CLS 0). Para lograrlo, el navegador descarga menos: ni Zod ni el cliente de base de datos viajan en las páginas públicas, y cada pantalla recibe solo los textos que usa.

### Buscadores y redes sociales

**Hoy**
- **Cada página dice quién es**: título, descripción, **dirección canónica** (siempre la limpia: una vista filtrada de la portada, Comunidad o Creadores apunta a la base y pide no figurar), **su versión en el otro idioma** (`hreflang`, con el español como predeterminado) y las tarjetas de **Open Graph** y de **Twitter**. Las pantallas de acceso, las listas de seguidores y las páginas que no existen piden no figurar.
- **Imagen para compartir** en la portada, en cada juego, en cada perfil y en cada avance (1200 × 630, con los colores de Tradfal, el nombre, quién lo hizo y, en los juegos, «Jugá gratis en el navegador»), en el idioma de la página. Lo que escribe una persona solo se dibuja como texto, recortado.
- **Datos estructurados** para los buscadores: el sitio con su buscador, cada juego como videojuego (gratis, en el navegador, con quién lo hizo y cuántas partidas lleva), cada perfil como persona y cada avance como publicación. Nada de lo que escribe una persona puede cerrar la etiqueta que los contiene.
- **`robots.txt` y `sitemap.xml`**: el sitemap lista las páginas fijas, todos los juegos publicados, los creadores y los avances, cada uno en los dos idiomas y con sus traducciones. `robots.txt` deja afuera las zonas privadas (cuenta, formularios, administración del juego) y las rutas técnicas. **Un sitio que no es público (localhost, `.local`, `.test`) se cierra por completo**: no se indexa una copia de prueba por error; en producción hay que poner el dominio real en `SITE_URL`.

### Buscar y filtrar (la antigua «Explorar»)

**Hoy**
- **Búsqueda y filtros en la portada** (`/?q=…`, para visitantes y para quien inició sesión; la pantalla «Explorar» ya no existe y `/explore` redirige a la portada con la misma búsqueda): la búsqueda de texto de siempre más **filtro por género**, y **orden** por más nuevos, **en tendencia** (más partidas en los últimos 7 días; a igual cantidad, más me gusta), más jugados y, cuando buscaste algo, más relevantes. Muestra la cantidad total de juegos que coinciden y pasa de a **24 por página**.
- Todo queda en la dirección (`/?q=…&genre=…&sort=…&page=…`): se puede compartir y funciona el botón de atrás. Los enlaces salen cortos (sin parámetros vacíos ni por defecto), cambiar un filtro vuelve a la primera página, buscar otro texto **conserva los filtros** y cualquier valor raro en la dirección se ignora.
- Solo aparecen juegos publicados: la base lo garantiza, también para quien tiene cuenta.

- **Sorprendeme**: un botón (en la portada, en la búsqueda y en la página de cada juego) que te lleva a un **juego publicado al azar**, con la misma chance para todos (sin favorecer a los más jugados) y sin repetir el juego en el que estás. Es un enlace común: funciona sin JavaScript y cada vez elige de nuevo.

### Primer juego de la semana

**Hoy**
- **El primer juego de la semana** (el banner grande de la portada, con una frase) lo **elige el equipo**: solo un administrador, solo entre los juegos **publicados** que su creador marcó como **primer juego**, y cada juego puede ser el de la semana **una sola vez**. Se puede dejar elegido con hasta 8 semanas de anticipación (no se muestra hasta que empieza su semana) y volver a elegir la misma semana lo reemplaza. Si una semana no tiene elegido, la portada muestra el último.
- Cada elección o cambio **queda en el registro de moderación**, que solo se agrega (nadie lo edita ni lo borra, ni siquiera un administrador): quién, qué y cuándo.
- Se elige desde **Administración → Juego de la semana** (o con `tools/featured-game.sh`, ver abajo).

### Administración

**Hoy**
- Los administradores ven **Administración** en el menú de la cuenta (`/admin`). Para cualquier otra persona esa dirección no existe, y no figura en los buscadores.
- **Reportes**: una cola con cada reporte y su evidencia (qué se reportó tal como estaba al reportar, el motivo, lo que escribió quien reportó, el estado actual del contenido y un enlace). Se filtra por abiertos, en revisión y resueltos. Un administrador puede **tomar** el reporte, **descartarlo**, **marcarlo como resuelto** o **ocultar el contenido y resolver**; un contenido oculto se puede **restaurar**.
- **Solo se modera ocultando o restaurando** (juegos, avances y comentarios): nada se borra ni se edita. Ocultar o restaurar exige un motivo, que lee la autoría del contenido en sus avisos.
- **Registro**: toda acción queda anotada (quién, qué, sobre qué, por qué y cuándo) en un registro que solo se agrega.
- **Juego de la semana**: elegir, ver lo que viene y sacar elecciones.
- **Cuentas**: buscar a una persona (por el comienzo de su @usuario o de una palabra de su nombre; o ver solo las suspendidas o solo la administración) y **suspender** su cuenta por 1, 7, 30 o 90 días o hasta que se la levante, o **levantarle** la suspensión. Siempre con un **motivo** que la persona lee. No se puede suspender a la administración ni a uno mismo. Desde un reporte hay un enlace directo a la cuenta de quien lo hizo.
- **Nombrar admins**: desde la misma pantalla, **Hacer admin** suma a una cuenta a la administración y **Quitar admin** le saca el rol, siempre con un motivo que la persona lee en sus avisos. Nadie cambia su propio rol (lo hace otra persona de la administración), así que siempre queda al menos un admin; una cuenta suspendida no puede ser admin. Queda en el registro. El primer admin de una instalación nueva se nombra a mano (ver docs/SEGURIDAD.md).

### Reclamos de derechos de autor

**Hoy**
- Quien es titular de una obra y cree que algo en Tradfal la infringe puede mandar un **reclamo** desde un **formulario público** (`/legal/copyright/claim`, con enlace desde la página de Derechos de autor), **sin cuenta**: nombre, email, organización (opcional), qué obra es suya, enlace a la original (opcional), **enlaces a lo reclamado** (juegos o avances de Tradfal), las dos **declaraciones** (buena fe y exactitud) y su firma.
- Un reclamo tiene que apuntar a **algo publicado** del sitio (el servidor lo deduce de los enlaces). Para que el formulario no sirva para inundar al equipo: **3 reclamos por día por email** y **60 por hora** en todo el sitio. Al enviar se muestra un **número de referencia**.
- Los datos del reclamo los ve **solo la administración** (no la autoría del contenido). En **Administración → Reclamos** se puede **tomar**, **descartar**, **marcar como resuelto** u **ocultar lo reclamado y resolver**: lo reclamado se oculta (reversible, como cualquier moderación), su autoría recibe un aviso con el **motivo** y todo queda en el registro. Si se aclara el reclamo, se puede **restaurar**.
- **No se manda nada por email** a quien reclama: el sitio no envía emails de este tipo (solo avisos dentro del sitio).

### Captcha

**Hoy**
- El **registro** y el **formulario de reclamos de derechos de autor** llevan un captcha de **Cloudflare Turnstile**: un control que casi siempre se resuelve solo, sin pedirle nada a la persona. El botón de enviar espera a que termine, y si el sitio no lo carga (por ejemplo, por un bloqueador de contenido) lo explica.
- **En un sitio público es obligatorio**: sin la clave secreta, el servidor **rechaza** esos formularios (y lo deja en el log) en lugar de dejarlos pasar; y si no puede preguntarle a Cloudflare, también rechaza. En local, sin claves, no hay captcha.
- Cada respuesta del captcha sirve **una sola vez**: tras cada intento el control se reinicia.
- **El registro lo comprueba Supabase Auth**, no solo la aplicación: se le pasa la respuesta y, con el captcha activado en la configuración de Supabase, nadie puede saltearlo llamando a la API directamente. **El formulario de reclamos lo comprueba el servidor** de la aplicación (la base ya limita cuántos reclamos entran por email y por hora).

### Límites de uso

**Hoy**
- Para frenar el abuso, cada persona tiene un **tope de acciones por período**, que cuenta y hace cumplir la **base de datos** (no la interfaz): **comentarios** 8 por minuto y 150 por día; **avances** 10 por hora y 30 por día; **reportes** 10 por hora y 30 por día; **seguir** 100 por hora y 400 por día; **me gusta** y **guardados** 300 por hora cada uno; **juegos nuevos** 10 por día; **cambios de la foto de perfil** 10 por día (más el tope de 5 versiones por día que ya había).
- Al pasarse, la acción se rechaza y la pantalla lo explica («Estás comentando muy seguido. Esperá un momento…»). Los intentos inválidos o rechazados **no cuentan**, y borrar lo que se acaba de publicar no devuelve el cupo.
- **La administración no tiene tope**, y tampoco lo tiene el sistema (el seed de ejemplo, el procesador de juegos).

### Notificaciones

**Hoy**
- Una **campanita** en la barra (solo con cuenta) con cuántos avisos **nuevos** hay (los que todavía no viste). Se actualiza **sola** mientras la página está abierta: si alguien comenta o te sigue, el número sube al instante. Al tocarla **se despliega un menú con los últimos 5 avisos** (los sin leer, resaltados) y **el número desaparece**: verlos en el menú no los marca como leídos, siguen resaltados en la pantalla Notificaciones hasta que los abrís. El menú trae un enlace **«Ver todas las notificaciones»**; cada aviso se abre igual que en la pantalla (se marca como leído y lleva a lo que pasó).
- La pantalla **Notificaciones** (`/notifications`) lista los avisos, de más nuevo a más viejo (20 por página). Cada uno dice quién, qué y dónde; al abrirlo se marca como leído y lleva a lo que pasó: si es sobre un comentario, **te deja en ese comentario** (lo centra en la pantalla) y lo **resalta unos segundos**. Se puede **marcar como leído**, **quitar**, o **marcar todos como leídos**. Como en un buzón, cada aviso tiene una **casilla**: elegís varios (o todos los de la página) y los marcás como **leídos** o **no leídos**, o los **eliminás** (pide confirmar antes).
- Se avisa de: un **comentario** en tu juego o avance; una **respuesta** a tu comentario; un **me gusta** en tu juego o avance (una vez por persona); un **seguidor** nuevo (una vez por persona); que el creador marcó tu comentario como **«Me sirvió»** (una vez por comentario); que una **versión** que subiste quedó lista o fue rechazada; y las decisiones de **moderación** sobre tu contenido o tu cuenta (con el motivo).
- Nadie recibe avisos de lo que hace él mismo. Solo dentro del sitio: no se manda nada por email.

### Suspensiones

**Hoy**
- Una cuenta suspendida **puede entrar y mirar**, pero no publicar, comentar, reportar, seguir ni dar me gusta (la base lo impone en cada tabla). En **todas las páginas** ve un aviso con el motivo y hasta cuándo dura.
- Una suspensión con fecha **termina sola** al llegar esa fecha; sin fecha dura hasta que la administración la levanta.
- Suspender y levantar quedan en el registro de moderación, y la persona recibe un aviso (sin saber qué administrador actuó).
- El aviso enlaza a **Configuración → Moderación**, donde la persona puede **apelar** (ver «Apelaciones»).

### Apelaciones

**Hoy**
- Se puede apelar lo que la administración decide sobre una persona: **su suspensión** y **lo suyo que se ocultó** (un juego, un avance o un comentario). Una cuenta suspendida también puede apelar: es lo único que le queda por escribir.
- En **Configuración → Moderación** se ve lo que está decidido ahora, con su motivo y su fecha, y un botón **Apelar** que pide un mensaje (hasta 1.000 caracteres). También hay un enlace desde el aviso de suspensión y desde la notificación de lo ocultado. Se puede apelar **una vez por decisión**, y hasta 5 apelaciones en revisión a la vez; si lo mismo se oculta o se suspende de nuevo, es una decisión nueva y se puede apelar otra vez.
- En el panel, la pestaña **Apelaciones** (con la cantidad que espera) muestra quién apela, qué decisión, su motivo y el mensaje. La administración responde **mantener la decisión** o **revertirla** (se levanta la suspensión o vuelve a publicarse lo oculto), y siempre con una **respuesta** que la persona lee.
- La persona recibe una notificación con el resultado y la respuesta; todo queda en el registro de moderación.
- **Contranotificación**: si lo oculto fue por un **reclamo de derechos de autor**, la apelación común no sirve y se responde con una contranotificación: por qué creyó que fue un error, nombre completo, email de contacto y dos declaraciones (buena fe y exactitud). La administración la ve **junto al reclamo** (quién reclamó, qué obra) y decide mantenerlo oculto o volver a publicarlo, con una respuesta escrita. A quien reclamó se lo pone en contacto **a mano** (el sistema no escribe a nadie) y la persona nunca ve sus datos; el diálogo avisa que su nombre y email se pueden pasar a quien reclamó.

### Eliminar la cuenta

**Hoy**
- En *Configuración → Cuenta* podés **eliminar tu cuenta**. Para confirmar escribís tu @usuario **y tu contraseña** (o tu email, si tu cuenta entra solo con Google o Discord y no tiene contraseña): una sesión abierta en una pantalla ajena no alcanza. El botón se habilita cuando están completos y el servidor lo vuelve a comprobar todo; una contraseña equivocada no borra nada ni cierra tu sesión.
- Se borra **todo lo tuyo**, de verdad y sin vuelta atrás: tu perfil y tu inicio de sesión, tus juegos (con versiones, portadas, GIF y los archivos publicados), tus avances con sus imágenes y videos, tus comentarios, me gusta, guardados, seguidos y avisos, y tu foto. Los comentarios que otras personas dejaron en tus juegos se van con ellos.
- Se conserva lo que el sitio necesita para su seguridad: el registro de moderación y los reclamos de derechos de autor sobre tu contenido (sin tu cuenta).
- Las cuentas de administración no se pueden eliminar desde acá (primero hay que quitarles el rol), para que el sitio nunca se quede sin administración por un clic.

### Documentos legales

**Hoy**
- Los cuatro documentos están escritos, cortos y en lenguaje claro, en español y en inglés: **Términos y condiciones**, **Política de privacidad**, **Normas de la comunidad** y **Derechos de autor** (`/legal/...`, enlazados desde el pie y desde el registro). Cada uno tiene su fecha de última actualización y un **índice** que lleva a cada sección.
- Dicen lo que Tradfal hace de verdad: qué datos se guardan (y que no se vende nada ni hay publicidad ni analítica de terceros), cómo funcionan la moderación, las suspensiones y los reclamos, que se puede eliminar la cuenta, y que cada juego corre aislado y bajo responsabilidad de quien juega.
- **Sin titular ni jurisdicción**: el contacto es por los canales del sitio (reportar, apelar desde Configuración → Moderación y el formulario de reclamos). Si se carga `LEGAL_CONTACT_EMAIL`, los documentos también ofrecen ese email; si no, esas frases no aparecen.
- **Aceptar de nuevo**: cuando cambian los textos se sube `TERMS_VERSION` y a las cuentas que aceptaron una versión anterior se les muestra un aviso en todas las páginas; las pantallas de la cuenta las llevan a `/accept-terms` (leer los documentos, confirmar la edad y aceptar) y vuelven a donde iban. Mientras no acepten pueden mirar el sitio, y la pantalla de eliminar la cuenta sigue disponible.

### Portada con sesión

**Hoy**
- Quien inició sesión ve **otra portada en la misma dirección** (`/` y `/en`) y con la misma estética que la búsqueda: el **buscador** junto a **Sorprendeme** y los **filtros** (género y orden), sin lema.
- Sin nada buscado, debajo van primero los **juegos** (**Recién agregados**, 8 de una vez), luego las **Novedades de quienes seguís** (los últimos avances de los creadores que sigue, con me gusta y guardar, y un enlace al feed filtrado; si no sigue a nadie, una invitación a descubrir creadores) y después **Los más jugados** y **Primeros juegos**. No hay banners ni invitaciones a crear una cuenta.
- Al buscar o filtrar, los resultados aparecen ahí mismo (con paginación), en lugar de las novedades y los estantes.
- Los visitantes siguen viendo la portada pública, que no cambia (sigue estática y rápida); si buscan, ven los resultados en `/?q=…`.

### Creadores

**Hoy**
- **Creadores** (`/creators`, abierta a cualquier persona): un directorio de **quienes tienen al menos un juego publicado** (quien solo juega todavía no es creador), con foto, nombre, @usuario, ubicación, bio, los géneros que les gustan, cantidad de juegos y de seguidores, y un botón para **seguir** desde la misma tarjeta. Quien no tiene cuenta pasa por el inicio de sesión y vuelve.
- **Buscar** por nombre o @usuario (sin importar tildes ni mayúsculas; cada palabra tiene que empezar una palabra del nombre o del @usuario), **filtrar** por el género que les gusta, y **ordenar** por más nuevos (el orden por defecto: Tradfal es para quienes recién empiezan), más seguidos o con más juegos. De a 12 por página.
- La vista vive en la dirección (`/creators?q=…&genre=…&sort=…&page=…`), con los mismos cuidados que Explorar: enlaces cortos, valores raros ignorados y páginas que no existen explicadas.

### Comunidad y compartir

**Hoy**
- **Comunidad** (`/feed`, abierta a cualquier persona): los avances de la gente que hace juegos, del más nuevo al más viejo, de a 12, con **filtros por tipo** (todo, avances, juegos nuevos, piden feedback, hitos) y «Ver más antiguas». Con cuenta se suma **«A quienes seguís»**, que muestra solo lo de las personas que seguís. La vista vive en la dirección: se puede compartir y funciona el botón de atrás; una dirección con valores raros vuelve al feed completo.
- **Compartir** (en cada avance y en cada juego): abre el menú de compartir del dispositivo si lo tiene y, si no, copia el enlace público (con el idioma que estás leyendo) y lo avisa.
- La portada lleva al feed con «Ver todos los avances».

### Preguntas del creador y «Me sirvió»

**Hoy**
- **Preguntas del creador**: las hasta 3 preguntas que se escriben al subir un juego aparecen en su página, en «Preguntas del creador», cada una con sus respuestas. Cualquier persona con cuenta responde cada pregunta **una sola vez** (y puede editar o borrar su respuesta); el creador no responde las suyas. Las respuestas no se mezclan con los comentarios generales y se les puede responder como a cualquier comentario.
- **«Me sirvió»**: quien creó el juego (o escribió el avance) marca los comentarios y respuestas de otras personas que le ayudaron; se ve una insignia «Le sirvió al creador» y se puede quitar. No se marcan los comentarios propios ni las respuestas a un comentario, y nadie más ve el botón: la base tampoco lo permite.

### Guardados

**Hoy**
- **Guardados** (menú de la cuenta): los juegos y los avances que guardaste, del más reciente al más viejo, solo visibles para vos. Desde ahí se quitan los avances guardados; si un juego o un avance se oculta o se borra, deja de aparecer.

### Configuración

**Hoy**
- Se llega con **Editar perfil**, en tu propio perfil (el menú de la cuenta ya no tiene «Configuración»). Tiene cuatro secciones en pestañas, con el mismo ancho que el perfil:
  - **Perfil**: foto, datos personales y géneros favoritos.
  - **Preferencias**: idioma de la interfaz.
  - **Cuenta**: cambiar la contraseña y eliminar tu cuenta.
  - **Moderación**: lo que se decidió sobre tu contenido o tu cuenta, y las apelaciones.
- **Cambiar la contraseña** pide la actual, y la nueva dos veces (mismas reglas que al registrarse, y distinta de la actual). Quedás con la sesión abierta en ese dispositivo y se cierra en todos los demás. Una cuenta que entra solo con Google o Discord no tiene contraseña que cambiar; si no te acordás de la actual, está el link de «Olvidé mi contraseña».

### Idioma

**Hoy**
- La interfaz está en **español rioplatense (con voseo)** y en **inglés**.
- El idioma sale del navegador o el sistema, y se cambia con el botón de la barra: **ENG** en el sitio en español, **ESP** en el inglés. Siempre está a la vista, también en el celular y sin cuenta. Lleva a la misma página en el otro idioma y queda recordado en ese dispositivo; con cuenta, también se guarda en la cuenta y vale en cualquier dispositivo donde inicies sesión (como en *Configuración → Preferencias*).
- El español no lleva prefijo en la URL y el inglés usa `/en`. Los textos que escriben los creadores (títulos, descripciones, avances) se muestran como los escribieron.

### Juegos

**Hoy**
- **Página de cada juego** (`/games/<id>`), abierta a cualquier persona, sin cuenta:
  - portada, título, creador, etiqueta de género, insignia «Primer juego» en los juegos que la tienen, y contadores de partidas, me gusta y comentarios;
  - **me gusta y guardar** (también en cada avance): responden al instante y el contador es el real; quien no tiene cuenta pasa por el login y vuelve al mismo lugar. Los me gusta y los guardados son privados: el público ve solo los contadores;
  - **Sobre este juego** (descripción corta) y **Cómo se juega** (controles), más hasta 8 etiquetas;
  - tarjeta del creador con acceso a su perfil;
  - los **avances** de ese juego y los **comentarios** con sus respuestas;
  - una invitación a crear cuenta para quien no tiene.
- **Jugar en el navegador, sin cuenta** (botón «Jugar gratis» de la página del juego): el juego corre en un marco aislado, en proporción 16:9 que se adapta al ancho de la pantalla (el diseño es responsive; no hay opciones de medida ni de dispositivo), y se sirve desde un **dominio distinto al de Tradfal** (`<id>.games…`), de modo que no puede leer tu sesión ni tu almacenamiento. El marco no puede navegar la ventana de Tradfal, abrir ventanas, enviar formularios ni descargar archivos. Trae **pantalla completa** (se sale con el mismo botón, como en YouTube: en Chrome y Edge un toque de Esc va al juego y para salir con el teclado hay que mantenerlo apretado; en Firefox y Safari el navegador sigue saliendo con Esc. Donde no hay pantalla completa, un modo que ocupa toda la ventana y no se cierra con Esc), **reiniciar**, un aviso de que el juego puede tener sonido y el conteo de partidas, que no guarda IP ni datos del navegador, solo si se jugó desde computadora, celular o tableta.
- **Reportar** un juego (desde el reproductor), un avance, un comentario o un perfil (con cuenta; quien no la tiene es llevado a iniciar sesión y vuelve): motivo y detalles. «No funciona» es solo para juegos. Lo mismo no se puede reportar dos veces mientras el primer reporte siga abierto, solo se reporta lo que está **publicado**, y el equipo conserva una copia de cómo era al reportarlo. No hay botón de reporte en lo propio.
- **Versiones de un juego**: desde la pantalla de estado, el creador sube un `.zip` nuevo con un nombre (v0.2…) y lo que cambió; la nueva versión pasa por la misma revisión y **la gente sigue jugando la actual hasta que el creador elige otra** («Usar esta versión», y también se puede volver a una anterior). Se puede renombrar cualquier versión y editar su registro de cambios. La página pública del juego muestra una sección **Versiones** con las listas, la actual marcada y sus cambios. Hasta 5 subidas por día entre todos tus juegos.
- **Servidor de juegos**: solo responde a `GET` y `HEAD`; entrega siempre la versión activa, con tipo de contenido y codificación correctos y soporte de rangos (audio y video). Cada respuesta lleva una política que deja al juego hablar solo con su propio origen (sin pedidos externos, sin formularios, sin plugins, sin marcos anidados) y solo permite que lo muestre Tradfal. Las páginas HTML solo se entregan dentro de un marco: abrir la dirección del juego directamente lleva a su página en Tradfal, para que ningún juego pueda hacerse pasar por una página propia. Un juego oculto o dado de baja deja de servirse a los pocos segundos.
- **La imagen de cada juego**: el **GIF** que suba el creador; si no hay, su **portada**; si tampoco, un arte generado con el color e ícono de su género. Los GIF se pueden **pausar** con un botón (vale para todo el sitio y se recuerda en el navegador) y quien pidió a su sistema reducir el movimiento ve la portada en su lugar.
- **Subir un juego** (`/games/new`, con cuenta): título, descripción corta, género, hasta 8 etiquetas, cómo se juega, hasta 3 preguntas para quienes jueguen, **una portada** (PNG, JPG o WebP de hasta 5 MB) y **un GIF** opcional (hasta 5 MB y 1920 × 1920 píxeles): una sola imagen por juego, para cuidar el espacio. El servidor mira los bytes reales y rechaza imágenes falsas, portadas animadas, GIF con datos pegados o fuera de medida. El `.zip` (hasta 200 MB) viaja **directo del navegador a un espacio de cuarentena** con una dirección firmada que vence en una hora, con barra de progreso y la posibilidad de reintentar si se corta. El progreso es una sola tarjeta junto al botón (preparar, subir, revisar) y **espera la revisión ahí mismo**: si el `.zip` no pasa, el motivo aparece al lado del botón y se puede mandar otro `.zip` para el mismo borrador; si pasa, lleva a la **página del juego** con un aviso y el botón **Publicar juego**. **No puede haber dos juegos con el mismo nombre** (sin distinguir mayúsculas; los acentos cuentan): se avisa en el campo Título antes de subir nada, y lo mismo al editar. Hasta 5 subidas por día por persona.
- **Revisión automática del `.zip`**: un proceso aparte (el *worker*) toma cada subida, comprueba su tamaño real, la descomprime en una carpeta temporal y la valida: rechaza rutas peligrosas, ejecutables (también los disfrazados con otra extensión), archivos comprimidos adentro, tipos no permitidos, bombas de descompresión y zips sin `index.html`, y marca (sin bloquear) minería, campos de contraseña e intentos de navegar la ventana superior. Detecta el motor (Godot, Unity, GameMaker, Phaser, PICO-8, Scratch, Twine, Construct) y si necesita aislamiento. **Solo si todo pasa** copia los archivos al espacio de juegos, con su tipo de contenido y su codificación (`.wasm.br`, `.gz`), y borra el zip de la cuarentena. Si algo falla por un problema nuestro, lo reintenta hasta 3 veces.
- **Guía «Cómo subir un juego»** (`/help/upload`, enlazada desde el pie y desde el formulario): paso a paso para exportar y armar el `.zip` (con ejemplos de carpetas bien y mal armadas), los límites reales (salen de las mismas constantes que aplica el sitio), los tipos de archivo aceptados, qué puede y qué no puede hacer un juego, cómo arreglar los rechazos más comunes y preguntas frecuentes.
- **Estado del juego** (`/games/<id>/manage`, solo para su dueño): el juego nace como borrador, que solo ve su creador, y cada versión muestra si está subiendo, en revisión, lista o con un error explicado para principiantes («Falta el archivo index.html», «No aceptamos programas ejecutables»…). La página se actualiza sola. Cuando una versión está lista, el creador puede **publicar el juego** o **bajarlo** (vuelve a borrador). Los juegos sin publicar aparecen en el propio perfil.
- **Panel del creador en la página del juego** (solo lo ve su dueño, arriba del reproductor): estado (borrador o publicado), **Publicar juego** o **Bajar juego** (pide confirmación: deja de verse, pero se conservan comentarios, me gusta y partidas), **Editar** y **Versiones**. Un borrador tiene página, que solo ve su creador (no se indexa, sin me gusta ni comentarios); mientras su `.zip` se revisa, la página se actualiza sola.

**Próximamente**
- **Godot con hilos** (necesita aislamiento entre orígenes) y **jugar un borrador antes de publicarlo** (el dominio de juegos solo sirve juegos publicados): el reproductor avisa que todavía no se puede.
- **Ficha completa**: enlace externo opcional y más cupos por persona.

### Comunidad

**Hoy**
- **Avances de cuatro tipos**: avance, nuevo juego, pide feedback e hito (con una etiqueta destacada, como «1000 jugadas»). Se ven en la portada, en la página del juego y en el perfil de cada creador.
- **Comentarios** en juegos y avances, con respuestas de un nivel y la marca «Le sirvió al creador».
- **Lo que dice la comunidad**: en la portada se muestran los últimos comentarios que se dejaron en los juegos (no las respuestas), con nombre, foto y el juego del que hablan.

**Próximamente**
- **Publicar avances** (hasta 2000 caracteres y hasta 4 imágenes, GIF o videos cortos), **comentar y responder**, contestar las preguntas del creador y marcar qué comentarios te sirvieron.
- **Me gusta** en juegos y avances, **guardar** y **compartir**.
- **Feed** con las novedades de la gente que seguís y filtros por tipo de avance.
- **Notificaciones** (hecho: ver «Notificaciones»); falta el aviso por email, que no se hace (solo dentro del sitio).

### Descubrir juegos

**Hoy**
- **Buscador de juegos** al inicio de la portada, justo debajo del título y antes de todo lo demás. Mientras escribís sugiere hasta 5 juegos (con su portada y su creador); buscás por título, descripción, etiquetas, género o creador, sin importar tildes ni mayúsculas, y escribir solo el comienzo de una palabra alcanza («orb» encuentra «Órbita»). Se maneja con el teclado (flechas, Enter, Escape) y con lector de pantalla. Al enviar lleva a **Explorar** (`/explore?q=…`), que muestra los resultados con las mismas tarjetas, o todos los juegos si el campo está vacío.
- **Portada** pensada para quien llega sin cuenta y puede jugar gratis. De arriba abajo:
  - un **banner grande** del juego más jugado, con botón «Jugar gratis»;
  - **Recién publicados** (8 juegos);
  - **Los más jugados** (8 juegos, numerados);
  - un segundo **banner con el primer juego de la semana** y una frase del equipo;
  - **Lo que dice la comunidad**, con una invitación a crear cuenta para dejar tu mensaje, dar me gusta, seguir a creadores y publicar tus avances;
  - **Primeros juegos**, de gente que acaba de publicar el suyo;
  - **Por género**, con los tres géneros más poblados;
  - **Novedades de los creadores** (6 avances recientes).
- **Tarjetas de juego** con portada, título, descripción, género, creador, partidas y me gusta. Toda la tarjeta lleva a la página del juego. En celular, cada fila se desliza con el dedo.

**Próximamente**

### Moderación y confianza

**Próximamente** (el modelo de datos ya está preparado)
- **Reportes** de juegos, avances, comentarios y perfiles, con copia del contenido como evidencia.
- **Reclamos de derechos de autor** (hecho: ver «Reclamos de derechos de autor»).
- **Panel de administración** donde cada acción de moderación queda registrada en un historial que nadie puede editar ni borrar.
- **Suspensiones** (hecho: ver «Administración» y «Suspensiones»): temporales o hasta que se levanten; una cuenta suspendida no puede escribir. Una apelación se responde desde el panel (ver «Apelaciones»).
- **Eliminar la cuenta** (hecho: ver «Eliminar la cuenta»), **límites de uso** (hecho: ver «Límites de uso»), **captcha** (hecho: ver «Captcha») y **documentos legales** (hecho como borrador: ver «Documentos legales»). Falta la revisión legal y cargar los datos del titular.

### Diseño y accesibilidad

**Hoy**
- **Estética oscura con neón moderado e inspiración retro/pixel**: tipografías Oxanium, Space Grotesk y Pixelify Sans, botones en forma de píldora, barra de navegación flotante con borde neón y un fondo con aurora y píxeles flotantes que se apagan en celular y si pedís menos movimiento.
- **Menú superior mínimo**: el nombre de la app, «Creadores», «Comunidad» y «Subir juego», y tu cuenta (Mi perfil, Guardados, Cerrar sesión; Administración si sos admin). En celular se abre con una hamburguesa.
- **Marca**: el ícono de Tradfal (un **gamepad en pixel art** sobre el degradé violeta-cian) está en el logo, en la pestaña del navegador (`icon.svg`) y como ícono de pantalla de inicio (`apple-icon.png`). El título de cada pestaña es **«Tradfal - <página>»** (por ejemplo «Tradfal - Comunidad»).
- **Botones y etiquetas con más contraste**: el botón principal es un degradé de violeta a azul profundos con texto blanco (≥ 5,5:1), y las etiquetas (**1ER JUEGO**, géneros, estados) van rellenas o con borde claro (≥ 7:1).
- **Botón «Atrás»** debajo de la barra de arriba en todas las secciones (menos la portada): vuelve a la pantalla anterior y, si la sección se abrió directamente en una pestaña nueva, lleva a la portada.
- **Cursor propio**: flecha pixelada, y la manita en todo lo que se puede apretar.
- **Responsive**: se adapta a cualquier ancho, desde pantallas de 360 px, sin scroll horizontal y con botón para volver arriba. No hay opciones por dispositivo.
- **Accesible**: contraste de texto de al menos 4,5:1, objetivos táctiles de al menos 44 px, uso completo con teclado, enlace «Saltar al contenido», etiquetas y errores conectados para lectores de pantalla, y una auditoría automática WCAG 2.2 AA sobre todas las pantallas. Además se prueba lo que la auditoría no ve (reflujo a 320 px, espaciado de texto, foco nunca tapado por la barra, «reducir movimiento»).
- **HTML válido**: cada pantalla pasa por el validador de la W3C en las pruebas.
- **Los colores tienen un significado fijo**: el lima es solo para acciones de jugar y el coral solo para me gusta y errores.

### Seguridad y privacidad

**Hoy**
- **Los permisos viven en la base de datos**, no solo en la pantalla: nadie puede editar ni borrar contenido ajeno, y los administradores solo actúan mediante funciones que dejan registro.
- **Datos mínimos**: no se pide fecha de nacimiento ni teléfono, y las contraseñas las gestiona un servicio de autenticación que nunca las guarda en texto plano.
- **Todo lo que escribís se limpia y se valida en el servidor**: sin HTML, sin caracteres invisibles que sirvan para falsificar nombres, con límites de longitud.
- **Las imágenes se revisan byte a byte** antes de guardarse y solo se aceptan en tres formatos.
- **Cabeceras de seguridad** en todo el sitio, que además no puede incrustarse en otras páginas: una **Content-Security-Policy** que solo deja cargar scripts del propio sitio y del captcha y conectarse con Supabase y el almacenamiento, **HSTS** y cookie de sesión `Secure` cuando el sitio es https.
- **Lo sensible pide un ingreso reciente**, controlado por la base: eliminar la cuenta (con la contraseña, o volviendo a entrar con Google o Discord) y cambiar la contraseña (solo desde el link del mail).
- **Lo que la moderación oculta deja de verse de verdad**: sus imágenes, GIF y videos pasan a un almacenamiento privado y vuelven si se restaura.
- **Captcha** en el registro, el login, la recuperación de contraseña, el borrado de cuenta y los reclamos. Los reclamos, además, solo los acepta la base si los firma el servidor.
- **Revisión de seguridad** según OWASP: ver [docs/SEGURIDAD.md](docs/SEGURIDAD.md).
- **Los archivos que sube la gente se sirven con `nosniff`** (en producción, con una regla de Cloudflare sobre el dominio de medios), para que un archivo con forma de imagen nunca se interprete como otra cosa. `tools/check-media-headers.sh` comprueba un archivo real.

**Próximamente**
- Los juegos subidos corren en **otro dominio**, dentro de un iframe aislado, sin acceso a cookies ni a datos del sitio principal, y se verifican con un juego malicioso de prueba.

## Tecnologías

- **Interfaz:** Next.js 16 (App Router, Cache Components y Server Actions), React 19, TypeScript estricto, Tailwind CSS 4, shadcn/ui sobre Radix, lucide-react y Sonner.
- **Validación:** Zod 4 en el servidor, con textos propios de internacionalización (español e inglés).
- **Datos y autenticación:** Supabase: PostgreSQL 17 con seguridad por filas (RLS), Auth con email, Google y Discord, y Realtime.
- **Almacenamiento de imágenes:** Cloudflare R2 en producción y el almacenamiento S3 de Supabase en local, con el SDK de AWS.
- **Procesamiento de juegos:** worker en Python que revisa cada `.zip` y gateway en Node que sirve cada juego en su propio subdominio; en producción corren con Docker en un servidor propio, detrás de un Cloudflare Tunnel (`deploy/games-server/`).
- **Infraestructura:** Docker y Docker Compose; pnpm y Node 24. Despliegue previsto en Vercel y Cloudflare.
- **Calidad:** Vitest, pgTAP, Playwright con axe-core y el validador de HTML de la W3C, y ESLint.
