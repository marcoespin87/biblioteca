import { datosLibro } from '../pruebas/entorno';
import { validarLibro } from './libro';

const ANIO = 2026;
const campos = (cambios: Parameters<typeof datosLibro>[0]) => Object.keys(validarLibro(datosLibro(cambios), ANIO));

describe('CA-04 límites de validación de libro', () => {
  it('un libro válido no tiene errores', () => {
    expect(validarLibro(datosLibro(), ANIO)).toEqual({});
  });

  it('título y autor: vacío rechazado, 1 y 200 caracteres aceptados, 201 rechazado', () => {
    expect(campos({ titulo: '' })).toContain('titulo');
    expect(campos({ titulo: '   ' })).toContain('titulo');
    expect(campos({ titulo: 'a' })).not.toContain('titulo');
    expect(campos({ titulo: 'a'.repeat(200) })).not.toContain('titulo');
    expect(campos({ titulo: 'a'.repeat(201) })).toContain('titulo');
    expect(campos({ autor: '' })).toContain('autor');
    expect(campos({ autor: 'a'.repeat(201) })).toContain('autor');
  });

  it('categoría: 1 a 60 caracteres', () => {
    expect(campos({ categoria: '' })).toContain('categoria');
    expect(campos({ categoria: 'a'.repeat(60) })).not.toContain('categoria');
    expect(campos({ categoria: 'a'.repeat(61) })).toContain('categoria');
  });

  it('año: 999 y año actual + 1 rechazados; 1000 y año actual aceptados; no entero rechazado', () => {
    expect(campos({ anio: 999 })).toContain('anio');
    expect(campos({ anio: ANIO + 1 })).toContain('anio');
    expect(campos({ anio: 1000 })).not.toContain('anio');
    expect(campos({ anio: ANIO })).not.toContain('anio');
    expect(campos({ anio: 2000.5 })).toContain('anio');
    expect(campos({ anio: Number.NaN })).toContain('anio');
  });

  it('ejemplares totales: 0 y 1000 rechazados; 1 y 999 aceptados; no entero rechazado', () => {
    expect(campos({ ejemplaresTotales: 0 })).toContain('ejemplaresTotales');
    expect(campos({ ejemplaresTotales: 1000 })).toContain('ejemplaresTotales');
    expect(campos({ ejemplaresTotales: 1 })).not.toContain('ejemplaresTotales');
    expect(campos({ ejemplaresTotales: 999 })).not.toContain('ejemplaresTotales');
    expect(campos({ ejemplaresTotales: 2.5 })).toContain('ejemplaresTotales');
  });

  it('ISBN: 9 y 14 caracteres rechazados; 10 y 13 aceptados; con guiones se normaliza; X solo al final del ISBN-10', () => {
    expect(campos({ isbn: '123456789' })).toContain('isbn');
    expect(campos({ isbn: '12345678901234' })).toContain('isbn');
    expect(campos({ isbn: '0306406152' })).not.toContain('isbn');
    expect(campos({ isbn: '978-0-306-40615-7' })).not.toContain('isbn');
    expect(campos({ isbn: '080442957X' })).not.toContain('isbn');
    expect(campos({ isbn: '08044295X7' })).toContain('isbn');
    expect(campos({ isbn: '97803064061AB' })).toContain('isbn');
  });
});
