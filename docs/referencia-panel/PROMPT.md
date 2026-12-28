# Encargo: nuevo panel de administración

Quiero que el panel sea **una sola pantalla: el calendario con las citas**. Quien lo usa trabaja de pie, con prisa y muchas veces desde el móvil. Al entrar tiene que ver qué viene ahora, qué falta por confirmar y dónde hay huecos, sin buscar nada.

**No lo hagas todo de una vez.** Son 4 partes. Al terminar cada una, para, enséñame el resultado y espera a que yo escriba «seguimos». No adelantes trabajo de la siguiente.

Este encargo sustituye lo que dice del panel la Fase 3 de `docs/referencia-diseno/PROMPT.md`. La reserva pública y «Mi cuenta» siguen en aquella fase.

## Antes de empezar

1. Lee `CLAUDE.md`, `AGENTS.md`, `docs/PROGRESO.md`, `docs/PERMISOS.md` y `docs/SEGURIDAD.md`.
2. Mira `git status`. Si hay una fase del rediseño a medias, para y dímelo. Si está todo guardado, sigue en la rama `rediseno`. Sin `push` ni despliegue.
3. Mira la referencia de `docs/referencia-panel/`: `maqueta.html` se abre con doble clic (con `?t=1.6` se queda fija en ese segundo) y las capturas numeradas enseñan cada momento. Copia el diseño, no el código: es un montaje con posiciones fijas y datos inventados. Incluye esa carpeta en el repositorio y exclúyela de ESLint y Prettier.
4. Carga las skills de diseño disponibles: `frontend-design`, `ui-ux-pro-max`, `ecc:make-interfaces-feel-better` y `design:accessibility-review`. Para la Parte 3, también las de seguridad y PostgreSQL. Si alguna no está, dímelo y sigue.
5. Apunta este encargo en `docs/PROGRESO.md` como «Panel nuevo».

## Qué falla hoy

- «Hoy» y «Citas» enseñan casi lo mismo, y «Hoy» queda vacía si no hay citas.
- La semana son siete cajas que dicen «Sin citas». No se ven horas, huecos libres ni descansos, y un festivo aparece igual que un día sin citas.
- Las canceladas ocupan toda la vista de día aunque no haya ninguna cita activa.
- El título de la semana se lee mal al cambiar de mes («Semana del 28 al 3 de enero»).
- En «Horario», los campos «Desde» y «Hasta» están desalineados.
- No se puede apuntar la cita de alguien que llama por teléfono.

---

# PARTE 1. El calendario

- `/admin` pasa a ser el calendario. Desaparecen las secciones «Hoy» y «Citas» y el menú de cuatro pestañas. Las direcciones antiguas redirigen a la nueva.
- **Arriba:** logotipo, selector Día, Semana y Mes, anterior, siguiente y «Hoy», botón «Apuntar cita» (se activa en la Parte 3; hasta entonces no lo muestres) y un botón discreto de «Ajustes».
- **Semana y Día:** una rejilla por horas. Cada cita ocupa lo que dura y se coloca a su hora. Se ven el descanso de mediodía, los días cerrados con su motivo y una línea con la hora actual. Las horas visibles salen del horario real, y se amplían si hay una cita fuera de él.
- **Mes:** cada día muestra cuántas citas tiene, cuáles están por confirmar y si está cerrado. Al pulsar un día se abre ese día.
- **Estados** reconocibles de un vistazo y nunca solo por el color: por confirmar (ámbar con borde discontinuo), confirmada (oscura), completada (gris) y no vino (borde rojo).
- **Canceladas ocultas,** con un control «Ver canceladas». Si coinciden con una cita activa, no la tapan.
- **Citas cortas:** una de 15 minutos se tiene que poder leer y pulsar. Decide cómo, y comprueba varias seguidas.
- **Columna lateral** en ordenador: la próxima cita, con la hora en grande y «Llamar», y debajo las citas por confirmar de cualquier fecha, con «Confirmar».
- **Buscar** por nombre o teléfono sigue existiendo. Un campo en la cabecera, con los resultados en la columna lateral, basta. Conserva también el filtro por estado.
- La vista y la fecha van en la dirección, para que funcionen Atrás y recargar.

No añadas una librería de calendario: con CSS Grid y la lógica de fechas que ya existe es suficiente. Si crees que hace falta, explícame por qué antes.

**Terminado cuando** se ve bien a 768, 1024, 1440 y 1920 px con un día vacío, uno lleno, citas de 15 minutos y de 3 horas, un festivo y una semana que cambia de mes y de año. Usa datos de prueba en el Supabase **local**.

**PARA AQUÍ.** Enséñame capturas y espera mi «seguimos».

---

# PARTE 2. Ficha, ajustes y móvil

- **Ficha de la cita.** Al pulsar una cita se abre en la columna lateral, sin perder el calendario: día, hora, nombre, servicio, precio, estado, «Llamar», «WhatsApp» y las acciones que permita su estado (confirmar, cancelar, completada, no vino). Confirmar es un toque. Cancelar y «No vino» piden confirmación, como ahora.
- **Respuesta inmediata.** Al confirmar, la cita cambia en el calendario y baja el contador. Si falla, vuelve a su estado y se explica qué ha pasado.
- **Ajustes.** El botón abre un menú con «Servicios y precios», «Horario y cierres», «Ver la web» y «Cerrar sesión». Servicios y Horario conservan todo lo que hacen hoy, con el estilo nuevo y una vuelta clara al calendario. Arregla la alineación de los campos de fechas.
- **Móvil.** Se abre en el día de hoy, por horas, con una tira de días para cambiar. Abajo, siempre a mano, «Por confirmar» con su número y, desde la Parte 3, «Apuntar cita». La ficha sube desde abajo. La semana no se encoge hasta ser ilegible: usa la tira de días. El mes sí está disponible.
- **Teclado y lector de pantalla.** Todo se puede hacer sin ratón. Cada cita se anuncia con hora, nombre, servicio y estado. El foco vuelve a la cita al cerrar la ficha.

