Encargo: web y sistema de citas para una peluquería
Vas a construir conmigo, por partes, la web de una peluquería con reserva de citas y panel de administración. Las funciones son sencillas. El acabado tiene que ser el de una web por la que un cliente pagaría 5.000 €, y la seguridad no se negocia.

No soy programador experto: háblame en español y sin jerga innecesaria. Cuando tenga que hacer algo a mano, dame los pasos exactos (dónde entro, qué pulso, qué copio y dónde lo pego).

Datos del negocio
Lo que yo deje vacío, complétalo con un ejemplo creíble, márcalo como EJEMPLO en el código y apúntalo en docs/PENDIENTE.md para sustituirlo antes de publicar.

Nombre de la peluquería:
Ciudad y dirección:
Teléfono, WhatsApp y email:
Instagram u otras redes:
Horario de cada día, con el descanso de mediodía si lo hay:
Servicios, con precio y duración:
Estilo o personalidad del salón, en 3 palabras:
Webs que me gustan:
Carpeta con mis fotos y logo:
Zona horaria: Europe/Madrid
Cómo trabajamos
Una parte cada vez, en orden. Al terminar cada una, para y espera a que yo escriba «seguimos». No adelantes trabajo de la siguiente.
Cada parada tiene el mismo formato: qué has hecho, qué has comprobado y con qué resultado, cómo lo reviso yo (URL y pasos), qué tengo que hacer a mano, y qué queda pendiente o dudoso.
Una parte está terminada cuando has comprobado su lista «Terminado cuando», ejecutando lo que haga falta. Si algo falla o no has podido probarlo, dímelo tal cual.
Si te falta un dato mío, usa un ejemplo marcado y sigue. Pregúntame solo si la respuesta cambia de verdad el resultado o si el paso no se puede deshacer.
Consulta la documentación oficial actual de Next.js, Supabase, Tailwind y Vercel antes de usar sus API. Cambian a menudo y tu memoria puede estar anticuada.
Haz un commit al cerrar cada parte, con un mensaje claro en español. No hagas push ni despliegues sin que yo te lo pida.
No me pidas nunca que pegue contraseñas o claves secretas en el chat. Dime en qué archivo o panel las pongo yo.
Stack
Next.js (App Router, última versión estable con parches de seguridad) y TypeScript en modo estricto. Web y servidor van en un solo proyecto.
Tailwind CSS con los tokens de diseño definidos como variables, y Motion para las animaciones que CSS no resuelva bien.
Supabase: PostgreSQL y Auth, con @supabase/supabase-js y @supabase/ssr.
Zod para validar, Vitest para lógica y permisos, Playwright para los recorridos en navegador.
Vercel para el despliegue.
No añadas otras dependencias sin explicarme en una frase para qué hacen falta.

Alcance
Entra: web pública, registro e inicio de sesión, recuperar contraseña, catálogo de servicios, reservar, ver y cancelar mis citas, y un panel para gestionar citas, servicios, horario y días de cierre.

No entra: pagos, varias empleadas con agendas separadas, SMS o WhatsApp automáticos, emails de aviso de citas, blog, tienda ni varios idiomas. Hay una sola agenda: dos citas activas no pueden solaparse. Si alguna de estas cosas te parece valiosa, propónmela al final, no la construyas.

PARTE 0. Contexto y CLAUDE.md
Qué hacer

Guarda este encargo completo, palabra por palabra, en docs/ENCARGO.md. Así una sesión nueva puede continuar sin que yo lo repita.
Crea docs/PROGRESO.md con las partes, su estado y las decisiones tomadas. Actualízalo en cada parada.
Crea un CLAUDE.md corto (menos de 100 líneas) con: qué es el proyecto, comandos, estructura de carpetas, convenciones, las reglas de seguridad de la Parte 2 y la Parte 3 resumidas, la regla de parar en cada parte, y la instrucción de leer docs/PROGRESO.md y docs/ENCARGO.md al empezar una sesión.
Mira qué skills y plugins tienes disponibles. Dime cuáles usarás para diseño UI/UX, pruebas en navegador y revisión de seguridad. Si falta frontend-design o playwright, dame los comandos para instalarlos.
Comprueba que están instalados Node (la versión que pida Next.js) y Git.
Preséntame el plan en menos de una página, con cualquier riesgo o desacuerdo que veas en este encargo.
Terminado cuando

Existen CLAUDE.md, docs/ENCARGO.md, docs/PROGRESO.md y docs/PENDIENTE.md.
Sé qué skills vas a usar y si tengo que instalar algo.
PARA AQUÍ y espera mi «seguimos».

