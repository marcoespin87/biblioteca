import { TestBed } from '@angular/core/testing';
import { RELOJ, RelojFijo } from '../../core/reloj';
import { MemoriaRepositorio } from '../../core/repositorio/memoria.repositorio';
import { Prestamo, PRESTAMOS_REPO } from '../../prestamos/dominio/prestamo';
import { DatosLibro, Libro, LIBROS_REPO } from '../dominio/libro';
import { LibrosService } from '../dominio/libros.service';

export function datosLibro(cambios: Partial<DatosLibro> = {}): DatosLibro {
  return {
    titulo: 'Cien años de soledad',
    autor: 'Gabriel García Márquez',
    isbn: '9780307474728',
    categoria: 'Novela',
    anio: 1967,
    ejemplaresTotales: 3,
    ...cambios,
  };
}

export function libro(id: string, cambios: Partial<Libro> = {}): Libro {
  return { id, ...datosLibro({ isbn: `97800000000${id.padStart(2, '0')}` }), ...cambios };
}

export function prestamo(libroId: string, cambios: Partial<Prestamo> = {}): Prestamo {
  return {
    id: crypto.randomUUID(),
    libroId,
    socioId: 'soc-1',
    tituloLibro: 'Libro',
    nombreSocio: 'Socio',
    fechaPrestamo: '2026-12-01',
    fechaLimite: '2026-12-15',
    fechaDevolucion: null,
    estado: 'ACTIVO',
    ...cambios,
  };
}

export function crearEntorno(inicial: { libros?: Libro[]; prestamos?: Prestamo[]; hoy?: string } = {}) {
  const libros = new MemoriaRepositorio<Libro>(inicial.libros ?? []);
  const prestamos = new MemoriaRepositorio<Prestamo>(inicial.prestamos ?? []);
  const reloj = new RelojFijo(inicial.hoy ?? '2026-12-11');
  TestBed.configureTestingModule({
    providers: [
      { provide: LIBROS_REPO, useValue: libros },
      { provide: PRESTAMOS_REPO, useValue: prestamos },
      { provide: RELOJ, useValue: reloj },
    ],
  });
  return { libros, prestamos, reloj, servicio: TestBed.inject(LibrosService) };
}
