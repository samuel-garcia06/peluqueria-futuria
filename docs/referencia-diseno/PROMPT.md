# Encargo: rediseño visual de la web de Remolino

La web funciona, pero visualmente se queda en «correcta y sobria». Quiero que parezca el trabajo de un buen estudio de diseño para un cliente que ha pagado 5.000 €: con identidad propia, memorable y cuidada hasta el último estado de cada botón. Quiero un cambio que se note a primera vista, no un retoque de colores y márgenes.

Este encargo es un paréntesis en las partes de `docs/ENCARGO.md`. Apúntalo en `docs/PROGRESO.md` como «Rediseño». Solo hay **dos paradas**: al final de la Fase 1, para que yo apruebe el rumbo, y al final de todo.

## La referencia: ya he aprobado este diseño

En `docs/referencia-diseno/` está la maqueta que me gusta. **El resultado tiene que reconocerse como esa misma web**, llevada a producción y extendida a todas las páginas. No propongas otra dirección visual.

- `video.mp4`: el recorrido completo, 18 segundos.
- `maqueta.html`: la maqueta animada. Se abre con doble clic. Con `maqueta.html?t=9.5` se queda fija en ese segundo, útil para comparar.
- `1-hero-corte.jpg` a `9-confirmacion.jpg`: los momentos clave. Míralos todos antes de empezar.

De la maqueta se copia el **diseño**: composición, proporciones, tipografía, colores, ángulo del corte y ritmo de las animaciones. **No se copia el código:** es un montaje para grabar un vídeo, con posiciones fijas a 1920 × 1080, un cursor falso y la etiqueta «Maqueta orientativa». Constrúyelo bien, con componentes, tokens y datos reales.

La maqueta tiene huecos que resuelves tú con el mismo lenguaje:

- No hay versión móvil ni tamaños intermedios. Es lo más importante que falta.
- No aparecen opiniones, horario, dirección, pie, cuenta ni panel.
- Las categorías inactivas y los textos pequeños tienen poco contraste. Súbelo hasta cumplir WCAG AA.
- El menú cruza el borde del corte. Que se lea entero en cualquier ancho.
- Solo están animadas «Corte» y «Color». Las cuatro categorías deben funcionar igual.

## Antes de tocar nada

1. Lee `CLAUDE.md`, `AGENTS.md`, `docs/PROGRESO.md` y `docs/PENDIENTE.md`.
2. Mira `git status`. La Parte 8 (seguridad) ya está terminada y el rediseño va antes de la Parte 9. Si queda algo de ella sin guardar, no lo descartes ni lo mezcles con el rediseño: comprueba que pasan lint, typecheck y `npm test`, y guárdalos en su propio commit. Si algo falla, dímelo antes de seguir.
3. Crea la rama `rediseno` y trabaja ahí, con un commit por fase. Sin `push` ni despliegue.
4. Incluye `docs/referencia-diseno/` en el repositorio y exclúyela de ESLint y Prettier.
5. Haz capturas del estado actual a 375, 768, 1440 y 1920 px, para comparar el antes y el después.

## Skills de diseño

Cárgalas de verdad antes de diseñar y dime en una línea qué has sacado de cada una. Comprueba cuáles están disponibles y, si alguna no lo está, dímelo y sigue.

| Momento | Skill |
| --- | --- |
| Construcción fiel a la maqueta | `frontend-design` |
| Consulta de UX, móvil y animación | `ui-ux-pro-max`. Si no aparece en tu lista, lee `~/.agents/skills/ui-ux-pro-max/SKILL.md` y usa el buscador de su carpeta `scripts/` |
| Microinteracciones y movimiento | `ecc:make-interfaces-feel-better`, `ecc:motion-foundations`, `ecc:motion-patterns` |
| Tokens y componentes | `ecc:design-system` |
| Crítica de tus propias capturas | `design:design-critique` |
| Accesibilidad | `design:accessibility-review` |
| Ver la web en el navegador | `playwright` o `chrome-devtools` |

Las skills aportan criterio, no plantillas. Si una recomienda algo genérico o contrario a este encargo, mandan la maqueta y este encargo. No instales librerías que sugieran (GSAP, shadcn u otras): ya tenemos Tailwind y Motion.

## Qué falla hoy

Compruébalo tú también en `localhost:3000`:

- **Hero.** Es la fórmula «texto a la izquierda, foto a la derecha». En pantallas anchas y bajas (vista de unos 1568 × 739) el titular se parte en 6 líneas, queda pegado a la cabecera y el contenido desborda: la foto acaba unos 20 px más abajo que la columna de texto e invade la sección siguiente.
- **Servicios.** Son 11 filas de texto seguidas, sin una sola imagen, con la columna izquierda casi vacía durante más de dos pantallas. Es lo que más se consulta y parece una tabla.
- **Ritmo.** Casi todas las secciones repiten el mismo esquema: título negro a la izquierda, párrafo gris debajo y fondo que alterna blanco y gris. Nada sorprende al bajar.
- **Marca.** No hay logotipo, solo el nombre en negrita. El nombre «Remolino» no se aprovecha en ningún sitio.
- **Tipografía.** Una sola familia para todo, casi siempre en negrita. Es legible, pero no tiene voz.
- **Fotografía.** Solo 6 fotos. Todo en gris hace que un negocio de color y pelo parezca frío.
- **Contacto, cierre y pie.** Correctos y genéricos. El email no tiene icono y la dirección y el teléfono sí.
- **Reserva.** El resumen repite «Sin elegir» cinco veces antes de empezar. El recorrido es útil, pero parece un formulario.
- **Mi cuenta y panel.** Tarjetas blancas estándar. En «Hoy», si no hay citas, media pantalla queda vacía en ordenador.

