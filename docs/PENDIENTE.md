# Pendiente antes de publicar

Todo lo que aparece aquí es **EJEMPLO** o borrador. Hay que sustituirlo o revisarlo antes de
publicar la web (Parte 9). En el código, cada dato de ejemplo lleva la marca `EJEMPLO`; para
encontrarlos todos: `grep -rn "EJEMPLO" src supabase`.

## Datos del negocio (el encargo los dejó vacíos)

| Dato                 | Valor de ejemplo usado                               | Estado                                                     |
| -------------------- | ---------------------------------------------------- | ---------------------------------------------------------- |
| Nombre               | Remolino Peluquería                                  | EJEMPLO                                                    |
| Ciudad y dirección   | Calle de Sueca 21, 46006 Valencia (barrio de Ruzafa) | EJEMPLO                                                    |
| Teléfono             | +34 600 000 000                                      | EJEMPLO (número ficticio)                                  |
| WhatsApp             | +34 600 000 000                                      | EJEMPLO                                                    |
| Email                | hola@remolino.example                                | EJEMPLO (dominio reservado, no envía)                      |
| Instagram            | @remolino.peluqueria                                 | EJEMPLO                                                    |
| Estilo en 3 palabras | cercano, preciso, desenfadado                        | EJEMPLO                                                    |
| Webs de referencia   | ninguna                                              | Sin dato                                                   |
| Fotos y logo         | ninguno                                              | Sin dato: se usarán fotos con licencia comercial (Parte 4) |
| Zona horaria         | Europe/Madrid                                        | Dato real del encargo                                      |

**Importante:** el nombre, el barrio y las 3 palabras condicionan la dirección de diseño de la
Parte 4. Si cambian después, hay que revisar el diseño.

## Horario

Decidido por el usuario (2026-12-22): **abre de lunes a viernes; cierra sábados, domingos y
festivos**. Las horas de cada día siguen siendo EJEMPLO.

| Día              | Mañana       | Tarde         |
| ---------------- | ------------ | ------------- |
| Lunes a viernes  | 9:30 – 14:00 | 16:00 – 20:00 |
| Sábado y domingo | Cerrado      | Cerrado       |
| Festivos         | Cerrado      | Cerrado       |

**Festivos cargados** (migración `20261222190000_festivos_nacionales.sql`, fuente BOE-A-2026-21254):
los nacionales comunes a toda España, del 25-12-2026 al 25-12-2027. Se guardan como cierres
de día completo, así que la administradora los verá y podrá editarlos en el panel.

- **Faltan los autonómicos y locales**, que dependen de la ciudad real. Con la dirección de
  ejemplo (Valencia), el BOE de 2027 da como autonómicos el 19 de marzo (San José) y el 29 de
  marzo (Lunes de Pascua); a eso se suman las dos fiestas locales del ayuntamiento. Comprobarlos
  en el boletín de la comunidad y en el ayuntamiento cuando se sepa la ciudad, y añadirlos como cierres.
- **Cada año** hay que añadir los del año siguiente cuando el BOE los publique (suele ser en
  octubre). Las reservas se abren con 60 días de antelación: los de 2028 hacen falta antes de
  noviembre de 2027.

## Servicios (EJEMPLO)

Duraciones en múltiplos de 15 minutos, porque las citas empiezan en una rejilla de 15 minutos.

| Categoría   | Servicio                       | Precio | Duración |
| ----------- | ------------------------------ | ------ | -------- |
| Corte       | Corte y peinado mujer          | 28 €   | 45 min   |
| Corte       | Corte hombre                   | 16 €   | 30 min   |
| Corte       | Corte infantil (hasta 12 años) | 12 €   | 30 min   |
| Corte       | Arreglo de barba               | 10 €   | 15 min   |
| Peinado     | Lavado y peinado               | 18 €   | 30 min   |
| Peinado     | Recogido para evento           | 35 €   | 60 min   |
| Color       | Color raíz                     | 38 €   | 75 min   |
| Color       | Color completo                 | 48 €   | 90 min   |
| Color       | Mechas o balayage              | 75 €   | 150 min  |
| Tratamiento | Hidratación profunda           | 25 €   | 30 min   |
| Tratamiento | Alisado de keratina            | 120 €  | 180 min  |

