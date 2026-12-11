/**
 * P4: único punto de contacto con el almacenamiento. Escritura de la colección completa (atómica).
 * Reemplazable por una API REST (HttpClient / httpResource) sin tocar el dominio.
 */
export interface RepositorioColeccion<T> {
  leer(): Promise<T[]>;
  escribir(items: readonly T[]): Promise<void>;
}
