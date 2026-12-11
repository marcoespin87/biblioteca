# Patrón de un consumo HTTP — Clean Architecture simplificada

Adaptación del prompt de la PoC «API Consumer». Las 8 responsabilidades son fijas en todos los stacks; el ejemplo está
en JavaScript (ES modules + fetch) y `stacks.md` dice cómo se expresa en cada stack.

## 1. Insumo de referencia (ficticio: no usar sus valores)

```json
{
  "name": "consulta-cliente",
  "description": "Consulta de información de un cliente",
  "stack": "javascript",
  "baseUrl": "http://localhost:4500/bff",
  "endpoint": "/clientes/{idCliente}",
  "method": "GET",
  "headers": [
    { "name": "Authorization", "required": true, "sensitive": true },
    { "name": "Canal", "required": true, "value": "WEB" }
  ],
  "pathParams": [{ "name": "idCliente", "required": true }],
  "queryParams": [{ "name": "incluirProductos", "required": false }],
  "body": null,
  "responseExample": "insumos/consulta-cliente.response.json",
  "timeoutMs": 30000
}
```

Respuesta de referencia:

```json
{ "EsExitoso": true, "Datos": { "idCliente": "123", "nombre": "Cliente Ejemplo", "estado": "ACTIVO" }, "Mensaje": "OK", "Codigo": "0" }
```

Parámetros de llamada que salen de este insumo (`execute(params)`):
- `headers.Authorization` (sensible, obligatorio) — el valor lo da quien llama, nunca se guarda.
- `path.idCliente` (obligatorio).
- `query.incluirProductos` (opcional).
- `Canal: WEB` es constante del consumo: va en la configuración, no en `params`.

## 2. Domain — Model (`domain/{name}.model`)

Representa los datos del dominio con nombres del negocio (camelCase), sin HTTP ni presentación.
Preservar colecciones y objetos anidados relevantes; no limitarse a los campos del ejemplo.

```javascript
export class Cliente {
  constructor({ id, nombre, estado }) {
    this.id = id;
    this.nombre = nombre;
    this.estado = estado;
  }
}
```

## 3. Domain — Repository contract (`domain/{name}.repository`)

Declara la operación (nombre según la finalidad del endpoint). Recibe los parámetros de la llamada. Sin HTTP.

```javascript
export class ClienteRepository {
  async consultar(params) {
    throw new Error('Metodo consultar no implementado');
  }
}
```

## 4. Application — Use case (`application/{name}.use-case`)

Recibe el repositorio por inyección y delega. Valida los parámetros obligatorios de negocio (no los de HTTP).

```javascript
export class ConsultarClienteUseCase {
  constructor(repository) {
    this.repository = repository;
  }
  async execute(params) {
    return this.repository.consultar(params);
  }
}
```

## 5. Infrastructure — DTO (`infrastructure/{name}.dto`)

Contrato de respuesta del backend: valida los campos requeridos y conserva los nombres originales. No inventa
propiedades ni valores por defecto. No asumir que todos los endpoints tienen la misma envoltura.

```javascript
export class ClienteDTO {
  constructor(response) {
    if (!response || typeof response !== 'object') throw new Error('Respuesta invalida');
    if (typeof response.EsExitoso !== 'boolean' || !Object.hasOwn(response, 'Datos')) {
      throw new Error('Contrato de respuesta invalido');
    }
    if (response.EsExitoso && (!response.Datos || typeof response.Datos !== 'object')) {
      throw new Error('Contrato de respuesta invalido: Datos');
    }
    this.EsExitoso = response.EsExitoso;
    this.Datos = response.Datos;
    this.Mensaje = response.Mensaje;
    this.Codigo = response.Codigo;
  }
}
```

## 6. Infrastructure — Mapper (`infrastructure/{name}.mapper`)

DTO → dominio, con correspondencia semántica de todos los campos relevantes (objetos y colecciones). Sin HTTP.

```javascript
import { Cliente } from '../domain/consulta-cliente.model.js';

export class ClienteMapper {
  static toDomain(dto) {
    return new Cliente({ id: dto.Datos.idCliente, nombre: dto.Datos.nombre, estado: dto.Datos.estado });
  }
}
```

## 7. Infrastructure — API client (`infrastructure/{name}.api`)

Recibe la **configuración** al crearse (`baseUrl`, `timeoutMs`, headers constantes, `fetch` opcional para pruebas) y
los **parámetros** en cada llamada. Construye la URL sustituyendo `{param}` codificados, agrega query params no nulos,
mezcla headers constantes + de la llamada, envía body JSON solo si el método lo admite, corta por timeout y, ante un
estado HTTP no exitoso, lanza un error con **estado y cuerpo** (texto) de la respuesta.

```javascript
export class HttpError extends Error {
  constructor(status, body) {
    super(`Error HTTP ${status}`);
    this.name = 'HttpError';
    this.status = status;
    this.body = body;
  }
}

export class ClienteApi {
  constructor(config) {
    this.config = config;
  }

  async consultar({ path = {}, query = {}, headers = {}, body } = {}) {
    const { baseUrl, endpoint, method, timeoutMs = 30000, fixedHeaders = {}, fetchImpl = fetch } = this.config;
    const resolved = endpoint.replace(/\{(\w+)\}/g, (_, k) => {
      if (path[k] === undefined || path[k] === null) throw new Error(`Falta el parametro de ruta ${k}`);
      return encodeURIComponent(String(path[k]));
    });
    const url = new URL(baseUrl.replace(/\/+$/, '') + '/' + resolved.replace(/^\/+/, ''));
    for (const [k, v] of Object.entries(query)) if (v !== null && v !== undefined) url.searchParams.set(k, String(v));

    const httpMethod = method.toUpperCase();
    const requestHeaders = new Headers({ Accept: 'application/json', ...fixedHeaders, ...headers });
    const options = { method: httpMethod, headers: requestHeaders };
    if (body !== null && body !== undefined && !['GET', 'HEAD'].includes(httpMethod)) {
      if (!requestHeaders.has('Content-Type')) requestHeaders.set('Content-Type', 'application/json');
      options.body = JSON.stringify(body);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, { ...options, signal: controller.signal });
      if (!response.ok) throw new HttpError(response.status, await response.text().catch(() => ''));
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }
}
```