PARTE 1. Base del proyecto
Qué hacer

Crea el proyecto Next.js y configura TypeScript estricto, linter, formateador, Vitest y Playwright.
Organiza el código por funcionalidad (citas, servicios, cuentas, panel) y separa interfaz, lógica de negocio y acceso a datos.
Pon los datos del negocio (nombre, dirección, contacto, redes) en un único archivo de configuración.
Prepara las variables de entorno: .env.example sin valores reales, .env.local ignorado por Git desde el primer commit, y una validación al arrancar que diga claramente qué falta.
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (la clave nueva sb_publishable_..., no la antigua anon)
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_TURNSTILE_SITE_KEY
Crea los comandos dev, build, lint, typecheck, test y test:e2e.
Código: nombres del dominio en español (citas, servicios), funciones cortas y sin código muerto. Los comentarios, en español, explican el porqué de lo que no es evidente: reglas de negocio, seguridad y decisiones raras. No comentes línea por línea lo que el código ya dice.

Terminado cuando

lint, typecheck, test y build pasan.
git status confirma que .env.local no se sube.
La app arranca en local y, si falta una variable, el error dice cuál.
Yo tengo que: crear el proyecto de Supabase de desarrollo y rellenar .env.local. Guíame paso a paso. Deja Turnstile para la Parte 6, con su variable opcional hasta entonces.

PARA AQUÍ y espera mi «seguimos».

PARTE 2. Base de datos y permisos
Principio: la clave publicable de Supabase es visible para cualquiera, así que un atacante puede hablar con la base de datos sin pasar por nuestra web. Por eso las reglas importantes viven en PostgreSQL. La web las repite solo para dar buenos mensajes.

Tablas (en migraciones SQL versionadas en supabase/migrations)

perfiles: un registro por usuario, con nombre y teléfono. Se crea con un trigger al registrarse, que valida y limita la longitud de los datos recibidos.
private.administradoras: ids de usuarios con acceso al panel, en un esquema que la API no expone. Nunca guardes el rol en perfiles ni en user_metadata, porque el usuario puede modificarlos.
servicios: nombre, descripción, categoría, precio en céntimos (entero), duración en minutos, orden y activo. Un servicio se desactiva, no se borra.
horarios: franjas de apertura por día de la semana, con varias franjas al día para el descanso de mediodía.
cierres: vacaciones, festivos o franjas bloqueadas.
citas: cliente, servicio, inicio y fin (timestamptz), estado (pendiente, confirmada, cancelada, completada, no_presentada) y copia del nombre, precio y duración del servicio al reservar. Así, cambiar un precio no altera citas pasadas.
Reglas que garantiza la base de datos

Restricciones CHECK, claves foráneas e índices donde correspondan.
Una restricción de exclusión sobre el rango de tiempo impide que dos citas pendiente o confirmada se solapen, aunque dos personas reserven en el mismo instante.
Los cálculos de día y hora usan la zona horaria del negocio y aguantan el cambio de hora.
Funciones (únicas vías para crear o modificar citas)

huecos_disponibles(servicio, fecha): devuelve solo horas de inicio libres, sin ningún dato de otras citas. Pueden llamarla visitantes sin sesión.
reservar_cita(servicio, inicio): toma el cliente de auth.uid(), y calcula precio, duración y fin en el servidor. Comprueba servicio activo, horario, cierres, que el inicio esté en la rejilla de 15 minutos, antelación mínima de 2 horas, máximo 60 días vista y máximo 3 citas activas futuras por cliente. Ese límite debe resistir peticiones simultáneas.
cancelar_mi_cita(cita): solo la propia, activa y con al menos 24 horas de antelación. Si falta menos, la web invita a llamar por teléfono.
cambiar_estado_cita(cita, estado): solo administradora y solo con transiciones válidas.
Guarda estos límites (2 h, 60 días, 3 citas, 24 h) en un único sitio fácil de cambiar.

Permisos

RLS activado en todas las tablas, con una política por operación y por rol.
Permisos GRANT explícitos y mínimos. En los proyectos nuevos de Supabase, las tablas nuevas no se exponen a la API sin ellos.
Visitante: lee servicios activos, horario y cierres (sin el motivo interno). Cliente: además lee su perfil y sus citas, y edita solo su nombre y teléfono. No tiene INSERT, UPDATE ni DELETE directo sobre citas. Administradora: ve citas y perfiles, y gestiona servicios, horarios y cierres.
Las funciones SECURITY DEFINER llevan search_path vacío, nombres con esquema, comprobación de permisos dentro y REVOKE EXECUTE a PUBLIC antes de conceder a los roles necesarios.
La app no usa la clave secreta (sb_secret_... o service_role). Si crees que la necesitas, para y explícame por qué.
Pruebas automáticas de permisos, con la clave publicable y usuarios reales de prueba (cliente A, cliente B y administradora). Como mínimo:

