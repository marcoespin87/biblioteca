import { Injectable, inject, signal } from '@angular/core';
import { anioDe } from '../../core/fecha';
import { RELOJ } from '../../core/reloj';
import { fallo, mensajeDe, Resultado } from '../../core/resultado';
import { PRESTAMOS_REPO, sinDevolverDeLibro } from '../../prestamos/dominio/prestamo';
import { conStock, DatosLibro, hayErrores, Libro, LIBROS_REPO, LibroConStock, normalizarIsbn, validarLibro } from './libro';

@Injectable({ providedIn: 'root' })
export class LibrosService {
  private readonly repo = inject(LIBROS_REPO);
  private readonly prestamosRepo = inject(PRESTAMOS_REPO);
  private readonly reloj = inject(RELOJ);

  private readonly _libros = signal<LibroConStock[]>([]);
  readonly libros = this._libros.asReadonly();

  async cargar(): Promise<void> {
    const [libros, prestamos] = await Promise.all([this.repo.leer(), this.prestamosRepo.leer()]);
    this._libros.set(conStock(libros, prestamos));
  }

  async registrar(datos: DatosLibro): Promise<Resultado<LibroConStock>> {
    try {
      const libros = await this.repo.leer();
      const limpios = this.limpiar(datos);
      const errores: Record<string, string> = { ...validarLibro(limpios, anioDe(this.reloj.hoy())) };
      if (libros.some((l) => l.isbn === limpios.isbn)) errores['isbn'] = 'Ya existe un libro con ese ISBN.';
      if (hayErrores(errores)) return fallo('Revisa los campos marcados.', errores);

      const nuevo: Libro = { id: crypto.randomUUID(), ...limpios };
      await this.escribir([...libros, nuevo]);
      return { ok: true, valor: this._libros().find((l) => l.id === nuevo.id) as LibroConStock };
    } catch (error) {
      return fallo(`No se pudo guardar el cambio: ${mensajeDe(error)}`);
    }
  }

  async editar(id: string, datos: DatosLibro): Promise<Resultado<LibroConStock>> {
    try {
      const [libros, prestamos] = await Promise.all([this.repo.leer(), this.prestamosRepo.leer()]);
      if (!libros.some((l) => l.id === id)) return fallo('El libro no existe.');
      const limpios = this.limpiar(datos);
      const errores: Record<string, string> = { ...validarLibro(limpios, anioDe(this.reloj.hoy())) };
      if (libros.some((l) => l.id !== id && l.isbn === limpios.isbn)) errores['isbn'] = 'Ya existe otro libro con ese ISBN.';
      const sinDevolver = sinDevolverDeLibro(prestamos, id);
      if (!errores['ejemplaresTotales'] && limpios.ejemplaresTotales < sinDevolver) {
        errores['ejemplaresTotales'] = `No puede ser menor que los ${sinDevolver} préstamos sin devolver.`;
      }
      if (hayErrores(errores)) return fallo('Revisa los campos marcados.', errores);

      await this.escribir(libros.map((l) => (l.id === id ? { id, ...limpios } : l)));
      return { ok: true, valor: this._libros().find((l) => l.id === id) as LibroConStock };
    } catch (error) {
      return fallo(`No se pudo guardar el cambio: ${mensajeDe(error)}`);
    }
  }

  async eliminar(id: string): Promise<Resultado<void>> {
    try {
      const [libros, prestamos] = await Promise.all([this.repo.leer(), this.prestamosRepo.leer()]);
      if (!libros.some((l) => l.id === id)) return fallo('El libro no existe.');
      const sinDevolver = sinDevolverDeLibro(prestamos, id);
      if (sinDevolver > 0) return fallo(`No se puede eliminar: tiene ${sinDevolver} préstamos sin devolver.`);
      await this.escribir(libros.filter((l) => l.id !== id));
      return { ok: true, valor: undefined };
    } catch (error) {
      return fallo(`No se pudo guardar el cambio: ${mensajeDe(error)}`);
    }
  }

  /** Escribe la colección y recién entonces refresca la vista: si falla, nada cambia. */
  private async escribir(libros: readonly Libro[]): Promise<void> {
    await this.repo.escribir(libros);
    const prestamos = await this.prestamosRepo.leer();
    this._libros.set(conStock(libros, prestamos));
  }

  private limpiar(datos: DatosLibro): DatosLibro {
    return {
      ...datos,
      titulo: datos.titulo.trim(),
      autor: datos.autor.trim(),
      categoria: datos.categoria.trim(),
      isbn: normalizarIsbn(datos.isbn),
    };
  }
}
