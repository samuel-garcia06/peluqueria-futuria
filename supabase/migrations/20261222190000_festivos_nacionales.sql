-- Festivos nacionales: la peluquería no abre. Se guardan como cierres de día completo
-- (00:00 a 24:00 en Europe/Madrid), así las reglas de reserva existentes ya los respetan
-- y la administradora puede verlos, añadir otros o borrarlos desde el panel.
--
-- Fuente: BOE-A-2026-21254, Resolución de 8 de octubre de 2026 de la Dirección General de
-- Trabajo (fiestas laborales de 2027). Solo los festivos comunes a TODAS las comunidades.
-- Los autonómicos y locales dependen de la ciudad real (ver docs/PENDIENTE.md).
-- Cada año hay que añadir los del siguiente cuando el BOE los publique (octubre).
--
-- Va en una migración, no en el seed, porque son datos reales que deben existir también
-- en producción. Es idempotente: no duplica un festivo si ya hay un cierre igual.

insert into public.cierres (inicio, fin, motivo)
select
  f.fecha::timestamp at time zone 'Europe/Madrid',
  (f.fecha + 1)::timestamp at time zone 'Europe/Madrid',
  'Festivo nacional: ' || f.nombre
from (values
  (date '2026-12-25', 'Natividad del Señor'),
  (date '2027-01-01', 'Año Nuevo'),
  (date '2027-01-06', 'Epifanía del Señor'),
  (date '2027-03-26', 'Viernes Santo'),
  (date '2027-05-01', 'Fiesta del Trabajo'),
  (date '2027-10-12', 'Fiesta Nacional de España'),
  (date '2027-11-01', 'Todos los Santos'),
  (date '2027-12-06', 'Día de la Constitución Española'),
  (date '2027-12-08', 'Inmaculada Concepción'),
  (date '2027-12-25', 'Natividad del Señor')
) as f (fecha, nombre)
where not exists (
  select 1 from public.cierres c
  where c.inicio = f.fecha::timestamp at time zone 'Europe/Madrid'
    and c.fin = (f.fecha + 1)::timestamp at time zone 'Europe/Madrid'
);
