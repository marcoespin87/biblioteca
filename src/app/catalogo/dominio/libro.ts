import { InjectionToken } from '@angular/core';
import { RepositorioColeccion } from '../../core/repositorio/repositorio';
import { Prestamo, sinDevolverDeLibro } from '../../prestamos/dominio/prestamo';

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

/** ISBN comparable: sin guiones ni espacios y en mayúsculas. */
export function normalizarIsbn(isbn: string): string {
  return isbn.replace(/[\s-]/g, '').toUpperCase();
}

function longitudValida(texto: string, max: number): boolean {
  const largo = texto.trim().length;
  return largo >= 1 && largo <= max;
}

function enteroEnRango(valor: number, min: number, max: number): boolean {
  return Number.isInteger(valor) && valor >= min && valor <= max;
}

/** Límites de spec-catalogo-libros (§Límites y defaults). */
export function validarLibro(datos: DatosLibro, anioActual: number): ErroresLibro {
  const errores: ErroresLibro = {};
  if (!longitudValida(datos.titulo, 200)) errores.titulo = 'El título es obligatorio (máximo 200 caracteres).';
  if (!longitudValida(datos.autor, 200)) errores.autor = 'El autor es obligatorio (máximo 200 caracteres).';
  if (!longitudValida(datos.categoria, 60)) errores.categoria = 'La categoría es obligatoria (máximo 60 caracteres).';
  const isbn = normalizarIsbn(datos.isbn);
  if (!/^(\d{9}[\dX]|\d{13})$/.test(isbn)) errores.isbn = 'El ISBN debe tener 10 o 13 caracteres (dígitos; X final solo en ISBN-10).';
  if (!enteroEnRango(datos.anio, 1000, anioActual)) errores.anio = `El año debe ser un entero entre 1000 y ${anioActual}.`;
  if (!enteroEnRango(datos.ejemplaresTotales, 1, 999)) errores.ejemplaresTotales = 'Los ejemplares deben ser un entero entre 1 y 999.';
  return errores;
}

export function hayErrores(errores: object): boolean {
  return Object.keys(errores).length > 0;
}

/**
 * Ejemplares disponibles = totales − préstamos sin devolver (nunca se persiste, P5).
 * Orden por defecto: título ascendente (spec-catalogo-libros §Límites y defaults).
 */
export function conStock(libros: readonly Libro[], prestamos: readonly Prestamo[]): LibroConStock[] {
  return libros
    .map((l) => ({ ...l, disponibles: l.ejemplaresTotales - sinDevolverDeLibro(prestamos, l.id) }))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' }));
}
