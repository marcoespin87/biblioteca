import { Libro } from './libro';

const l = (n: number, titulo: string, autor: string, isbn: string, categoria: string, anio: number, total: number): Libro => ({
  id: `lib-${n}`,
  titulo,
  autor,
  isbn,
  categoria,
  anio,
  ejemplaresTotales: total,
});

/** Catálogo inicial de demostración (datos sintéticos, 10 títulos en 4 categorías). */
export const SEMILLA_LIBROS: readonly Libro[] = [
  l(1, 'Cien años de soledad', 'Gabriel García Márquez', '9780307474728', 'Novela', 1967, 3),
  l(2, 'Rayuela', 'Julio Cortázar', '9788437604572', 'Novela', 1963, 2),
  l(3, 'Pedro Páramo', 'Juan Rulfo', '9788437604893', 'Novela', 1955, 1),
  l(4, 'Cosmos', 'Carl Sagan', '9780345539434', 'Ciencia', 1980, 2),
  l(5, 'Breve historia del tiempo', 'Stephen Hawking', '9780553380163', 'Ciencia', 1988, 3),
  l(6, 'El gen egoísta', 'Richard Dawkins', '9780198788607', 'Ciencia', 1976, 1),
  l(7, 'Sapiens', 'Yuval Noah Harari', '9780062316097', 'Historia', 2011, 4),
  l(8, 'Armas, gérmenes y acero', 'Jared Diamond', '9780393354324', 'Historia', 1997, 2),
  l(9, 'Código limpio', 'Robert C. Martin', '9780132350884', 'Informática', 2008, 3),
  l(10, 'Patrones de diseño', 'Erich Gamma', '9780201633610', 'Informática', 1994, 2),
];