## Ajustes del proyecto Supabase de desarrollo

- **«Confirm email» desactivado** (Authentication → Sign In / Providers) para no usar el correo
  de serie de Supabase. Se activa cuando haya SMTP propio (docs/CORREO.md, paso 4).
- **Verificación antibots**: activada con la clave secreta de prueba (2026-12-28).
- Usuarios de prueba: cliente-a@example.com, cliente-b@example.com y
  administradora@example.com. Contraseñas solo en `.env.test.local`. No deben existir en producción.
- Protección contra contraseñas filtradas: solo plan Pro (aviso justificado en docs/PERMISOS.md).

## Cuentas y correo (Parte 6)

- **SMTP propio con dominio**: sin él no llegan los correos de confirmación ni de cambio de
  contraseña a clientes reales. Pasos en docs/CORREO.md.
- **Claves reales de Turnstile** (solo si la web pasa a tener clientes reales; mientras sea un
  proyecto de prueba se mantiene la de prueba, decisión del usuario) para el dominio de producción (docs/CORREO.md, paso 3). Ahora
  se usan las de prueba de Cloudflare, que solo valen en `localhost`.
- **Plantillas de correo** (`supabase/plantillas/`): el nombre «Remolino Peluquería» es EJEMPLO.
- **Cancelar con menos de 24 horas**: la web pide llamar al teléfono de EJEMPLO.

## Contenido de ejemplo en la web pública (Parte 5)

- **Opiniones**: los tres textos de «Lo que nos cuentan» son inventados y la web lo dice
  («Textos de ejemplo» y «Opinión de ejemplo» en cada una). Sustituir por reseñas reales, con
  permiso de cada clienta. Nunca presentarlas como reales mientras sean de ejemplo.
- **Aviso legal, privacidad y cookies**: borradores con avisos visibles. **Debe revisarlos un
  profesional.** Faltan los datos del titular (nombre o razón social, NIF, Registro Mercantil si
  es sociedad), marcados entre corchetes.
- **Cookies**: hoy solo hay cookies técnicas de sesión, la reserva a medias guardada en el
  navegador y la verificación de Cloudflare Turnstile, que no pone cookies (no necesitan
  banner). Si se añade cualquier otra cosa (estadísticas, mapas incrustados), hay que revisar la
  política y probablemente poner un banner.
- **Teléfono**: el botón «Reservar» y los enlaces de llamar usan el número de ejemplo.
- **Logo**: el símbolo de mechones y el nombre son un dibujo propio del rediseño
  (`src/compartido/ui/logotipo.tsx` y `src/app/icon.svg`). Si el salón tiene el suyo, sustituirlo ahí.
- **Imagen para compartir** (`src/app/opengraph-image.jpg`): generada con el nombre y una foto de
  ejemplo. Rehacerla con el nombre y una foto reales.

## Fotos (EJEMPLO, de banco de imágenes)

