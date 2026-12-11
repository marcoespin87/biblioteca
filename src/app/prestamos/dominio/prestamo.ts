import { InjectionToken } from '@angular/core';
import { RepositorioColeccion } from '../../core/repositorio/repositorio';

/** Modelo persistido de un préstamo. `VENCIDO` nunca se guarda: se deriva (P5, spec-prestamos). */
export interface Prestamo {
  id: string;
  libroId: string;
  socioId: string;
  tituloLibro: string;
  nombreSocio: string;
  fechaPrestamo: string;
  fechaLimite: string;
  fechaDevolucion: string | null;
  estado: 'ACTIVO' | 'DEVUELTO';
}

export const PRESTAMOS_REPO = new InjectionToken<RepositorioColeccion<Prestamo>>('PRESTAMOS_REPO');

/** Préstamos sin devolver (estado persistido ACTIVO, vencidos incluidos). */
export function sinDevolverDeLibro(prestamos: readonly Prestamo[], libroId: string): number {
  return prestamos.filter((p) => p.libroId === libroId && p.estado === 'ACTIVO').length;
}
