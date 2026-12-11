/** Fechas a nivel de día como texto ISO `AAAA-MM-DD` (se comparan como texto). */
export function sumarDias(iso: string, dias: number): string {
  const [anio, mes, dia] = iso.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio ?? 0, (mes ?? 1) - 1, (dia ?? 1) + dias));
  return fecha.toISOString().slice(0, 10);
}

export function anioDe(iso: string): number {
  return Number(iso.slice(0, 4));
}
