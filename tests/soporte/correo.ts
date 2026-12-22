// Lee en Mailpit (el buzón del Supabase local) el último correo de un tipo enviado a una
// dirección y devuelve el enlace a /auth/confirmar que contiene.
type Mensaje = { ID: string };
export type TipoEnlace = "email" | "recovery";

export async function enlaceDelCorreo(
  buzon: string,
  email: string,
  tipo: TipoEnlace = "email",
): Promise<URL> {
  for (let intento = 0; intento < 60; intento++) {
    const busqueda = await fetch(
      `${buzon}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`,
    );
    const { messages } = (await busqueda.json()) as { messages: Mensaje[] };
    for (const { ID } of messages) {
      const { HTML } = (await (await fetch(`${buzon}/api/v1/message/${ID}`)).json()) as {
        HTML: string;
      };
      const href = /href="([^"]*\/auth\/confirmar[^"]*)"/.exec(HTML)?.[1]?.replaceAll("&amp;", "&");
      if (href && new URL(href).searchParams.get("type") === tipo) return new URL(href);
    }
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error(`No ha llegado ningún correo de tipo ${tipo} a ${email}`);
}
