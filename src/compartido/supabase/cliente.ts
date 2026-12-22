import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./tipos";

// Tipo común de los tres clientes. La capa de datos lo recibe como parámetro: así se puede
// probar con usuarios reales sin depender de las cookies de Next.js.
export type ClienteBD = SupabaseClient<Database>;
