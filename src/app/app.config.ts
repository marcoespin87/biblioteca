import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { LIBROS_REPO, Libro } from './catalogo/dominio/libro';
import { SEMILLA_LIBROS } from './catalogo/dominio/semilla';
import { LocalStorageRepositorio } from './core/repositorio/local-storage.repositorio';
import { Prestamo, PRESTAMOS_REPO } from './prestamos/dominio/prestamo';
import { routes } from './app.routes';

const LATENCIA_MS = 120; // simula una API; se quita al reemplazar por HttpClient

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    {
      provide: LIBROS_REPO,
      useFactory: () => new LocalStorageRepositorio<Libro>('biblioteca.v1.libros', () => SEMILLA_LIBROS, LATENCIA_MS),
    },
    {
      provide: PRESTAMOS_REPO,
      useFactory: () => new LocalStorageRepositorio<Prestamo>('biblioteca.v1.prestamos', () => [], LATENCIA_MS),
    },
  ],
};
