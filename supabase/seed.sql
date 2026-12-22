-- Datos iniciales: servicios y horario.
-- EJEMPLO: inventados porque el encargo no los incluía (ver docs/PENDIENTE.md).
-- Sustituir por los reales antes de publicar. No crea usuarios ni citas.

insert into public.servicios (categoria, nombre, descripcion, precio_centimos, duracion_minutos, orden) values
  ('Corte', 'Corte y peinado mujer', 'Lavado, corte a tu medida y peinado.', 2800, 45, 10),
  ('Corte', 'Corte hombre', 'Corte a tijera o máquina, con lavado.', 1600, 30, 20),
  ('Corte', 'Corte infantil', 'Para peques de hasta 12 años.', 1200, 30, 30),
  ('Corte', 'Arreglo de barba', 'Perfilado y arreglo con navaja.', 1000, 15, 40),
  ('Peinado', 'Lavado y peinado', 'Lavado y secado con forma: liso, ondas o volumen.', 1800, 30, 50),
  ('Peinado', 'Recogido para evento', 'Recogido o semirrecogido para bodas y celebraciones.', 3500, 60, 60),
  ('Color', 'Color raíz', 'Retoque de raíz con tu tono de siempre.', 3800, 75, 70),
  ('Color', 'Color completo', 'Coloración de medios y puntas con brillo final.', 4800, 90, 80),
  ('Color', 'Mechas o balayage', 'Aclarado a mano alzada para un efecto natural.', 7500, 150, 90),
  ('Tratamiento', 'Hidratación profunda', 'Mascarilla nutritiva y masaje capilar.', 2500, 30, 100),
  ('Tratamiento', 'Alisado de keratina', 'Reduce el encrespado durante meses.', 12000, 180, 110);

-- 1 = lunes … 7 = domingo. Lunes a viernes con descanso de mediodía; sábado y domingo
-- cerrado. Los festivos nacionales están en la migración festivos_nacionales.
insert into public.horarios (dia_semana, apertura, cierre) values
  (1, '09:30', '14:00'), (1, '16:00', '20:00'),
  (2, '09:30', '14:00'), (2, '16:00', '20:00'),
  (3, '09:30', '14:00'), (3, '16:00', '20:00'),
  (4, '09:30', '14:00'), (4, '16:00', '20:00'),
  (5, '09:30', '14:00'), (5, '16:00', '20:00');
