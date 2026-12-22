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
| Ver perfiles                                     | ❌                     | Solo el suyo                       | Todos                          |
| Editar perfil                                    | ❌                     | Solo nombre y teléfono del suyo    | Solo el suyo                   |
| Ver citas                                        | ❌                     | Solo las suyas                     | Todas                          |
| Reservar                                         | ❌                     | ✅ con las reglas de abajo         | ✅ con las mismas reglas       |
| Cancelar                                         | ❌                     | Solo las suyas, activas y con 24 h | Cualquiera (cambiar estado)    |
| Confirmar, completar, no presentada              | ❌                     | ❌                                 | ✅ (solo transiciones válidas) |
| Insertar / modificar / borrar citas directamente | ❌                     | ❌                                 | ❌ (solo con las funciones)    |
| Hacerse administradora                           | ❌                     | ❌                                 | — (solo por SQL en el panel)   |

## Reglas de reserva (en `private.ajustes_reserva`)

- Inicio en la rejilla de 15 minutos, dentro del horario y fuera de cierres.
- Al menos 2 horas de antelación y como mucho 60 días vista.
- Máximo 3 citas activas futuras por cliente (aguanta peticiones simultáneas).
- Dos citas activas nunca se solapan (restricción de exclusión, aguanta reservas simultáneas).
- Cancelación en línea hasta 24 horas antes.
- Hace falta nombre y teléfono en el perfil.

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
