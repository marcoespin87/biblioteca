import { LocalStorageRepositorio } from './local-storage.repositorio';

describe('LocalStorageRepositorio', () => {
  it('CA-11 (modo de falla) con contenido ilegible informa el error y no lo sobrescribe', async () => {
    const clave = `prueba.${crypto.randomUUID()}`;
    localStorage.setItem(clave, '{no es json');
    const repo = new LocalStorageRepositorio<number>(clave, () => [1, 2, 3]);
    await expect(repo.leer()).rejects.toThrow('ilegibles');
    expect(localStorage.getItem(clave)).toBe('{no es json');
    localStorage.removeItem(clave);
  });

  it('CA-01 sin datos guardados escribe la semilla una sola vez', async () => {
    const clave = `prueba.${crypto.randomUUID()}`;
    const repo = new LocalStorageRepositorio<number>(clave, () => [1, 2, 3]);
    expect(await repo.leer()).toEqual([1, 2, 3]);
    await repo.escribir([9]);
    expect(await repo.leer()).toEqual([9]);
    localStorage.removeItem(clave);
  });
});
