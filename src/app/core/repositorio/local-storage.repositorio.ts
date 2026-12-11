import { RepositorioColeccion } from './repositorio';

/**
 * Repositorio sobre localStorage con datos semilla y latencia simulada.
 * Claves versionadas (`biblioteca.v1.*`). Contenido ilegible → error, nunca se sobrescribe en silencio.
 */
export class LocalStorageRepositorio<T> implements RepositorioColeccion<T> {
  constructor(
    private readonly clave: string,
    private readonly semilla: () => readonly T[],
    private readonly latenciaMs = 0,
  ) {}

  async leer(): Promise<T[]> {
    await this.esperar();
    const crudo = localStorage.getItem(this.clave);
    if (crudo === null) {
      const inicial = [...this.semilla()];
      this.guardar(inicial);
      return inicial;
    }
    try {
      const valor: unknown = JSON.parse(crudo);
      if (!Array.isArray(valor)) throw new Error('no es una lista');
      return valor as T[];
    } catch {
      throw new Error(`Los datos guardados en "${this.clave}" están ilegibles.`);
    }
  }

  async escribir(items: readonly T[]): Promise<void> {
    await this.esperar();
    this.guardar(items);
  }

  private guardar(items: readonly T[]): void {
    try {
      localStorage.setItem(this.clave, JSON.stringify(items));
    } catch {
      throw new Error('No se pudo escribir en el almacenamiento del navegador.');
    }
  }

  private esperar(): Promise<void> {
    return this.latenciaMs > 0 ? new Promise((r) => setTimeout(r, this.latenciaMs)) : Promise.resolve();
  }
}
