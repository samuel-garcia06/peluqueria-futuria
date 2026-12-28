import { afterEach, expect, it, vi } from "vitest";
import { opcionesCookies } from "./cookies";

afterEach(() => vi.unstubAllEnvs());

it("las cookies de sesión solo viajan por https en la web publicada", () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_prueba");
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "0x4AAAAAAAprueba");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://web.example");
  expect(opcionesCookies()).toEqual({ secure: true });
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
  expect(opcionesCookies()).toEqual({ secure: false });
});
