import { TestBed } from '@angular/core/testing';
import { LocalStorageRepositorio } from '../../core/repositorio/local-storage.repositorio';
import { MemoriaRepositorio } from '../../core/repositorio/memoria.repositorio';
import { Prestamo, PRESTAMOS_REPO } from '../../prestamos/dominio/prestamo';
import { Libro, LIBROS_REPO } from './libro';
import { LibrosService } from './libros.service';
import { SEMILLA_LIBROS } from './semilla';
import { crearEntorno, datosLibro, libro } from '../pruebas/entorno';

describe('LibrosService · registro y consulta', () => {
  it('CA-01 semilla: carga al menos 8 libros en 3 categorías y un segundo inicio no duplica', async () => {
    const repo = new LocalStorageRepositorio<Libro>(`prueba.${crypto.randomUUID()}`, () => SEMILLA_LIBROS);
    TestBed.configureTestingModule({
      providers: [
        { provide: LIBROS_REPO, useValue: repo },
        { provide: PRESTAMOS_REPO, useValue: new MemoriaRepositorio<Prestamo>() },
      ],
    });
    const servicio = TestBed.inject(LibrosService);
    await servicio.cargar();
    const cantidad = servicio.libros().length;
    expect(cantidad).toBeGreaterThanOrEqual(8);
    expect(new Set(servicio.libros().map((l) => l.categoria)).size).toBeGreaterThanOrEqual(3);
    expect(servicio.libros().every((l) => l.disponibles === l.ejemplaresTotales)).toBe(true);
    await servicio.cargar();
    expect(servicio.libros().length).toBe(cantidad);
    expect((await repo.leer()).length).toBe(cantidad);
  });

  it('CA-02 registra un libro válido: aparece con disponibles igual a totales', async () => {
    const { servicio, libros } = crearEntorno();
    const r = await servicio.registrar(datosLibro({ ejemplaresTotales: 4 }));
    expect(r.ok).toBe(true);
    expect(servicio.libros()).toHaveLength(1);
    expect(servicio.libros()[0]).toMatchObject({ titulo: 'Cien años de soledad', ejemplaresTotales: 4, disponibles: 4 });
    expect(await libros.leer()).toHaveLength(1);
    expect(Object.keys((await libros.leer())[0] as object)).not.toContain('disponibles');
  });

  it('CA-03 rechaza un ISBN repetido aunque cambien guiones o espacios', async () => {
    const { servicio, libros } = crearEntorno({ libros: [libro('1', { isbn: '9780306406157' })] });
    await servicio.cargar();
    for (const isbn of ['978-0-306-40615-7', '978 0 306 40615 7', '9780306406157']) {
      const r = await servicio.registrar(datosLibro({ isbn }));
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errores?.['isbn']).toBeTruthy();
    }
    expect(await libros.leer()).toHaveLength(1);
    expect(servicio.libros()).toHaveLength(1);
  });

  it('CA-11 si el repositorio rechaza la escritura informa el error y no cambia nada', async () => {
    const { servicio, libros } = crearEntorno({ libros: [libro('1')] });
    await servicio.cargar();
    libros.fallarEscritura = true;
    const r = await servicio.registrar(datosLibro({ isbn: '9780306406157' }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.mensaje).toContain('No se pudo guardar');
    expect(servicio.libros()).toHaveLength(1);
    libros.fallarEscritura = false;
    expect(await libros.leer()).toHaveLength(1);
  });
});

describe('LibrosService · orden por defecto', () => {
  it('CA-01 la lista se ordena por título ascendente (sin distinguir acentos ni mayúsculas)', async () => {
    const { servicio } = crearEntorno({
      libros: [libro('1', { titulo: 'Zorro', isbn: '9780000000011' }), libro('2', { titulo: 'árbol', isbn: '9780000000022' })],
    });
    await servicio.cargar();
    await servicio.registrar(datosLibro({ titulo: 'Mar', isbn: '9780306406157' }));
    expect(servicio.libros().map((l) => l.titulo)).toEqual(['árbol', 'Mar', 'Zorro']);
  });
});
