import { describe, expect, it } from "vitest";
import { cabecerasSeguridad, politicaContenido } from "./cabeceras";

const publicada = { sitio: "https://web.example", supabase: "https://abc.supabase.co" };
const local = { sitio: "http://localhost:3000", supabase: "http://127.0.0.1:58621" };

describe("cabeceras de seguridad", () => {
  it("la web publicada no permite eval, marcos ajenos ni conexiones a otros sitios", () => {
    const csp = politicaContenido(publicada);
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("connect-src 'self' https://abc.supabase.co;");
    expect(csp).toContain("upgrade-insecure-requests");
  });

  it("HSTS solo con https: en local dejaría sin acceso a otros proyectos en localhost", () => {
    const claves = (o: typeof local) => cabecerasSeguridad(o).map((c) => c.key);
    expect(claves(publicada)).toContain("Strict-Transport-Security");
    expect(claves(local)).not.toContain("Strict-Transport-Security");
    expect(politicaContenido(local)).not.toContain("upgrade-insecure-requests");
  });
});
