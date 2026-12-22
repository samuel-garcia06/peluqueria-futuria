#!/usr/bin/env bash
# Deja Supabase local (Docker) desde cero: borra la base de datos, aplica migraciones y seed,
# y crea usuarios de prueba con una contraseña de usar y tirar (solo existen en tu ordenador).
# Escribe sus datos en .env.pruebas-local (ignorado por Git).
set -euo pipefail
cd "$(dirname "$0")/.."

npx supabase db reset --local >/dev/null
estado=$(npx supabase status -o env)
leer() { grep "^$1=" <<<"$estado" | cut -d'"' -f2; }
API=$(leer API_URL)
CLAVE=$(leer PUBLISHABLE_KEY)
DB=$(leer DB_URL)
CORREO=$(leer MAILPIT_URL)
CONTRASENA="local-$(date +%s)-Aa1"
# Token de prueba oficial de Cloudflare Turnstile: lo acepta la clave secreta de prueba que
# usa el Supabase local (supabase/config.jsonc).
TOKEN_CAPTCHA="XXXX.DUMMY.TOKEN.XXXX"

registrar() {
  curl -sf -o /dev/null -X POST "$API/auth/v1/signup" \
    -H "apikey: $CLAVE" -H "Content-Type: application/json" \
    -d "{\"email\":\"$1\",\"password\":\"$CONTRASENA\",\"data\":{\"nombre\":\"$2\",\"telefono\":\"$3\"},\"gotrue_meta_security\":{\"captcha_token\":\"$TOKEN_CAPTCHA\"}}"
}
registrar cliente-a@example.com "Cliente A" 600000001
registrar cliente-b@example.com "Cliente B" 600000002
registrar administradora@example.com "Administradora" 600000003
# Usuarios para las pruebas en navegador: uno por prueba y tamaño, para que no se pisen.
for n in $(seq 1 16); do registrar "e2e-$n@example.com" "Cliente E2E $n" "6110000$(printf '%02d' "$n")"; done

# Se confirman directamente en la base de datos local para no depender del correo.
psql "$DB" -q -c "update auth.users set email_confirmed_at = now() where email_confirmed_at is null;"
psql "$DB" -q -c "insert into private.administradoras (usuario_id)
  select id from auth.users where email = 'administradora@example.com';"

# Buzón vacío: las pruebas buscan después el último correo de cada dirección.
curl -sf -o /dev/null -X DELETE "$CORREO/api/v1/messages"

cat > .env.pruebas-local <<FIN
PRUEBAS_SUPABASE_URL=$API
PRUEBAS_SUPABASE_PUBLISHABLE_KEY=$CLAVE
PRUEBAS_CORREO_URL=$CORREO
PRUEBAS_CLIENTE_A_EMAIL=cliente-a@example.com
PRUEBAS_CLIENTE_A_PASSWORD=$CONTRASENA
PRUEBAS_CLIENTE_B_EMAIL=cliente-b@example.com
PRUEBAS_CLIENTE_B_PASSWORD=$CONTRASENA
PRUEBAS_ADMINISTRADORA_EMAIL=administradora@example.com
PRUEBAS_ADMINISTRADORA_PASSWORD=$CONTRASENA
PRUEBAS_E2E_PASSWORD=$CONTRASENA
FIN
