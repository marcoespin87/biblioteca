import { LibroConStock } from './libro';

export interface FiltroLibros {
  texto: string;
  categoria: string | null;
  soloDisponibles: boolean;
}

export const FILTRO_VACIO: FiltroLibros = { texto: '', categoria: null, soloDisponibles: false };

export function normalizarTexto(_texto: string): string {
  throw new Error('no implementado');
}

export function filtrarLibros(_libros: readonly LibroConStock[], _filtro: FiltroLibros): LibroConStock[] {
  throw new Error('no implementado');
}

export function categoriasDe(_libros: readonly LibroConStock[]): string[] {
  throw new Error('no implementado');
}