## 8. Infrastructure — Repository implementation (`infrastructure/{name}.repository.impl`)

Implementa el contrato: llama a la API, construye el DTO, valida el error de negocio según el contrato y mapea.

```javascript
import { ClienteRepository } from '../domain/consulta-cliente.repository.js';
import { ClienteDTO } from './consulta-cliente.dto.js';
import { ClienteMapper } from './consulta-cliente.mapper.js';

export class ClienteRepositoryImpl extends ClienteRepository {
  constructor(api) {
    super();
    this.api = api;
  }
  async consultar(params) {
    const dto = new ClienteDTO(await this.api.consultar(params));
    if (!dto.EsExitoso) throw new Error(`Error de negocio ${dto.Codigo}: ${dto.Mensaje}`);
    return ClienteMapper.toDomain(dto);
  }
}
```

## 9. Entry point / composition root (`index`)

Crea las dependencias con la configuración que **le pasan** (no lee archivos, no hace `fetch` de insumos) y expone
`execute(params)`. El endpoint, el método y los headers constantes del insumo quedan como valores por defecto de la
configuración; `baseUrl` debe poder sobrescribirse por ambiente.

```javascript
import { ClienteApi } from './infrastructure/consulta-cliente.api.js';
import { ClienteRepositoryImpl } from './infrastructure/consulta-cliente.repository.impl.js';
import { ConsultarClienteUseCase } from './application/consulta-cliente.use-case.js';

export const DEFAULT_CONFIG = Object.freeze({
  baseUrl: 'http://localhost:4500/bff',
  endpoint: '/clientes/{idCliente}',
  method: 'GET',
  fixedHeaders: { Canal: 'WEB' },
  timeoutMs: 30000,
});

/** @param {Partial<typeof DEFAULT_CONFIG> & { fetchImpl?: typeof fetch }} config */
export function createConsultaCliente(config = {}) {
  const useCase = new ConsultarClienteUseCase(new ClienteRepositoryImpl(new ClienteApi({ ...DEFAULT_CONFIG, ...config })));
  return {
    /** @param {{ headers: { Authorization: string }, path: { idCliente: string }, query?: { incluirProductos?: boolean } }} params */
    execute: (params) => useCase.execute(params),
  };
}

export async function execute(params, config) {
  return createConsultaCliente(config).execute(params);
}
```

## 10. Prueba sin red (`tests/…`)

Usa el ejemplo de respuesta como dato fijo (copiado en la prueba o leído del archivo de insumos), inyecta un `fetch`
falso en la configuración y comprueba: el mapeo de todos los campos relevantes, la sustitución de parámetros de ruta y
query, que los headers sensibles vienen de `params`, el error HTTP con estado y cuerpo y el error de negocio.

```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createConsultaCliente } from '../index.js';

const ejemplo = { EsExitoso: true, Datos: { idCliente: '123', nombre: 'Cliente Ejemplo', estado: 'ACTIVO' }, Mensaje: 'OK', Codigo: '0' };
const fakeFetch = (status, json) => async (url, init) => ({ ok: status < 400, status, json: async () => json, text: async () => JSON.stringify(json), url, init });

test('mapea la respuesta al dominio y arma la URL', async () => {
  let visto;
  const consumo = createConsultaCliente({ fetchImpl: async (url, init) => { visto = { url: String(url), init }; return fakeFetch(200, ejemplo)(); } });
  const r = await consumo.execute({ headers: { Authorization: 'Bearer t' }, path: { idCliente: 'a b' } });
  assert.equal(r.nombre, 'Cliente Ejemplo');
  assert.match(visto.url, /\/clientes\/a%20b$/);
  assert.equal(visto.init.headers.get('Authorization'), 'Bearer t');
});

test('un error HTTP lleva estado y cuerpo', async () => {
  const consumo = createConsultaCliente({ fetchImpl: fakeFetch(500, { error: 'x' }) });
  await assert.rejects(consumo.execute({ headers: { Authorization: 'Bearer t' }, path: { idCliente: '1' } }), (e) => e.status === 500 && /x/.test(e.body));
});
```

## 11. Criterios de aceptación

- Todos los archivos base del stack implementados; imports y exports correctos.
- El dominio no depende de infraestructura; el caso de uso recibe el repositorio por inyección.
- `execute(params)` recibe headers sensibles, path, query y body; la configuración se inyecta.
- Ningún secreto ni valor de ejemplo de un header sensible en el código.
- Modelo, DTO y mapper corresponden al contrato y al ejemplo real; sin respuestas simuladas fuera de la prueba.
- Errores HTTP con estado y cuerpo; errores de negocio según el contrato; timeout.
- Prueba sin red implementada (y ejecutada si el stack tiene `testCommand`).
- Nada modificado fuera de `output/{name}/`.
