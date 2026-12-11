import { RepositorioColeccion } from './repositorio';

/** Repositorio en memoria con fallo inyectable, para pruebas. */
export class MemoriaRepositorio<T> implements RepositorioColeccion<T> {
  fallarEscritura = false;
  fallarLectura = false;
  private datos: T[];

  constructor(inicial: readonly T[] = []) {
    this.datos = structuredClone([...inicial]);
  }

  async leer(): Promise<T[]> {
    if (this.fallarLectura) throw new Error('Fallo de lectura simulado');
    return structuredClone(this.datos);
  }

  async escribir(items: readonly T[]): Promise<void> {
    if (this.fallarEscritura) throw new Error('Fallo de escritura simulado');
    this.datos = structuredClone([...items]);
  }
}
