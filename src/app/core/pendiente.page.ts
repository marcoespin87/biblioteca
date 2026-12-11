import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Marcador de las pantallas que se construyen en fases posteriores del plan. */
@Component({
  selector: 'app-pendiente',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<p class="vacio">Esta pantalla se construye en una fase posterior.</p>',
})
export class PendientePage {}
