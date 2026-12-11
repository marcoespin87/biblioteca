import { InjectionToken } from '@angular/core';

/** P6: única fuente de la fecha actual (a nivel de día, `AAAA-MM-DD`). */
export interface Reloj {
  hoy(): string;
}

export function relojSistema(): Reloj {
  return {
    hoy: () => {
      const ahora = new Date();
      const dos = (n: number) => String(n).padStart(2, '0');
      return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
    },
  };
}

/** Reloj controlable para pruebas. */
export class RelojFijo implements Reloj {
  constructor(private fecha: string) {}
  hoy(): string {
    return this.fecha;
  }
  fijar(fecha: string): void {
    this.fecha = fecha;
  }
}

export const RELOJ = new InjectionToken<Reloj>('RELOJ', { providedIn: 'root', factory: relojSistema });