A no puede leer ni cancelar las citas de B, ni leer su perfil.
Un visitante no lee citas ni perfiles.
A no puede insertar o modificar una cita directamente, cambiar precio o estado, ni hacerse administradora.
Dos reservas simultáneas del mismo hueco: una entra y la otra falla.
No se puede reservar en pasado, fuera de horario, en un cierre ni superar el límite de citas.
Crea también datos iniciales (seed) con mis servicios y horario.

Terminado cuando

Las migraciones se aplican desde cero sin errores.
Todas las pruebas de permisos pasan y me enseñas el resultado.
Los avisos de seguridad del panel de Supabase (Security Advisor) están resueltos o justificados.
Tengo una tabla sencilla de quién puede hacer qué.
Yo tengo que: autorizar la CLI de Supabase, crear los tres usuarios de prueba en el panel y ejecutar el SQL que convierte a uno en administradora. Dame el SQL listo para pegar y dime en qué archivo ignorado por Git pongo sus credenciales. Las pruebas van solo contra el proyecto de desarrollo.

PARA AQUÍ y espera mi «seguimos».

PARTE 3. Backend y API
Qué hacer

Crea los clientes de Supabase para navegador y servidor con @supabase/ssr, y proxy.ts para refrescar la sesión según la documentación actual.
Crea una capa de acceso a datos exclusiva del servidor. Cada función comprueba la sesión con getClaims() o getUser(), nunca con getSession(), y devuelve solo los campos que la pantalla necesita.
Comprueba los permisos dentro de cada página privada, Server Action y Route Handler. proxy.ts puede redirigir por comodidad, pero no es una barrera de seguridad.
Implementa como Server Actions las operaciones de citas, perfil, servicios, horario y cierres. Usa Route Handlers solo si algo necesita una URL propia.
Valida todas las entradas con Zod en el servidor, reutilizando los esquemas en los formularios.
Usa un formato único de resultado. El usuario ve mensajes claros en español («Ese hueco se acaba de ocupar, elige otro») y los detalles técnicos se quedan en los registros, sin datos personales.
No guardes en caché compartida ninguna respuesta con datos de un usuario. La web pública sí puede cachearse y debe actualizarse cuando la administradora cambia un servicio.
Terminado cuando

Hay pruebas de cada operación con datos válidos, inválidos, sin sesión y con un usuario sin permiso.
Una acción de administración llamada por un cliente se rechaza en el servidor y también en la base de datos.
lint, typecheck, test y build pasan.
PARA AQUÍ y espera mi «seguimos».

PARTE 4. Dirección de diseño
Usa aquí, y en todas las partes con interfaz, las skills de diseño UI/UX que tengas (frontend-design y similares). Cárgalas antes de escribir la interfaz.

Qué hacer

Propón tres direcciones visuales realmente distintas para este salón, no tres colores de la misma idea. Para cada una: concepto en una frase, paleta, tipografías, tratamiento de imagen y un gesto visual propio que la haga memorable.
Construye el hero de cada una como página real y navegable en /laboratorio/1, /2 y /3, en móvil y ordenador, con su entrada animada y el botón de reservar.
Recomiéndame una y dime por qué.
Criterios de calidad

El hero comunica en 3 segundos qué es, qué tono tiene y cómo reservar. El botón de reservar es el elemento más claro de la pantalla.
Las decisiones nacen de este salón: su nombre, su barrio, su personalidad, el gesto y la textura del pelo. Si la web pudiera ser de una clínica o una startup cambiando el texto, no está lista.
Evita lo que delata una plantilla o una IA: degradados morados, fondo crema con serif y terracota, negro con dorado por defecto, tarjetas idénticas de tres en tres, etiquetas en mayúsculas sobre cada título, emojis como iconos, cristal borroso por todas partes y frases huecas tipo «Eleva tu estilo».
Tipografía con carácter y una escala clara, espaciado generoso y composición con ritmo, no una pila de secciones centradas iguales.
Movimiento con intención: una entrada cuidada en el hero, apariciones suaves al hacer scroll y respuesta a ratón, foco y pulsación. Animaciones cortas, solo con transform y opacity siempre que se pueda, sin secuestrar el scroll y respetando prefers-reduced-motion. El contenido debe verse aunque la animación no se ejecute.
Usa mis fotos si las hay. Si no, fotos con licencia de uso comercial, descargadas al proyecto, coherentes entre sí y con su origen anotado en docs/PENDIENTE.md. No enlaces imágenes de otros servidores.
Terminado cuando

