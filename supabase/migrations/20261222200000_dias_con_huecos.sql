-- =============================================================================
-- Días con algún hueco libre para un servicio, para que el calendario de reserva
-- desactive los días completos o cerrados con una sola consulta.
--
-- SECURITY INVOKER: no necesita más permisos que quien llama, porque se apoya en
-- huecos_disponibles (que ya decide qué es un hueco válido y no expone otras citas).
-- El rango se limita a 62 días para que nadie pueda pedir consultas enormes.
-- =============================================================================
create function public.dias_con_huecos(p_servicio_id bigint, p_desde date, p_hasta date)
returns setof date
language sql
stable
security invoker
set search_path = ''
as $$
  select dia::date
  from generate_series(
    p_desde::timestamp,
    least(p_hasta, p_desde + 62)::timestamp,
    interval '1 day'
  ) as dia
  where exists (select 1 from public.huecos_disponibles(p_servicio_id, dia::date))
  order by dia;
$$;

revoke execute on function public.dias_con_huecos(bigint, date, date) from public, anon, authenticated;
grant execute on function public.dias_con_huecos(bigint, date, date) to anon, authenticated;
