// Registro de errores técnicos para quien mantiene la web. Nunca datos personales: solo la
// operación y los códigos. El campo `details` de Postgres se descarta a propósito porque
// puede incluir valores de la fila (nombres, teléfonos).
type DetalleError = { code?: string | undefined; message?: string | undefined };

export function registrarError(operacion: string, error: DetalleError) {
  console.error(
    JSON.stringify({
      nivel: "error",
      operacion,
      codigo: error.code ?? null,
      mensaje: error.message?.slice(0, 200) ?? null,
    }),
  );
}