Los tres heroes funcionan en local, y has hecho capturas a 375, 768 y 1440 px, las has mirado con ojo crítico y has corregido lo que fallaba.
Tengo tu recomendación.
PARA AQUÍ: elijo yo una dirección antes de que sigas.

PARTE 5. Sistema visual y web pública
Qué hacer

Convierte la dirección elegida en tokens (color, tipografía, espaciado, radios, sombras, duraciones) y componentes base con todos sus estados: normal, ratón encima, foco, pulsado, desactivado, cargando y error. Borra /laboratorio.
Construye la web pública:
Cabecera con navegación, acceso a la cuenta y botón de reservar siempre a mano. En móvil, menú cómodo.
Hero definitivo.
Servicios desde la base de datos, con precio y duración. Cada uno lleva a la reserva con el servicio ya elegido.
Galería con composición cuidada y visor ampliado que funciona con teclado y gestos.
Opiniones. Mientras no te dé reseñas reales, usa textos claramente marcados como ejemplo. No inventes opiniones que parezcan auténticas.
Ubicación y horario, con el horario leído de la base de datos, estado «abierto ahora» correcto, teléfono pulsable y botón «Cómo llegar». No cargues mapas de terceros hasta que el usuario lo pida.
Llamada final a reservar y pie completo.
Aviso legal, privacidad y cookies como borradores, avisándome de que debe revisarlos un profesional.
Páginas de error y 404 con el mismo estilo.
Cuida el SEO local: títulos, descripciones, imagen para compartir, sitemap, robots y datos estructurados HairSalon solo con información verdadera.
Terminado cuando

Se ve impecable a 375, 768, 1024 y 1440 px, sin scroll horizontal. Lo has revisado con capturas y has hecho al menos una ronda de mejoras.
Accesibilidad WCAG 2.2 AA: contraste, teclado, foco visible, textos alternativos y zonas táctiles cómodas.
Lighthouse en móvil sobre el build de producción: 90 o más en rendimiento y 95 o más en accesibilidad, buenas prácticas y SEO. Si no se alcanza, dime la cifra y la causa.
PARA AQUÍ y espera mi «seguimos».

PARTE 6. Cuentas y reserva de citas
Cuentas

Registro con nombre, teléfono, email y contraseña, confirmación de email, inicio y cierre de sesión y recuperación de contraseña.
Haz las llamadas de registro, inicio de sesión y recuperación desde el navegador a Supabase Auth, para que sus límites de intentos se apliquen a la IP de cada persona y no a la del servidor.
Protege esos formularios con CAPTCHA (Cloudflare Turnstile), activado también en Supabase Auth para que no se pueda saltar.
Los mensajes no revelan si un email está registrado. Las redirecciones tras iniciar sesión solo aceptan rutas internas.
Reserva: el recorrido más importante de la web

Tres pasos: servicio, día y hora, confirmar. Desde «Reservar» en un servicio concreto, un cliente con sesión termina en menos de 30 segundos.
Se pueden ver los huecos sin iniciar sesión. La cuenta se pide al confirmar y, al volver, la elección sigue ahí.
Días sin huecos claramente desactivados, horas agrupadas en mañana y tarde, y un atajo «Primer hueco libre».
El resumen muestra siempre servicio, duración, precio, día y hora.
Si alguien ocupa el hueco mientras tanto, se explica y se ofrecen otros sin perder lo elegido.
Pantalla final con detalles cuidados, estado «pendiente de confirmar» y opción de añadir al calendario.
Impide envíos dobles y muestra estados de carga, vacío y error bien diseñados.
Mis citas

Próximas y pasadas, con estado visible y cancelación con confirmación. Si ya no se puede cancelar en línea, explica por qué y muestra el teléfono.
Edición de nombre y teléfono.
Terminado cuando

Playwright prueba, en móvil y ordenador: reservar, reservar iniciando sesión a mitad, hueco ocupado y cancelar.
El recorrido completo se puede hacer solo con teclado.
Has probado registro, confirmación y recuperación de principio a fin, o me dices qué falta para poder probarlo.
Yo tengo que: crear las claves de Turnstile, activarlo en Supabase y configurar las URL de redirección. El correo de serie de Supabase solo sirve para pruebas: envía muy pocos mensajes y solo a miembros del equipo. Para clientes reales hace falta un servicio SMTP propio con dominio. Dame los pasos. Para las pruebas automáticas usa las claves de prueba oficiales de Turnstile, nunca en producción.

