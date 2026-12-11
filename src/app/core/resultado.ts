/** Resultado de una operación de dominio: nunca lanza para reglas de negocio. */
export type Resultado<T, E = Record<string, string>> =
  | { ok: true; valor: T }
  | { ok: false; mensaje: string; errores?: E };

export function fallo<T>(mensaje: string, errores?: Record<string, string>): Resultado<T> {
  return errores ? { ok: false, mensaje, errores } : { ok: false, mensaje };
}

export function mensajeDe(error: unknown): string {
  return error instanceof Error && error.message ? error.message : 'Error desconocido';
}
