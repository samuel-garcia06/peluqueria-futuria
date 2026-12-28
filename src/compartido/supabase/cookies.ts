import { entorno } from "@/config/entorno";

// Cookies de sesión solo por https en la web publicada (la librería no lo pone de serie). En
// tu ordenador la web va por http y con `secure` algunos navegadores no guardarían la sesión.
// No pueden ser HttpOnly: el navegador necesita leerlas para hablar con Supabase Auth.
export const opcionesCookies = () => ({
  secure: entorno().NEXT_PUBLIC_SITE_URL.startsWith("https://"),
});
