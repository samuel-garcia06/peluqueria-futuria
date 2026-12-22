import type { MetadataRoute } from "next";
import { entorno } from "@/config/entorno";

// Las zonas privadas y la API no aportan nada a los buscadores. Esto NO las protege:
// la protección está en cada página y en la base de datos.
export default function robots(): MetadataRoute.Robots {
  const base = entorno().NEXT_PUBLIC_SITE_URL;
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/cuenta", "/admin", "/api/", "/entrar"] },
    sitemap: new URL("/sitemap.xml", base).href,
  };
}
