import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { anioDe } from '../../core/fecha';
import { RELOJ } from '../../core/reloj';
import { categoriasDe, FILTRO_VACIO, filtrarLibros } from '../dominio/busqueda';
import { DatosLibro, LibroConStock } from '../dominio/libro';
import { LibrosService } from '../dominio/libros.service';

@Component({
  selector: 'app-libros',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  template: `
    <h2>Libros</h2>

    @if (aviso(); as mensaje) {
      <p class="aviso" role="alert">{{ mensaje }}</p>
    }

    <section class="tarjeta" aria-label="Búsqueda y filtros">
      <div class="rejilla">
        <label>
          Buscar
          <input type="search" placeholder="Título, autor o ISBN" [value]="texto()" (input)="texto.set(valorDe($event))" />
        </label>
        <label>
          Categoría
          <select [value]="categoria() ?? ''" (change)="categoria.set(valorDe($event) || null)">
            <option value="">Todas</option>
            @for (c of categorias(); track c) {
              <option [value]="c">{{ c }}</option>
            }
          </select>
        </label>
        <label>
          <span>
            <input type="checkbox" [checked]="soloDisponibles()" (change)="soloDisponibles.set(marcado($event))" />
            Solo con ejemplares disponibles
          </span>
        </label>
        <button type="button" class="primario" (click)="nuevo()">Nuevo libro</button>
      </div>
    </section>

    @if (formularioAbierto()) {
      <section class="tarjeta" aria-label="Formulario de libro">
        <h3>{{ editandoId() ? 'Editar libro' : 'Nuevo libro' }}</h3>
        <form [formGroup]="form" (ngSubmit)="guardar()">
          <div class="rejilla">
            <label>
              Título
              <input formControlName="titulo" />
              @if (errores()['titulo']; as e) { <span class="error" role="alert">{{ e }}</span> }
            </label>
            <label>
              Autor
              <input formControlName="autor" />
              @if (errores()['autor']; as e) { <span class="error" role="alert">{{ e }}</span> }
            </label>
            <label>
              ISBN
              <input formControlName="isbn" />
              @if (errores()['isbn']; as e) { <span class="error" role="alert">{{ e }}</span> }
            </label>
            <label>
              Categoría
              <input formControlName="categoria" list="categorias-existentes" />
              @if (errores()['categoria']; as e) { <span class="error" role="alert">{{ e }}</span> }
            </label>
            <label>
              Año
              <input type="number" formControlName="anio" />
              @if (errores()['anio']; as e) { <span class="error" role="alert">{{ e }}</span> }
            </label>
            <label>
              Ejemplares totales
              <input type="number" formControlName="ejemplaresTotales" />
              @if (errores()['ejemplaresTotales']; as e) { <span class="error" role="alert">{{ e }}</span> }
            </label>
          </div>
          <datalist id="categorias-existentes">
            @for (c of categorias(); track c) {
              <option [value]="c"></option>
            }
          </datalist>
          <p>
            <button type="submit" class="primario" [disabled]="guardando()">Guardar</button>
            <button type="button" (click)="cancelar()">Cancelar</button>
          </p>
        </form>
      </section>
    }

    <section class="tarjeta" aria-label="Listado de libros">
      @if (cargando()) {
        <p class="vacio">Cargando…</p>
      } @else if (todos().length === 0) {
        <p class="vacio">El catálogo está vacío. Registra el primer libro.</p>
      } @else if (visibles().length === 0) {
        <p class="vacio">Sin resultados para el filtro aplicado.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th scope="col">Título</th>
              <th scope="col">Autor</th>
              <th scope="col">ISBN</th>
              <th scope="col">Categoría</th>
              <th scope="col">Año</th>
              <th scope="col">Totales</th>
              <th scope="col">Disponibles</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (libro of visibles(); track libro.id) {
              <tr>
                <td>{{ libro.titulo }}</td>
                <td>{{ libro.autor }}</td>
                <td>{{ libro.isbn }}</td>
                <td>{{ libro.categoria }}</td>
                <td>{{ libro.anio }}</td>
                <td>{{ libro.ejemplaresTotales }}</td>
                <td [class.sin-stock]="libro.disponibles === 0">{{ libro.disponibles }}</td>
                <td>
                  <button type="button" (click)="editar(libro)">Editar</button>
                  <button type="button" class="peligro" (click)="eliminar(libro)">Eliminar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
})
export class LibrosPage {
  private readonly servicio = inject(LibrosService);
  private readonly reloj = inject(RELOJ);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly todos = this.servicio.libros;
  protected readonly texto = signal(FILTRO_VACIO.texto);
  protected readonly categoria = signal<string | null>(FILTRO_VACIO.categoria);
  protected readonly soloDisponibles = signal(FILTRO_VACIO.soloDisponibles);
  protected readonly visibles = computed(() =>
    filtrarLibros(this.todos(), { texto: this.texto(), categoria: this.categoria(), soloDisponibles: this.soloDisponibles() }),
  );
  protected readonly categorias = computed(() => categoriasDe(this.todos()));

  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly aviso = signal<string | null>(null);
  protected readonly errores = signal<Record<string, string>>({});
  protected readonly formularioAbierto = signal(false);
  protected readonly editandoId = signal<string | null>(null);

  protected readonly form = this.fb.group({
    titulo: this.fb.control(''),
    autor: this.fb.control(''),
    isbn: this.fb.control(''),
    categoria: this.fb.control(''),
    anio: this.fb.control(anioDe(this.reloj.hoy())),
    ejemplaresTotales: this.fb.control(1),
  });

  constructor() {
    void this.iniciar();
  }

  private async iniciar(): Promise<void> {
    try {
      await this.servicio.cargar();
    } catch (error) {
      this.aviso.set(error instanceof Error ? error.message : 'No se pudo cargar el catálogo.');
    } finally {
      this.cargando.set(false);
    }
  }

  protected nuevo(): void {
    this.editandoId.set(null);
    this.errores.set({});
    this.form.reset({ anio: anioDe(this.reloj.hoy()), ejemplaresTotales: 1 });
    this.formularioAbierto.set(true);
  }

  protected editar(libro: LibroConStock): void {
    this.editandoId.set(libro.id);
    this.errores.set({});
    this.form.reset({
      titulo: libro.titulo,
      autor: libro.autor,
      isbn: libro.isbn,
      categoria: libro.categoria,
      anio: libro.anio,
      ejemplaresTotales: libro.ejemplaresTotales,
    });
    this.formularioAbierto.set(true);
  }

  protected cancelar(): void {
    this.formularioAbierto.set(false);
    this.errores.set({});
  }

  protected async guardar(): Promise<void> {
    this.guardando.set(true);
    this.aviso.set(null);
    const datos: DatosLibro = this.form.getRawValue();
    const id = this.editandoId();
    const resultado = id ? await this.servicio.editar(id, datos) : await this.servicio.registrar(datos);
    this.guardando.set(false);
    if (resultado.ok) {
      this.formularioAbierto.set(false);
      this.errores.set({});
    } else {
      this.errores.set(resultado.errores ?? {});
      if (!resultado.errores) this.aviso.set(resultado.mensaje);
    }
  }

  protected async eliminar(libro: LibroConStock): Promise<void> {
    if (!window.confirm(`¿Eliminar "${libro.titulo}"?`)) return;
    this.aviso.set(null);
    const resultado = await this.servicio.eliminar(libro.id);
    if (!resultado.ok) this.aviso.set(resultado.mensaje);
  }

  protected valorDe(evento: Event): string {
    return (evento.target as HTMLInputElement | HTMLSelectElement).value;
  }

  protected marcado(evento: Event): boolean {
    return (evento.target as HTMLInputElement).checked;
  }
}