**Terminado cuando** se puede confirmar, cancelar, buscar y cambiar un precio a 375 px y en ordenador, y las pruebas de navegador del panel pasan. Adáptalas a la pantalla nueva sin perder nada de lo que comprueban hoy, en especial que un cliente reciba un 404 en `/admin` sin rastro del panel.

**PARA AQUÍ.** Enséñame capturas de ordenador y móvil y espera mi «seguimos».

---

# PARTE 3. Apuntar citas por teléfono

Es la única parte que toca la base de datos. **Antes de escribir la migración, explícame en pocas líneas qué vas a cambiar.** Trabaja en Supabase local. No apliques nada en el proyecto remoto hasta que yo te lo pida.

**Cómo se usa.** Desde «Apuntar cita», o pulsando un hueco libre del calendario, que ya deja puestos el día y la hora. Pide nombre, teléfono y servicio. El calendario enseña el bloque mientras se rellena, con la duración real del servicio. Al guardar queda **confirmada** directamente.

**Reglas**

- La persona que llama no necesita cuenta, y no se le crea ninguna.
- Dos citas activas nunca se solapan, tampoco estas. Lo sigue garantizando la restricción que ya existe.
- Respeta el horario, los cierres, la rejilla de 15 minutos y el máximo de días vista.
- No se aplican las 2 horas de antelación, el máximo de 3 citas ni el máximo de 10 al día. No se puede apuntar en el pasado.
- Precio, duración y hora de fin los calcula la base de datos.
- El hueco deja de ofrecerse en la web al momento.

**Cómo hacerlo, salvo que veas algo mejor**

- En `citas`, `cliente_id` pasa a ser opcional y se añaden nombre y teléfono de contacto. Una restricción obliga a que haya **o bien** cliente con cuenta **o bien** datos de contacto, nunca las dos cosas ni ninguna.
- Los datos de contacto cumplen las mismas normas que los de `perfiles`: longitud, formato y sin caracteres invisibles.
- Una función nueva, solo para la administradora, con las mismas protecciones que las demás: comprobación dentro, `search_path` vacío, `REVOKE` y permisos mínimos. Sigue sin haber `INSERT` directo sobre `citas`.
- No cambies el comportamiento de `reservar_cita` ni de `cancelar_mi_cita`.
- **Cuidado con esto:** `COLUMNAS_CITA_ADMIN` usa `perfiles!inner`, que haría invisibles las citas sin cuenta. Revisa todas las consultas que la usan, la búsqueda por nombre y teléfono, y el aviso de citas afectadas por un cierre.

**Pruebas mínimas**

- Un visitante y un cliente no pueden usar la función ni llamándola directamente.
- Un cliente no puede leer citas de teléfono ni sus datos de contacto.
- Dos reservas a la vez en el mismo hueco, una por la web y otra por teléfono: solo entra una.
- Se rechazan solapes, cierres, fuera de horario, pasado, servicio inactivo y datos no válidos.
- Una cita de teléfono se ve en el calendario, se encuentra al buscar, sale en el aviso de cierres y se puede cancelar y completar.

**Terminado cuando** todas las pruebas pasan, has pasado la revisión de seguridad sobre estos cambios y están al día `docs/PERMISOS.md`, `docs/SEGURIDAD.md` y el texto de privacidad, que debe mencionar los datos de quien reserva por teléfono.

**PARA AQUÍ.** Dame los resultados y los pasos para aplicarlo en el proyecto remoto, y espera mi «seguimos».

---

# PARTE 4. Repaso final

1. Recorre el panel como si fueras la peluquera en una mañana llena: confirma tres citas, apunta una por teléfono, busca a una clienta, cancela una y cierra una tarde. Si algo cuesta más de lo necesario, corrígelo.
2. Haz una crítica visual a 375, 768, 1440 y 1920 px y corrige lo que no aprobarías.
3. Ejecuta lint, typecheck, pruebas unitarias, de integración local y de navegador, y el build.
4. Borra el código que ya no se use y actualiza `docs/PROGRESO.md` y `CLAUDE.md`.

**PARA AQUÍ.** Enséñame el antes y el después, los resultados reales y lo que quede pendiente.

---

## En todas las partes

- **Diseño:** el sistema ya aprobado, con Anybody en titulares, Schibsted Grotesk en el resto y los tokens de `globals.css`. Aquí manda la claridad: el corte en diagonal y las animaciones, con mucha moderación. El rojo se reserva para la hora actual y las acciones destructivas.
- **Seguridad:** `exigirPanel()` en el layout y en cada página, permisos comprobados en cada acción y ninguna respuesta del panel en caché compartida. No relajes la CSP.
- **Accesibilidad:** WCAG 2.2 AA, zonas táctiles de 44 px en las acciones principales y `prefers-reduced-motion`.
- **Fechas:** siempre en la zona horaria del negocio, también en el cambio de hora.
- **Fuera de este encargo:** arrastrar citas para moverlas, varias agendas, avisos automáticos, estadísticas y pagos. Si algo te parece valioso, propónmelo al final.
- Si algo falla o no lo has podido comprobar, dímelo tal cual.

Empieza por «Antes de empezar» y sigue solo hasta el final de la **Parte 1**.
