import { LibroConStock } from './libro';

export interface FiltroLibros {
  texto: string;
  categoria: string | null;
  soloDisponibles: boolean;
}

export const FILTRO_VACIO: FiltroLibros = { texto: '', categoria: null, soloDisponibles: false };

/** Minúsculas, sin acentos y sin espacios en los extremos. */
export function normalizarTexto(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function filtrarLibros(libros: readonly LibroConStock[], filtro: FiltroLibros): LibroConStock[] {
  const texto = normalizarTexto(filtro.texto);
  return libros.filter((l) => {
    if (filtro.categoria !== null && l.categoria !== filtro.categoria) return false;
    if (filtro.soloDisponibles && l.disponibles < 1) return false;
    if (texto === '') return true;
    return [l.titulo, l.autor, l.isbn].some((campo) => normalizarTexto(campo).includes(texto));
  });
}

export function categoriasDe(libros: readonly LibroConStock[]): string[] {
  return [...new Set(libros.map((l) => l.categoria))].sort((a, b) => a.localeCompare(b, 'es'));
}
