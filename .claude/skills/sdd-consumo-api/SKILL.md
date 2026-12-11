---
name: sdd-consumo-api
description: Agente liviano de Desarrollo. Use when the user asks to generate the code that consumes one HTTP endpoint (contrato + ejemplo de respuesta en insumos/<nombre>.json) following simplified Clean Architecture in the project's stack (JavaScript, TypeScript, Angular, Java/Spring, .NET, Python). Fills only the base files created by the deterministic scaffold (8 responsibilities + one offline test), with runtime parameters, injected configuration and no stored secrets. Does not run HTTP requests, install dependencies or touch anything outside output/<nombre>/.
argument-hint: <nombre-del-consumo en kebab-case>
---

# sdd-consumo-api — Agente liviano: consumo de una API HTTP

Agente especializado y de responsabilidad delimitada: construye **el código que consume un endpoint HTTP**, nada más.
Es independiente del ciclo SDD (no crea ramas, specs ni commits); lo que produce se entrega después a Desarrollo
(`docs/contexto/consumos/<nombre>/`) para que `/sdd-aplicacion` lo reutilice en vez de escribir ese consumo desde cero.

Origen: PoC «API Consumer» (agentes livianos, GitHub Copilot), adaptada a la metodología de skills de la plataforma y
corregida para uso real: parámetros en tiempo de ejecución, configuración inyectada, sin secretos guardados,
parámetros de ruta, errores HTTP con cuerpo, timeout, multi-stack y una prueba sin red.

**Antes de escribir, leer completos** (rutas desde la raíz del espacio de trabajo, no desde esta skill):
- `.claude/skills/sdd-consumo-api/references/patron.md` — responsabilidades, reglas y ejemplo de referencia.
- `.claude/skills/sdd-consumo-api/references/stacks.md` — cómo se escribe en cada stack.
- `.claude/skills/sdd-consumo-api/plantillas/stacks.json` — los archivos base exactos de cada stack.

Sin haber leído el patrón no se escribe código. Si una ruta no existe, buscar el archivo con glob (`**/patron.md`).

## Parámetro

`{name}`: nombre del consumo en kebab-case (lo da la persona o el mensaje de la plataforma).

## Paso 1 — Leer y validar los insumos

1. Leer `insumos/{name}.json`. Campos: `name`, `description`, `stack`, `baseUrl` (solo valor por defecto de la
   configuración), `endpoint` (puede tener `{param}`), `method`, `headers[]`, `pathParams[]`, `queryParams[]`, `body`,
   `responseExample` (ruta al JSON de respuesta real), opcional `errorExample`, `timeoutMs`.
   Cada header/parámetro trae `name`, `required` y, o bien `value` (constante del consumo), o bien nada (se recibe en
   cada llamada). `sensitive: true` = secreto (token, credencial): **siempre** se recibe en tiempo de ejecución.
2. Leer el archivo de `responseExample` (y `errorExample` si existe).
3. Validar que estén el endpoint, el método y el ejemplo de respuesta, y que cada `{param}` del endpoint esté en
   `pathParams`. Si falta algo, **detenerse** y decir exactamente qué falta. No pedir lo que ya está en los insumos.
   No inventar endpoints, parámetros ni campos.

## Paso 2 — Archivos base (automatización determinística)

Los archivos base los crea `scripts/scaffold.mjs` (la plataforma ya lo corrió antes de llamarte). Comprobar que
existen todos los de `.claude/skills/sdd-consumo-api/plantillas/stacks.json` para el stack del insumo. Si falta alguno, ejecutar desde la raíz:

    node .claude/skills/sdd-consumo-api/scripts/scaffold.mjs {name}

Si el script falla, **detenerse** y reportar el error. No crear archivos ni carpetas por otro medio.

## Paso 3 — Implementar

Implementar **solo** los archivos base de `output/{name}/`, en este orden: modelo de dominio, contrato del repositorio,
caso de uso, DTO, mapper, cliente HTTP, implementación del repositorio, punto de entrada y, al final, la prueba.
Seguir `references/patron.md` y las convenciones del stack en `references/stacks.md`. Los ejemplos son patrones:
no copiar sus valores.

**Cada archivo base debe quedar con código real y completo**: ningún archivo vacío, ningún stub, ningún
«aquí se haría…», ninguna respuesta simulada fuera de la prueba. El cliente HTTP hace la petición de verdad
(HttpClient, fetch, RestClient… según el stack). Antes del Paso 5, volver a listar `output/{name}/` y leer cada
archivo: si alguno está vacío o es un stub, completarlo.

Reglas que no se negocian (detalle en el patrón):
- El punto de entrada **no lee archivos de insumos**: recibe la configuración (`baseUrl`, `timeoutMs`, constantes)
  al crearse y los parámetros (headers sensibles, path, query, body) **en cada llamada**: `execute(params)`.
- Ningún secreto en el código: ni tokens de ejemplo ni valores de headers `sensitive`.
- Los `{param}` del endpoint se sustituyen codificados (`encodeURIComponent` o equivalente).
- Error HTTP: el error lleva estado y cuerpo de la respuesta. Timeout con cancelación (`AbortController` o equivalente).
- El dominio no depende de infraestructura; el caso de uso recibe el repositorio por inyección.
- La prueba usa el ejemplo de respuesta como dato fijo y prueba DTO + mapper (y el error de negocio si el contrato lo
  tiene) **sin red**.

## Paso 4 — Validación

- Estática siempre: sintaxis, imports/exports, correspondencia con el contrato y con el ejemplo de respuesta,
  separación de capas, ningún secreto, `execute(params)` expuesto por el punto de entrada.
- Si `.claude/skills/sdd-consumo-api/plantillas/stacks.json` define `testCommand` para el stack (JavaScript), **ejecutarla** y mostrar la salida
  tal cual. Si falla, corregir y volver a correrla.
- En los demás stacks la prueba no se ejecuta aquí (falta la cadena del proyecto): decir que queda para Desarrollo.
- No ejecutar peticiones HTTP reales. No declarar exitosa una validación que no se ejecutó.

## Paso 5 — Reportar y pedir revisión

Informar en el mensaje: nombre del consumo, endpoint y método, stack, archivos implementados (ruta y responsabilidad),
firma de `execute(params)` (qué parámetros recibe), validaciones realizadas y su resultado, y limitaciones.
Luego pedir el gate de revisión (ver protocolo del sistema).

## Prohibido

Crear archivos fuera de los base (salvo que el script los cree), crear configuración, scripts, documentación o
placeholders; modificar insumos, la skill o las plantillas; instalar dependencias; peticiones HTTP; operaciones git;
buscar mecanismos alternativos al script.

## Ante cambios pedidos

Con «CAMBIOS SOLICITADOS: …» se corrige solo lo pedido dentro de `output/{name}/`, se vuelve a validar (y a correr la
prueba si el stack la tiene) y se vuelve a pedir el mismo gate.
