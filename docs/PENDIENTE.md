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

- **«Confirm email» desactivado** (Authentication → Sign In / Providers) para crear los usuarios
  de prueba sin enviar correos de Supabase. Revisar en la Parte 6, cuando haya SMTP propio.
- Usuarios de prueba: cliente-a@example.com, cliente-b@example.com y
  administradora@example.com. Contraseñas solo en `.env.test.local`. No deben existir en producción.
- Protección contra contraseñas filtradas: solo plan Pro (aviso justificado en docs/PERMISOS.md).

## Contenido que se añadirá en partes posteriores

- Opiniones de clientes: textos de ejemplo claramente marcados (Parte 5). Sustituir por reseñas reales.
- Fotos: ver «Fotos» abajo.
- Aviso legal, privacidad y cookies: borradores (Parte 5). **Debe revisarlos un profesional.**
- Datos del titular para el aviso legal (nombre o razón social, NIF): sin dato.

## Fotos (EJEMPLO, de banco de imágenes)

No hay fotos ni logo del salón. Mientras tanto se usan fotos de **Unsplash** con la
[licencia de Unsplash](https://unsplash.com/license): uso comercial gratuito, sin obligación de
citar al autor (se cita igualmente). No se puede vender la foto tal cual. Descargadas al proyecto
(`src/app/laboratorio/_fotos/`), nunca enlazadas desde otro servidor. **Sustituir por fotos reales
del salón**: son mucho más creíbles y algunas personas de estas fotos pueden aparecer en otras webs.

| Archivo                   | Foto en Unsplash                                                                                                                    | Autor              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `mechones-grises.jpg`     | [a close-up of a woman's hair](https://unsplash.com/photos/a-close-up-of-a-womans-hair-5L29ZIb5Scw)                                 | Reny Jose          |
| `peluquera-y-clienta.jpg` | [Stylist drapes client with a black cape](https://unsplash.com/photos/stylist-drapes-client-with-a-black-cape-in-salon-UnSFmJCCrW0) | Land O'Lakes, Inc. |
| `salon-de-color.jpg`      | [Woman in salon gives peace sign](https://unsplash.com/photos/woman-in-salon-gives-peace-sign-towards-camera-A5xiXjyxmAU)           | Land O'Lakes, Inc. |
| `corte-tijera.jpg`        | [a woman cutting another woman's hair](https://unsplash.com/photos/a-woman-cutting-another-womans-hair-with-scissors-V2HDOQTJh3o)   | Farhad Ibrahimzade |

Tipografías: todas de Google Fonts (licencia SIL Open Font License, uso comercial libre),
servidas desde nuestro propio dominio por `next/font`, sin peticiones a Google.