## Dirección creativa

Son las reglas que hay detrás de la maqueta. Úsalas para decidir lo que ella no muestra. **No vuelvas a poner** notas a rotulador, flechas, medidas ni ángulos dibujados: ya los descarté.

1. **El corte es el gesto de la marca.** Una línea limpia e inclinada, siempre con el mismo ángulo: por cada 100 px que baja, se desplaza 34 px a la izquierda. Separa la foto en el hero, da forma a la imagen de servicios y al resumen de la reserva, y barre la pantalla al pasar a reservar y al confirmar. Fuera de esos momentos, úsalo con cuentagotas.
2. **El color lo trae el pelo.** La web vive en blanco, grafito y negro, y el color entra por las fotos: al pasar el ratón por la galería, en la categoría «Color» y en la confirmación. El rojo `#d62718` sigue siendo solo para reservar y confirmar la cita.
3. **Logotipo.** El símbolo de mechones en espiral y el nombre, como en la maqueta. Redibújalo con cuidado en SVG y haz una versión simplificada para 16 px. Úsalo en cabecera, pie, icono de pestaña, imagen para compartir y panel.
4. **Tipografía.** Titulares en **Anybody** (peso cercano a 780, ancho al 88 %, letras juntas). Textos e interfaz en Schibsted Grotesk. Cárgalas con `next/font`, incluyendo el eje de ancho de Anybody.

La prueba final: si pongo tu portada al lado de la maqueta, tienen que parecer del mismo estudio, y la tuya mejor acabada.

**Evita lo que delata una plantilla o una IA:** degradados morados, fondo crema con serif, negro con dorado, cristal borroso, tarjetas iguales de tres en tres, etiquetas pequeñas en mayúsculas sobre cada título, secciones numeradas 01/02/03, cintas de texto en movimiento, emojis como iconos, sombras en todo y frases huecas tipo «Eleva tu estilo». Tampoco inventes cifras, premios, años de experiencia, nombres del equipo ni reseñas.

---

# FASE 1. Sistema visual, hero y servicios

**Sistema.** Actualiza los tokens de `src/app/globals.css`: color, escala tipográfica con contraste real entre tamaños, espaciado, curvas y duraciones. Prepara una rejilla que permita composiciones a sangre, asimétricas y superpuestas, y aprovecha mejor las pantallas de más de 1440 px. Mantén los nombres de los tokens que ya se usan, o cámbialos en todo el proyecto.

**Cabecera.** Con el logotipo. Integrada en el hero al principio y compacta al bajar. «Reservar cita» siempre visible.

**Hero.** Como en `1`, `2` y `3`:

- Entrada: la foto ocupa toda la pantalla, una línea la corta, la parte izquierda se desliza y deja paso al titular. Menos de 1,8 segundos en total. En visitas con «menos movimiento», aparece ya abierto.
- El titular «Cercanos en el trato, precisos en la tijera.» cruza el borde del corte y cambia de negro a blanco sobre la foto. Un lector de pantalla debe leerlo una sola vez.
- La foto y un botón de reservar se ven desde el primer instante. Ese botón es visible sin bajar en todos los tamaños.
- En móvil, una composición pensada para vertical que conserve el corte, no la de ordenador apilada.

**Servicios.** Como en `5` y `6`:

- Categorías grandes a la izquierda, imagen inclinada en el centro y lista con precio y duración a la derecha. Al cambiar de categoría, cambian la imagen y la lista. En «Color», la foto pasa de gris a color.
- Funciona con ratón, teclado y dedo. En móvil no depende de pasar el ratón por encima.
- Toda la fila lleva a la reserva con el servicio elegido.
- Tiene que aguantar que la peluquera añada, quite o renombre servicios desde el panel, también una categoría nueva sin foto asignada.
- Todos los servicios siguen en el HTML, para Google y para quien no use JavaScript.

**Fotos.** Añade entre 6 y 10 a las actuales: retratos con pelo protagonista, color, textura, manos y ambiente. Con licencia de uso comercial, descargadas al proyecto y con autor y enlace en `docs/PENDIENTE.md`. Míralas una a una: misma luz, sin marcas visibles y sin aspecto de banco de imágenes. Si no puedes descargarlas, dame la lista exacta y dónde guardarlas.

**Terminado cuando**

