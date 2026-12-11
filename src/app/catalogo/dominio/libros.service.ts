import { Injectable, signal } from '@angular/core';
import { Resultado } from '../../core/resultado';
import { DatosLibro, LibroConStock } from './libro';

@Injectable({ providedIn: 'root' })
export class LibrosService {
  private readonly _libros = signal<LibroConStock[]>([]);
  readonly libros = this._libros.asReadonly();

  async cargar(): Promise<void> {
    throw new Error('no implementado');
  }

  async registrar(_datos: DatosLibro): Promise<Resultado<LibroConStock>> {
    throw new Error('no implementado');
  }
}
