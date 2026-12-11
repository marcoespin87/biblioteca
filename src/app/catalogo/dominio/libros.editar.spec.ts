import { crearEntorno, datosLibro, libro, prestamo } from '../pruebas/entorno';

describe('LibrosService · edición y eliminación', () => {
  it('CA-08 no permite bajar los totales por debajo de los préstamos sin devolver; igual al número sí', async () => {
    const { servicio } = crearEntorno({
      libros: [libro('1', { ejemplaresTotales: 5 })],
      prestamos: [prestamo('1'), prestamo('1'), prestamo('1', { estado: 'DEVUELTO', fechaDevolucion: '2026-12-05' })],
    });
    await servicio.cargar();
    expect(servicio.libros()[0]?.disponibles).toBe(3);

    const rechazado = await servicio.editar('1', datosLibro({ isbn: '9780000000001', ejemplaresTotales: 1 }));
    expect(rechazado.ok).toBe(false);
    if (!rechazado.ok) expect(rechazado.errores?.['ejemplaresTotales']).toBeTruthy();
    expect(servicio.libros()[0]?.ejemplaresTotales).toBe(5);

    const aceptado = await servicio.editar('1', datosLibro({ isbn: '9780000000001', ejemplaresTotales: 2 }));
    expect(aceptado.ok).toBe(true);
    const editado = servicio.libros()[0];
    expect(editado).toMatchObject({ id: '1', ejemplaresTotales: 2, disponibles: 0 });
    expect(editado!.disponibles).toBeGreaterThanOrEqual(0);
    expect(editado!.disponibles).toBeLessThanOrEqual(editado!.ejemplaresTotales);
  });

  it('CA-08 editar con el ISBN de otro libro se rechaza; con el propio ISBN se acepta', async () => {
    const { servicio } = crearEntorno({ libros: [libro('1'), libro('2')] });
    await servicio.cargar();
    const otro = servicio.libros().find((l) => l.id === '2')!.isbn;
    const choque = await servicio.editar('1', datosLibro({ isbn: otro }));
    expect(choque.ok).toBe(false);
    const propio = await servicio.editar('1', datosLibro({ isbn: servicio.libros().find((l) => l.id === '1')!.isbn, titulo: 'Nuevo título' }));
    expect(propio.ok).toBe(true);
    expect(servicio.libros().find((l) => l.id === '1')?.titulo).toBe('Nuevo título');
  });

  it('CA-09 elimina un libro sin préstamos sin devolver (aunque tenga devueltos)', async () => {
    const { servicio, libros } = crearEntorno({
      libros: [libro('1'), libro('2')],
      prestamos: [prestamo('1', { estado: 'DEVUELTO', fechaDevolucion: '2026-12-05' })],
    });
    await servicio.cargar();
    const r = await servicio.eliminar('1');
    expect(r.ok).toBe(true);
    expect(servicio.libros().map((l) => l.id)).toEqual(['2']);
    expect((await libros.leer()).map((l) => l.id)).toEqual(['2']);
  });

  it('CA-10 bloquea eliminar un libro con al menos un préstamo sin devolver', async () => {
    const { servicio, libros } = crearEntorno({ libros: [libro('1')], prestamos: [prestamo('1')] });
    await servicio.cargar();
    const r = await servicio.eliminar('1');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.mensaje).toContain('préstamos sin devolver');
    expect(servicio.libros()).toHaveLength(1);
    expect(await libros.leer()).toHaveLength(1);
  });

  it('eliminar un libro inexistente informa que no existe', async () => {
    const { servicio } = crearEntorno();
    const r = await servicio.eliminar('nada');
    expect(r.ok).toBe(false);
  });
});
