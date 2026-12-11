import { LibroConStock } from './libro';
import { categoriasDe, FILTRO_VACIO, filtrarLibros } from './busqueda';
import { libro } from '../pruebas/entorno';

const conStock = (id: string, disponibles: number, cambios: Partial<LibroConStock> = {}): LibroConStock => ({
  ...libro(id),
  disponibles,
  ...cambios,
});

const catalogo: LibroConStock[] = [
  conStock('1', 2, { titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', categoria: 'Novela', isbn: '9780307474728' }),
  conStock('2', 0, { titulo: 'Cosmos', autor: 'Carl Sagan', categoria: 'Ciencia', isbn: '9780345539434' }),
  conStock('3', 1, { titulo: 'Breve historia del tiempo', autor: 'Stephen Hawking', categoria: 'Ciencia', isbn: '9780553380163' }),
  conStock('4', 3, { titulo: 'El amor en los tiempos del cólera', autor: 'Gabriel García Márquez', categoria: 'Novela', isbn: '9780307387264' }),
];

const ids = (libros: LibroConStock[]) => libros.map((l) => l.id);

describe('Búsqueda y filtros del catálogo', () => {
  it('CA-05 busca por texto sin distinguir mayúsculas ni acentos, en título, autor e ISBN', () => {
    expect(ids(filtrarLibros(catalogo, { ...FILTRO_VACIO, texto: 'garcia marquez' }))).toEqual(['1', '4']);
    expect(ids(filtrarLibros(catalogo, { ...FILTRO_VACIO, texto: 'COLERA' }))).toEqual(['4']);
    expect(ids(filtrarLibros(catalogo, { ...FILTRO_VACIO, texto: 'sagan' }))).toEqual(['2']);
    expect(ids(filtrarLibros(catalogo, { ...FILTRO_VACIO, texto: '9780553380163' }))).toEqual(['3']);
    expect(ids(filtrarLibros(catalogo, { ...FILTRO_VACIO, texto: '  breve  ' }))).toEqual(['3']);
    expect(filtrarLibros(catalogo, { ...FILTRO_VACIO, texto: 'zzzz' })).toEqual([]);
  });

  it('CA-06 combina texto, categoría y solo disponibles', () => {
    expect(ids(filtrarLibros(catalogo, { ...FILTRO_VACIO, categoria: 'Ciencia' }))).toEqual(['2', '3']);
    expect(ids(filtrarLibros(catalogo, { ...FILTRO_VACIO, soloDisponibles: true }))).toEqual(['1', '3', '4']);
    expect(ids(filtrarLibros(catalogo, { texto: '', categoria: 'Ciencia', soloDisponibles: true }))).toEqual(['3']);
    expect(ids(filtrarLibros(catalogo, { texto: 'garcia', categoria: 'Novela', soloDisponibles: true }))).toEqual(['1', '4']);
    expect(filtrarLibros(catalogo, { texto: 'cosmos', categoria: 'Ciencia', soloDisponibles: true })).toEqual([]);
    expect(ids(filtrarLibros(catalogo, FILTRO_VACIO))).toEqual(['1', '2', '3', '4']);
  });

  it('lista las categorías existentes sin repetir y ordenadas', () => {
    expect(categoriasDe(catalogo)).toEqual(['Ciencia', 'Novela']);
  });
});