- Hero y servicios están en la portada real, con datos reales, a 375, 768, 1440 × 900, 1568 × 739 y 1920 px, sin desbordes.
- Has hecho **al menos dos rondas** de captura, crítica y corrección, poniendo tus capturas al lado de las de la maqueta. En cada una, anota los tres puntos más flojos y arréglalos.

**PARA AQUÍ.** Enséñame capturas de ordenador y móvil junto a las de la maqueta, dime en qué te has apartado de ella y por qué, y espera mi «seguimos».

---

# FASE 2. Resto de la web pública

- **Ritmo de la página.** Diseña la portada como una secuencia: alterna momentos intensos y de calma, oscuros y claros, a sangre y contenidos. Dos secciones seguidas no comparten composición.
- **Galería.** Como en `4`: fondo casi negro, titular enorme y fotos a escalas muy distintas que se mueven a ritmos ligeramente diferentes. Va justo después del hero, como en el vídeo. Al pasar el ratón o enfocar, vuelve el color. Cuida la transición de la miniatura al visor.
- **Opiniones.** Una cita grande como protagonista. Siguen marcadas como ejemplo, con una señal discreta pero clara.
- **Ubicación y horario.** Que dé ganas de ir: «Abierto ahora» como elemento principal, el día de hoy destacado y el horario agrupado si varios días coinciden. Sin mapas incrustados.
- **Cierre y pie.** El cierre retoma el gesto del hero, en la línea de `9`. El pie es un final de marca, con el logotipo en grande.
- **Páginas legales, 404 y error.** Con el mismo lenguaje. La 404 puede tener humor.

**Movimiento.** Pocas animaciones y muy afinadas: entradas ligadas al scroll que no se repitan iguales en cada sección, y respuesta inmediata a ratón, foco y pulsación. Sin secuestrar el scroll, sin cursor personalizado y sin pantalla de carga.

# FASE 3. Reserva, cuenta y panel

- **Reserva.** Como en `8`: titular grande, días y horas en piezas amplias y resumen oscuro con el borde inclinado. Mantén la posibilidad de ver otras semanas y meses y el atajo «Primer hueco libre», que la maqueta no enseña. La transición de `7` no puede retrasar la navegación. El resumen se va llenando según eliges, en lugar de mostrar huecos vacíos. En móvil, resumen y botón accesibles abajo. La confirmación sigue `9`, con el día real de la cita, y conserva «Añadir al calendario» y «Cómo llegar». Reservar no puede requerir más pasos que ahora.
- **Entrar, registro, recuperar y mi cuenta.** Formularios con la identidad de la marca. La próxima cita es la protagonista de «Mi cuenta». «Guardar cambios» deja de ser rojo.
- **Panel.** Adopta logotipo, tipografía y tokens, pero manda la claridad: nada decorativo que retrase a la peluquera. Resuelve el vacío de «Hoy» cuando no hay citas.
- Diseña todos los estados: carga, vacío, error, desactivado, foco y éxito.

# FASE 4. Pulido y comprobación

1. Recorre todas las páginas a 375, 768, 1440 y 1920 px, y repasa alineaciones, saltos de línea, recortes de fotos y espacios.
2. Haz una crítica final como si fueras el director de arte que decide si se entrega. Corrige lo que no aprobaría.
3. Ejecuta lint, typecheck, `npm test`, `npm run build` y `npm run test:e2e`.
4. Pasa Lighthouse en móvil sobre el build de producción.
5. Actualiza `docs/PROGRESO.md`, `docs/PENDIENTE.md` y, si han cambiado las convenciones, `CLAUDE.md`.

---

## Lo que no puede romperse

- **Solo cambia la presentación.** No toques migraciones, permisos, funciones SQL, validaciones, Server Actions ni lógica de reservas. No modifiques servicios, precios ni horario, ni ejecutes nada contra el Supabase remoto.
- **Seguridad.** No relajes la CSP de `src/config/cabeceras.ts`. En producción bloquea las etiquetas `<style>` incrustadas y los recursos de otros dominios, así que comprueba las animaciones en el build, no solo en `npm run dev`.
- **Pruebas.** Conserva textos accesibles, roles y etiquetas. Si una prueba falla por un cambio visual legítimo, ajústala y explícame por qué. No borres ni desactives ninguna.
- **Accesibilidad.** WCAG 2.2 AA: contraste también sobre fotos, teclado, foco visible, zonas táctiles de 44 px en las acciones principales y `prefers-reduced-motion`. Todo se lee aunque no haya animación.
- **Rendimiento.** Lighthouse móvil en la portada: 90 o más en rendimiento y 95 o más en el resto, con LCP por debajo de 2,5 s y CLS por debajo de 0,1. Si no llegas, dime la cifra y la causa.

## Entrega final

Para y enséñame: capturas del antes y el después de portada, reserva, cuenta y panel; los resultados reales de las pruebas y de Lighthouse; qué debo revisar yo y en qué URL; y qué queda pendiente. Si algo no lo has podido comprobar, dímelo tal cual.

Empieza por «Antes de tocar nada» y sigue hasta el final de la **Fase 1**.
