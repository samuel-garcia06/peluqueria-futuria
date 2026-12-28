# Quién puede hacer qué

Lo garantiza la base de datos (RLS, permisos y funciones), no la web. Comprobado por las
pruebas de `tests/permisos/`.

| Qué                                              | Visitante (sin sesión) | Cliente                            | Administradora                 |
| ------------------------------------------------ | ---------------------- | ---------------------------------- | ------------------------------ |
| Ver servicios                                    | Solo activos           | Solo activos                       | Todos (también inactivos)      |
| Crear / editar servicios                         | ❌                     | ❌                                 | ✅ (sin borrar: se desactivan) |
| Ver horario                                      | ✅                     | ✅                                 | ✅                             |
| Editar horario                                   | ❌                     | ❌                                 | ✅                             |
| Ver cierres (fechas)                             | ✅                     | ✅                                 | ✅                             |
| Ver motivo interno de un cierre                  | ❌                     | ❌                                 | ✅                             |
| Crear / editar / borrar cierres                  | ❌                     | ❌                                 | ✅                             |
| Ver huecos libres (solo horas)                   | ✅                     | ✅                                 | ✅                             |
| Ver qué días tienen huecos (`dias_con_huecos`)   | ✅                     | ✅                                 | ✅                             |
| Ver perfiles                                     | ❌                     | Solo el suyo                       | Todos                          |
| Editar perfil                                    | ❌                     | Solo nombre y teléfono del suyo    | Solo el suyo                   |
| Ver citas                                        | ❌                     | Solo las suyas                     | Todas                          |
| Reservar                                         | ❌                     | ✅ con las reglas de abajo         | ✅ con las mismas reglas       |
| Apuntar una cita por teléfono (`apuntar_cita`)   | ❌                     | ❌                                 | ✅                             |
| Ver citas por teléfono y sus contactos           | ❌                     | ❌                                 | ✅                             |
| Cancelar                                         | ❌                     | Solo las suyas, activas y con 24 h | Cualquiera (cambiar estado)    |
| Confirmar, completar, no presentada              | ❌                     | ❌                                 | ✅ (solo transiciones válidas) |
| Insertar / modificar / borrar citas directamente | ❌                     | ❌                                 | ❌ (solo con las funciones)    |
| Hacerse administradora                           | ❌                     | ❌                                 | — (solo por SQL en el panel)   |

El panel (/admin) no añade políticas: lee y cambia con las mismas reglas de esta tabla. La
consulta «citas afectadas por un cierre» es una lectura normal de citas (solo la administradora
las ve todas) y no cambia nada.

`dias_con_huecos` es `security invoker`: no salta ninguna regla, solo pregunta a
`huecos_disponibles` día a día (como mucho 63 días por llamada, para que no sirva para cargar la
base de datos).

Cuentas (Supabase Auth): registro, entrada y recuperación exigen la verificación antibots
(Turnstile) y email confirmado para entrar; contraseña de 10 caracteres como mínimo. Ver
docs/CORREO.md.

## Reglas de reserva (en `private.ajustes_reserva`)

- Inicio en la rejilla de 15 minutos, dentro del horario y fuera de cierres.
- Al menos 2 horas de antelación y como mucho 60 días vista.
- Máximo 3 citas activas futuras por cliente (aguanta peticiones simultáneas).
- Máximo 10 reservas por cliente en 24 horas, sin contar las que cancela el salón.
- Dos citas activas nunca se solapan (restricción de exclusión, aguanta reservas simultáneas).
- Cancelación en línea hasta 24 horas antes.
- Hace falta nombre y teléfono en el perfil; una vez puestos se cambian, pero no se vacían.

Citas por teléfono (`apuntar_cita`): mismas reglas de rejilla, horario, cierres, días vista y
solapes. No cuentan las 2 horas de antelación (solo que no haya pasado), las 3 citas activas ni las
10 al día. Una cita es **o** de un cliente con cuenta **o** de un contacto apuntado (nombre y
teléfono, con las mismas normas que `perfiles`): lo obliga la restricción `citas_cliente_o_contacto`.

Para cambiar un límite, en Supabase → SQL Editor:

```sql
update private.ajustes_reserva set max_citas_activas = 4;  -- o dias_vista, antelacion_minima…
```

## Transiciones de estado

```
pendiente  → confirmada | cancelada
confirmada → cancelada | completada | no_presentada   (completada / no_presentada: solo si ya empezó)
cancelada, completada, no_presentada → (finales)
```

## Security Advisor (proyecto de desarrollo, 2026-12-22)

| Aviso                                                                                                                                                                                                                                   | Nivel | Decisión                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anon/authenticated_security_definer_function_executable` en `huecos_disponibles`, `reglas_reserva`, `reservar_cita`, `cancelar_mi_cita`, `cambiar_estado_cita`, `cierres_con_motivo` y, cuando se aplique su migración, `apuntar_cita` | WARN  | **Justificado.** Son a propósito las únicas vías para tocar citas; cada una comprueba quién llama (`auth.uid()`, `es_administradora()`), usa `search_path` vacío y solo tiene EXECUTE el rol que la necesita. Las pruebas de permisos lo verifican. |
| Mismo aviso en `public.rls_auto_enable()` (función de Supabase)                                                                                                                                                                         | WARN  | **Resuelto** en la migración `…170300`: se retira EXECUTE a anon y authenticated.                                                                                                                                                                   |
| `auth_leaked_password_protection`                                                                                                                                                                                                       | WARN  | **Justificado.** Solo existe en el plan Pro. Se compensa en la Parte 6 con contraseña mínima de 10 caracteres, CAPTCHA y límites de intentos.                                                                                                       |
| `rls_enabled_no_policy` en `private.administradoras` y `private.ajustes_reserva`                                                                                                                                                        | INFO  | **Justificado.** Nadie debe leerlas por la API; solo las funciones internas. RLS sin políticas = todo denegado.                                                                                                                                     |
| `unused_index`                                                                                                                                                                                                                          | INFO  | **Justificado.** Base de datos recién creada; se usarán con datos reales.                                                                                                                                                                           |