No hay fotos ni logo del salón. Mientras tanto se usan fotos de **Unsplash** con la
[licencia de Unsplash](https://unsplash.com/license): uso comercial gratuito, sin obligación de
citar al autor (se cita igualmente). No se puede vender la foto tal cual. Descargadas al proyecto
(`src/compartido/fotos/`), nunca enlazadas desde otro servidor. **Sustituir por fotos reales
del salón**: son mucho más creíbles y las personas de estas fotos pueden aparecer en otras webs.

| Archivo              | Dónde se usa                                    | Foto en Unsplash                                       | Autor                  |
| -------------------- | ----------------------------------------------- | ------------------------------------------------------ | ---------------------- |
| `corte-tijera.jpg`   | Original de `heroe.jpg`; no se usa directamente | [V2HDOQTJh3o](https://unsplash.com/photos/V2HDOQTJh3o) | Farhad Ibrahimzade     |
| `lavado.jpg`         | Galería                                         | [Md_DhaFsnCQ](https://unsplash.com/photos/Md_DhaFsnCQ) | Lindsay Cash           |
| `tijera-y-peine.jpg` | Servicios (Corte)                               | [sdh4g0H-uXg](https://unsplash.com/photos/sdh4g0H-uXg) | Josh Marty             |
| `melena-ondas.jpg`   | Galería, Servicios (Color) y cita solicitada    | [W6cwaL7PMSw](https://unsplash.com/photos/W6cwaL7PMSw) | "Jessie Dee" Dabrowski |
| `salon-sillones.jpg` | «Ven a vernos» (no es nuestro salón)            | [jsuWg7IXx1k](https://unsplash.com/photos/jsuWg7IXx1k) | Greg Trowman           |
| `secado-cepillo.jpg` | Entrar, registro y recuperar                    | [FkAZqQJTbXM](https://unsplash.com/photos/FkAZqQJTbXM) | Adam Winger            |

`heroe.jpg` es `corte-tijera.jpg` pasada a blanco y negro (pesa la mitad que aplicarle el filtro).

Añadidas en el rediseño (2026-12-28). **Burst** permite usarlas y modificarlas gratis con fines
comerciales, sin revenderlas ([licencia](https://burst.shopify.com/licenses/shopify-some-rights-reserved));
las de **rawpixel** son CC0 (dominio público) y solo se han podido bajar a 1024 px: usarlas en pequeño.

| Archivo                | Dónde se usa            | Foto                                                                                             | Autor                   |
| ---------------------- | ----------------------- | ------------------------------------------------------------------------------------------------ | ----------------------- |
| `ondas-marcadas.jpg`   | Servicios (Peinado)     | [Burst](https://burst.shopify.com/photos/person-with-brown-hair-in-a-white-silk-robe), recortada | Farah                   |
| `cepillado-mojado.jpg` | Servicios (Tratamiento) | [Burst](https://burst.shopify.com/photos/combing-hair-at-salon)                                  | Shopify Partners        |
| `perfil-corto.jpg`     | Cierre de la portada    | [Burst](https://burst.shopify.com/photos/profile-of-women-with-short-black-hair)                 | Laura BC                |
| `perfil-barba.jpg`     | Galería                 | [Burst](https://burst.shopify.com/photos/profile-of-a-man-with-beard-and-styled-hair)            | Avelino Calvar Martinez |
| `puntas-tijera.jpg`    | Galería                 | [Burst](https://burst.shopify.com/photos/hands-cutting-long-brown-hair)                          | Shopify Partners        |
| `secado-redondo.jpg`   | Galería                 | [Burst](https://burst.shopify.com/photos/salon-blow-drying-hair)                                 | Shopify Partners        |
| `recogido.jpg`         | Sin usar (de reserva)   | [rawpixel](https://www.rawpixel.com/image/5924738/photo-image-public-domain-wedding-beauty)      | Sin autor indicado, CC0 |
| `trenza.jpg`           | Sin usar (de reserva)   | [rawpixel](https://www.rawpixel.com/image/5921745/braided-hair-free-public-domain-cc0-image)     | Sin autor indicado, CC0 |

`salon-sillones.jpg` está recortada para quitar una estantería con productos de marca.
`tijera-y-peine.jpg` tiene al fondo letras de un rótulo desenfocado sin marca legible.

Tipografía: Schibsted Grotesk, de Google Fonts (licencia SIL Open Font License, uso comercial
libre), servida desde nuestro propio dominio por `next/font`, sin peticiones a Google.
