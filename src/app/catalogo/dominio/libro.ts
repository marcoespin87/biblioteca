import { InjectionToken } from '@angular/core';
import { RepositorioColeccion } from '../../core/repositorio/repositorio';
import { Prestamo } from '../../prestamos/dominio/prestamo';

export interface DatosLibro {
  titulo: string;
  autor: string;
  isbn: string;
  categoria: string;
  anio: number;
  ejemplaresTotales: number;
}

/** Modelo persistido: no incluye `disponibles` (derivado, P5). */
export interface Libro extends DatosLibro {
  id: string;
}

export interface LibroConStock extends Libro {
  disponibles: number;
}

export type ErroresLibro = Partial<Record<keyof DatosLibro, string>>;

export const LIBROS_REPO = new InjectionToken<RepositorioColeccion<Libro>>('LIBROS_REPO');

export function normalizarIsbn(_isbn: string): string {
  throw new Error('no implementado');
}

export function validarLibro(_datos: DatosLibro, _anioActual: number): ErroresLibro {
  throw new Error('no implementado');
}

export function conStock(_libros: readonly Libro[], _prestamos: readonly Prestamo[]): LibroConStock[] {
  throw new Error('no implementado');
}
