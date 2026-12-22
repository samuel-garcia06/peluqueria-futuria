import type { MetadataRoute } from "next";
import { entorno } from "@/config/entorno";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = entorno().NEXT_PUBLIC_SITE_URL;
  const url = (ruta: string) => new URL(ruta, base).href;
  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/aviso-legal"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/privacidad"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/cookies"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