PARA AQUÍ y espera mi «seguimos».

PARTE 7. Panel de administración
La usuaria trabaja de pie, con prisa y a menudo desde el móvil. El panel comparte la identidad de la web, pero prima la claridad.

Qué hacer

Hoy: agenda del día, próxima cita y solicitudes pendientes, visibles nada más entrar.
Citas: vista de día y semana, y lista con filtros por fecha y estado y búsqueda por cliente. Cada cita muestra cliente, teléfono pulsable, servicio, hora y estado.
Confirmar o cancelar en un toque. Las acciones destructivas piden confirmación. También puede marcar «completada» o «no presentada».
Servicios: crear, editar, ordenar, activar y desactivar. Los cambios aparecen en la web pública.
Horario y cierres: editar franjas y bloquear días u horas. Si un cierre afecta a citas existentes, avisa y enséñalas. No las canceles automáticamente.
Terminado cuando

Playwright prueba confirmar y cancelar una cita, crear y desactivar un servicio, y bloquear un día y comprobar que deja de ofrecerse.
Un cliente o visitante que entra en /admin no ve nada del panel ni recibe sus datos en la respuesta.
Es cómodo a 375 px, y las listas vacías, las cargas y los errores están diseñados.
PARA AQUÍ y espera mi «seguimos».

PARTE 8. Revisión de seguridad completa
Cambia de papel: ahora eres quien intenta romper la aplicación. Usa las skills de seguridad que tengas (por ejemplo /security-review), pero no te limites a ellas. Ataca solo nuestra app en local y nuestro proyecto de desarrollo.

Qué revisar

Acceso: repite las pruebas de permisos llamando directamente a la API de Supabase y a las Server Actions, cambiando ids y roles.
Base de datos: RLS en todas las tablas, GRANT mínimos, funciones SECURITY DEFINER y Security Advisor.
Entradas: inyección SQL, XSS, valores extremos, campos de más y redirecciones abiertas.
Sesión y peticiones: CSRF, cookies, cierre de sesión y caché de datos privados.
Abuso: fuerza bruta, registros masivos y acaparar huecos.
Secretos: código, historial de Git y archivos que recibe el navegador.
Cabeceras: CSP lo más estricta posible y compatible con Supabase y Turnstile, HSTS, protección contra marcos, nosniff, Referrer-Policy y Permissions-Policy. Explica cualquier excepción de la CSP.
Dependencias: auditoría y versiones con parches de seguridad.
Privacidad: datos mínimos, registros sin datos personales y cómo atender una petición de borrado de cuenta.
Corrige todo lo crítico, alto y medio, y añade una prueba por cada fallo corregido cuando sea posible.

Terminado cuando

docs/SEGURIDAD.md recoge cada punto con cómo se comprobó, resultado, gravedad y corrección. Lo no comprobado aparece como no comprobado.
No queda ningún fallo crítico, alto o medio abierto.
Todas las pruebas y el build pasan después de las correcciones.
PARA AQUÍ y espera mi «seguimos».

PARTE 9. Despliegue en Vercel
Qué hacer

Escribe docs/DESPLIEGUE.md, con pasos exactos para mí:
Crear un proyecto de Supabase de producción, separado del de desarrollo y en una región de la UE.
Aplicar las migraciones y los datos reales, sin usuarios ni citas de prueba.
Subir el código a un repositorio privado de GitHub e importarlo en Vercel.
Configurar las variables: Production apunta a Supabase de producción; Preview y Development, al de desarrollo.
Configurar dominio, URL de Supabase Auth, SMTP, confirmación de email y Turnstile de producción.
Registrar la cuenta de la peluquera y darle acceso al panel.
Fija la región de las funciones de Vercel cerca de la base de datos.
Repasa docs/PENDIENTE.md conmigo. No publiques con reseñas, datos o textos de ejemplo.
Tras desplegar, comprueba en la URL real: portada, registro con un email externo, reserva, confirmación desde el panel, cancelación y cabeceras de seguridad. Limpia después los datos de prueba, enseñándome antes qué vas a borrar.
Deja un README.md breve y una guía de una página para la peluquera, sin tecnicismos.
Explícame cómo volver a la versión anterior si algo sale mal, qué copias de seguridad incluye mi plan y qué mantenimiento necesita la web.
Terminado cuando

La web funciona en su URL definitiva y las comprobaciones del punto 4 han pasado.
No queda contenido de ejemplo ni secretos en el repositorio.
Tengo la documentación y una lista corta de mejoras futuras, ordenadas por valor.
