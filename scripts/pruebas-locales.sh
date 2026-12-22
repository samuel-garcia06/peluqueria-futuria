#!/usr/bin/env bash
# Prepara Supabase local (Docker) desde cero y lanza las pruebas de integración contra él.
# Crea tres usuarios de prueba con contraseñas de usar y tirar: solo existen en tu ordenador.
set -euo pipefail
cd "$(dirname "$0")/.."

npx supabase db reset --local >/dev/null
estado=$(npx supabase status -o env)
leer() { grep "^$1=" <<<"$estado" | cut -d'"' -f2; }
API=$(leer API_URL)
CLAVE=$(leer PUBLISHABLE_KEY)
DB=$(leer DB_URL)
CONTRASENA="local-$(date +%s)-Aa1"

registrar() {
  curl -sf -o /dev/null -X POST "$API/auth/v1/signup" \
    -H "apikey: $CLAVE" -H "Content-Type: application/json" \
    -d "{\"email\":\"$1\",\"password\":\"$CONTRASENA\",\"data\":{\"nombre\":\"$2\",\"telefono\":\"$3\"}}"
}
registrar cliente-a@example.com "Cliente A" 600000001
registrar cliente-b@example.com "Cliente B" 600000002
registrar administradora@example.com "Administradora" 600000003
psql "$DB" -q -c "insert into private.administradoras (usuario_id)
  select id from auth.users where email = 'administradora@example.com';"

cat > .env.pruebas-local <<FIN
PRUEBAS_SUPABASE_URL=$API
PRUEBAS_SUPABASE_PUBLISHABLE_KEY=$CLAVE
PRUEBAS_CLIENTE_A_EMAIL=cliente-a@example.com
PRUEBAS_CLIENTE_A_PASSWORD=$CONTRASENA
PRUEBAS_CLIENTE_B_EMAIL=cliente-b@example.com
PRUEBAS_CLIENTE_B_PASSWORD=$CONTRASENA
PRUEBAS_ADMINISTRADORA_EMAIL=administradora@example.com
PRUEBAS_ADMINISTRADORA_PASSWORD=$CONTRASENA
FIN

PRUEBAS_ENV=.env.pruebas-local npx vitest run --project integracion "$@"
