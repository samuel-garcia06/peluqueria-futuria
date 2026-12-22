-- Permite al servidor de la web preguntar si quien llama es administradora, para rechazar
-- antes las acciones de administración y no mostrar el panel. Es solo una comodidad: la
-- barrera real sigue siendo RLS y las comprobaciones dentro de cada función.
-- SECURITY INVOKER: solo responde por el propio usuario (usa auth.uid() dentro).
create function public.soy_administradora()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.es_administradora();
$$;

revoke execute on function public.soy_administradora() from public, anon, authenticated;
grant execute on function public.soy_administradora() to authenticated;
