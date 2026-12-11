# Plan: Biblioteca base (Angular 21)

**Fecha:** 2026-12-11
**Estado:** en desarrollo
**Caso:** 1

## Contexto
No existe código ni specs. Se pide construir desde cero un sistema de gestión de biblioteca (catálogo, socios, préstamos y dashboard) en Angular 21, con persistencia simulada sobre `localStorage` detrás de un repositorio asíncrono desacoplado, para poder reemplazarlo luego por una API REST. La rama `init/biblioteca-angular-base` contiene solo specs, constitución y este plan; el código se construye por fases en ramas propias.

## Delta
100% del sistema: cuatro capacidades nuevas y la constitución del proyecto.

## Delta del spec escrito
Specs nuevos completos (historias, casos borde, requisitos, contrato, límites, modos de falla, criterios de éxito, supuestos, invariantes, decisiones y referencias recíprocas): `spec-catalogo-libros.md`, `spec-socios.md`, `spec-prestamos.md`, `spec-dashboard.md`. Índice en `docs/specs/README.md` y constitución en `docs/constitution.md`.

- **Spec(s):** `spec-catalogo-libros.md`, `spec-socios.md`, `spec-prestamos.md`, `spec-dashboard.md`
- **Historias nuevas:** US1, US2, US3, US4, US5, US6, US7, US8, US9
- **Requisitos nuevos:** FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-101, FR-102, FR-103, FR-104, FR-105, FR-106, FR-107, FR-108, FR-109, FR-201, FR-202, FR-203, FR-204, FR-205, FR-206, FR-207, FR-208, FR-209, FR-210, FR-211, FR-212, FR-213, FR-214, FR-215, FR-216, FR-301, FR-302, FR-303, FR-304, FR-305, FR-306

Los ids de historia (`US`) y de requisito (`FR`) son únicos en todo el plan: cada spec usa su propia banda (catálogo 001–099, socios 101–199, préstamos 201–299, dashboard 301–399) para que las tareas y criterios no sean ambiguos.

## Contexto técnico
Lo fijado por la constitución (stack, patrón, comandos) no se repite: ver `docs/constitution.md`.

| Campo | Valor |
|---|---|
| Lenguaje / versión | TypeScript estricto, Angular 21 |
| Dependencias principales | Angular (core, router, forms); sin librería de UI |
| Almacenamiento | `localStorage` detrás de repositorios asíncronos con latencia simulada, claves `biblioteca.v1.*` |
| Pruebas | Vitest (runner de Angular 21); umbral 80 % en `dominio/` |
| Plataforma de destino | Navegador moderno; SPA estática |
| Rendimiento esperado | Operaciones percibidas como instantáneas (< 1 s) con cientos de registros |
| Restricciones | Zoneless, OnPush, standalone; reloj inyectable; sin `any` |
| Escala / alcance | Un usuario, una pestaña, hasta ~1.000 libros y socios |

## Chequeo de constitución

| Principio | Veredicto | Nota |
|---|---|---|
| P1 · Reglas de negocio con pruebas primero | cumple | Las reglas viven en `dominio/` y cada `CA` automático tiene su prueba antes del código (tareas de prueba preceden a la implementación). |
| P2 · Angular moderno, standalone y zoneless | cumple | Scaffold sin NgModules ni `zone.js`; lint con reglas de angular-eslint (CA-37). |
| P3 · Formularios reactivos estrictamente tipados | cumple | Formularios de libro, socio y préstamo con `NonNullableFormBuilder` (CA-38). |
| P4 · Acceso a datos solo por la interfaz del repositorio | cumple | Interfaces en `core/repositorio` e implementación única sobre `localStorage` (CA-39). |
| P5 · Una sola fuente de verdad por dato | cumple | Disponibles y `VENCIDO` derivados; modelos sin esos campos (CA-01, CA-30). |
| P6 · El tiempo es una dependencia inyectada | cumple | Servicio `Reloj` único; lint contra `new Date()` fuera de él (CA-40). |

## Complejidad aceptada
Ninguna.

## Decisiones tomadas y enfoque técnico
- **Organización por capacidad** (`catalogo`, `socios`, `prestamos`, `dashboard`) con `dominio/` puro, `ui/` y rutas con lazy loading; `core/` con `Reloj`, interfaces de repositorio y su implementación `localStorage` con semilla.
- **Repositorios asíncronos** (`Promise`) con latencia simulada corta; los servicios de dominio los consumen y exponen signals de solo lectura a la UI. Reemplazar por `HttpClient` o `httpResource` es cambiar la implementación inyectada.
- **Escrituras atómicas:** registrar un préstamo o una devolución es una única escritura sobre la colección de préstamos; como el stock es derivado, no hay segunda escritura que pueda quedar a medias (CA-33).
- **Estado efectivo del préstamo** calculado por una función pura `estadoEfectivo(préstamo, hoy)` compartida por préstamos y dashboard (FR-306).
- **Semilla:** se genera una sola vez cuando la clave de cada colección no existe; los préstamos semilla usan fechas relativas a esa primera carga.
- **UI:** CSS propio con variables, sin librería (aclarado por el propietario). **Pruebas:** Vitest, pruebas de dominio obligatorias; los criterios de pura interfaz son manuales con pasos exactos.
- **Dependencia circular de datos resuelta:** catálogo y socios leen del repositorio de préstamos solo para contar los sin devolver; `prestamos` escribe, el resto lee. En la fase F1 y F2 ese conteo trabaja con una colección de préstamos vacía.

## Mapa de ramas

| Fase | Rama | Depende de | Spec(s) | Historias / fases de tareas | Estado |
|---|---|---|---|---|---|
| F0 | `init/biblioteca-angular-base` | tronco | los cuatro specs | specs, constitución y plan | mergeada |
| F1 | `feat/catalogo-libros-base-angular` | F0 | `spec-catalogo-libros.md` | Fases 1, 2 y 3 (US1, US2, US3) | en curso |
| F2 | `feat/socios` | F1 | `spec-socios.md` | Fase 4 (US4, US5) | pendiente |
| F3 | `feat/prestamos` | F2 | `spec-prestamos.md` | Fase 5 (US6, US7, US8) | pendiente |
| F4 | `feat/dashboard` | F3 | `spec-dashboard.md` | Fases 6 y 7 (US9, pulido) | pendiente |

## Criterios de aceptación
Todos los criterios automáticos son pruebas Vitest junto al código (`*.spec.ts`) con el id `CA-NN` en el nombre de la prueba.

**Catálogo de libros**
- **CA-01** (US1 · FR-001, FR-010) Dado que no hay datos guardados, al iniciar el catálogo se cargan al menos 8 libros en al menos 3 categorías, con disponibles = totales − sin devolver; un segundo inicio no duplica la semilla. Verificación: automática — `src/app/catalogo/dominio/libros.service.spec.ts::CA-01 semilla`
- **CA-02** (US1 · FR-002) Dado un libro válido, al registrarlo aparece en la lista con disponibles = totales. Verificación: automática — `src/app/catalogo/dominio/libros.service.spec.ts::CA-02 registra`
- **CA-03** (US1 · FR-003) Dado un ISBN existente, registrar `978-0-306-40615-7` cuando existe `9780306406157` (guiones o espacios distintos) se rechaza y no se crea nada. Verificación: automática — `src/app/catalogo/dominio/libros.service.spec.ts::CA-03 isbn duplicado`
- **CA-04** (US1 · FR-004) Límites en el borde: título vacío rechazado; año 999 y año actual + 1 rechazados, 1000 y año actual aceptados; ejemplares 0 y 1000 rechazados, 1 y 999 aceptados; ISBN de 9 y 14 caracteres rechazados, de 10 y 13 aceptados. Verificación: automática — `src/app/catalogo/dominio/libro.validacion.spec.ts::CA-04 limites`
- **CA-05** (US2 · FR-005) Buscar "garcia marquez" encuentra un libro de autor "García Márquez", y buscar por fragmento de título o de ISBN funciona sin distinguir mayúsculas. Verificación: automática — `src/app/catalogo/dominio/busqueda.spec.ts::CA-05 texto sin acentos`
- **CA-06** (US2 · FR-006) Combinando texto, categoría y "solo disponibles" se devuelven únicamente los libros que cumplen los tres; un libro con 0 disponibles no aparece con el filtro de disponibilidad. Verificación: automática — `src/app/catalogo/dominio/busqueda.spec.ts::CA-06 filtros combinados`
- **CA-07** (US2 · FR-007) Dado un catálogo vacío se muestra "catálogo vacío"; dado un filtro sin coincidencias se muestra "sin resultados", con textos distintos. Verificación: manual — abrir *Libros* con la semilla, buscar "zzzz" y comprobar "sin resultados"; eliminar todos los libros desde la lista y comprobar el mensaje de catálogo vacío (quien prueba: el revisor).
- **CA-08** (US3 · FR-008) Dado un libro con 2 préstamos sin devolver, editar ejemplares totales a 1 se rechaza y a 2 se acepta (disponibles queda en 0); en ningún caso disponibles queda fuera de 0..totales. Verificación: automática — `src/app/catalogo/dominio/libros.service.spec.ts::CA-08 totales vs prestados`
- **CA-09** (US3 · FR-009) Dado un libro sin préstamos sin devolver, tras confirmar la eliminación el libro ya no está en el catálogo (aunque tenga préstamos devueltos). Verificación: automática — `src/app/catalogo/dominio/libros.service.spec.ts::CA-09 elimina`
- **CA-10** (US3 · FR-009) Dado un libro con al menos un préstamo sin devolver, eliminar se bloquea con mensaje y el libro permanece. Verificación: automática — `src/app/catalogo/dominio/libros.service.spec.ts::CA-10 bloquea eliminar`
- **CA-11** (US1 · FR-011) Dado un repositorio que rechaza la escritura, registrar un libro devuelve un error visible y la lista y el almacenamiento no cambian. Verificación: automática — `src/app/catalogo/dominio/libros.service.spec.ts::CA-11 falla de escritura`

**Socios**
- **CA-12** (US4 · FR-101, FR-106) Dado que no hay datos, al iniciar se cargan al menos 5 socios con al menos 1 `SUSPENDIDO`. Verificación: automática — `src/app/socios/dominio/socios.service.spec.ts::CA-12 semilla`
- **CA-13** (US4 · FR-102) Registrar un socio válido lo crea con estado `ACTIVO`. Verificación: automática — `src/app/socios/dominio/socios.service.spec.ts::CA-13 alta activo`
- **CA-14** (US4 · FR-103) Registrar un documento existente, con guiones o espacios distintos, se rechaza. Verificación: automática — `src/app/socios/dominio/socios.service.spec.ts::CA-14 documento duplicado`
- **CA-15** (US4 · FR-104) Límites en el borde: nombre vacío y de 121 caracteres rechazados, de 1 y 120 aceptados; documento de 2 y 21 caracteres rechazados, de 3 y 20 aceptados; email sin `@` rechazado. Verificación: automática — `src/app/socios/dominio/socio.validacion.spec.ts::CA-15 limites`
- **CA-16** (US5 · FR-105) Cambiar un socio entre `ACTIVO` y `SUSPENDIDO` funciona en ambos sentidos y no modifica sus préstamos existentes. Verificación: automática — `src/app/socios/dominio/socios.service.spec.ts::CA-16 cambia estado`
- **CA-17** (US5 · FR-107) Editar nombre, documento y email con valores válidos se guarda; con el documento de otro socio se rechaza; dos socios con el mismo email son válidos. Verificación: automática — `src/app/socios/dominio/socios.service.spec.ts::CA-17 edita`
- **CA-18** (US5 · FR-108) Eliminar un socio sin préstamos sin devolver lo quita; con al menos uno sin devolver se bloquea y el socio permanece. Verificación: automática — `src/app/socios/dominio/socios.service.spec.ts::CA-18 elimina o bloquea`
- **CA-19** (US4 · FR-109) Dado un repositorio que rechaza la escritura, registrar un socio informa el error y nada cambia. Verificación: automática — `src/app/socios/dominio/socios.service.spec.ts::CA-19 falla de escritura`

**Préstamos y devoluciones**
- **CA-20** (US6 · FR-201, FR-202) Dado un socio `ACTIVO` con menos de 3 sin devolver y un libro con disponibles, el préstamo queda `ACTIVO`, con fecha de préstamo = hoy y límite = hoy + 14 días calendario (25-dic-2026 → 08-ene-2027), y los disponibles del libro bajan en 1. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-20 registra prestamo`
- **CA-21** (US6 · FR-203) Dado un libro con 0 disponibles, el préstamo se rechaza y no se crea; con 1 disponible se acepta y deja 0. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-21 sin stock`
- **CA-22** (US6 · FR-204) Dado un socio `SUSPENDIDO`, el préstamo se rechaza y no se crea. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-22 socio suspendido`
- **CA-23** (US6 · FR-205) Con 2 préstamos sin devolver se acepta uno más; con 3 (uno de ellos vencido) el cuarto se rechaza. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-23 tope de 3`
- **CA-24** (US6 · FR-203, FR-204, FR-205) Con varias reglas violadas a la vez (socio `SUSPENDIDO`, tope alcanzado y libro sin stock) el rechazo informa los tres motivos. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-24 varios motivos`
- **CA-25** (US6 · FR-206) El formulario de préstamo ofrece solo socios `ACTIVO` y libros con disponibles. Verificación: manual — con la semilla, abrir *Préstamos* → *Nuevo préstamo* y comprobar que el socio `SUSPENDIDO` y el libro sin ejemplares no están en las listas (quien prueba: el revisor).
- **CA-26** (US7 · FR-207, FR-208) Devolver un préstamo sin devolver (activo o vencido) lo deja `DEVUELTO` con fecha de devolución = hoy, y los disponibles del libro suben en 1. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-26 devuelve`
- **CA-27** (US7 · FR-209) Devolver un préstamo ya `DEVUELTO` se rechaza y el stock no cambia. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-27 doble devolucion`
- **CA-28** (US7 · FR-210) Un socio `SUSPENDIDO` con un préstamo sin devolver puede devolverlo. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-28 suspendido devuelve`
- **CA-29** (US8 · FR-211, FR-212) Los préstamos se listan con libro, socio, fechas y estado efectivo, y el filtro por estado devuelve solo los de ese estado. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-29 lista y filtra`
- **CA-30** (US8 · FR-213) Con fecha límite = hoy el préstamo está `ACTIVO`; con hoy = límite + 1 día está `VENCIDO`; en los datos persistidos nunca aparece el valor `VENCIDO`. Verificación: automática — `src/app/prestamos/dominio/estado.spec.ts::CA-30 vencido derivado`
- **CA-31** (US8 · FR-214) Un préstamo `DEVUELTO` conserva título y nombre tras eliminar el libro y el socio. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-31 historial snapshot`
- **CA-32** (US8 · FR-215) Con datos vacíos, la semilla incluye al menos un préstamo `ACTIVO`, uno `VENCIDO` y uno `DEVUELTO`, y los disponibles de cada libro son coherentes (≥ 0). Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-32 semilla coherente`
- **CA-33** (US6 · FR-216) Dado un repositorio que rechaza la escritura, registrar un préstamo o una devolución informa el error y no deja ningún cambio. Verificación: automática — `src/app/prestamos/dominio/prestamos.service.spec.ts::CA-33 falla atomica`

**Dashboard**
- **CA-34** (US9 · FR-301, FR-302, FR-303, FR-304, FR-306) Con un conjunto conocido de datos, los cuatro indicadores dan los valores esperados: total de títulos, suma de disponibles, activos (incluido el que vence hoy) y vencidos; los devueltos no cuentan. Verificación: automática — `src/app/dashboard/dominio/indicadores.spec.ts::CA-34 valores`
- **CA-35** (US9 · FR-305) Tras registrar un préstamo y una devolución los indicadores cambian sin recargar. Verificación: automática — `src/app/dashboard/dominio/indicadores.spec.ts::CA-35 reactivo`
- **CA-36** (US9 · FR-301) Sin libros ni préstamos los cuatro indicadores valen 0. Verificación: automática — `src/app/dashboard/dominio/indicadores.spec.ts::CA-36 vacio`

**Transversales (constitución)**
- **CA-37** (transversal · P2) Ningún `NgModule`, todos los componentes `OnPush` y sin `zone.js` en el build. Verificación: automática — `npm run lint` sin errores con las reglas de angular-eslint de P2, y `npm run build` sin `zone.js` en los polyfills.
- **CA-38** (transversal · P3) Formularios tipados y sin `any`. Verificación: automática — `npx tsc --noEmit -p tsconfig.app.json` y `npm run lint` con `no-explicit-any` en error.
- **CA-39** (transversal · P4) `localStorage` solo se usa en `src/app/core/repositorio/`. Verificación: automática — `npm run lint` con `no-restricted-globals` para `localStorage` fuera de esa carpeta.
- **CA-40** (transversal · P1, P6) Cobertura de `dominio/` ≥ 80 % y ninguna llamada a `Date.now()` ni `new Date()` fuera del `Reloj`. Verificación: medición — `npm test -- --coverage` con umbral 80 % en `src/app/**/dominio/`; y `npm run lint` con la regla de fecha.

## Trazabilidad
La completa `/sdd-verificacion`.

| Criterio | Requisito | Sección del spec | Prueba | Resultado |
|---|---|---|---|---|
| CA-01 | FR-001, FR-010 | catálogo · Historias US1 | `libros.service.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-02 | FR-002 | catálogo · Contrato | `libros.service.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-03 | FR-003 | catálogo · Invariantes | `libros.service.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-04 | FR-004 | catálogo · Límites | `libro.validacion.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-05 | FR-005 | catálogo · Historias US2 | `busqueda.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-06 | FR-006 | catálogo · Historias US2 | `busqueda.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-07 | FR-007 | catálogo · Casos borde | manual | ✅ F1 manual 2026-12-11 (navegador: vacío y sin resultados) |
| CA-08 | FR-008 | catálogo · Invariantes | `libros.service.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-09 | FR-009 | catálogo · Historias US3 | `libros.service.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-10 | FR-009 | catálogo · Modos de falla | `libros.service.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-11 | FR-011 | catálogo · Modos de falla | `libros.service.spec.ts` | ✅ F1 (prueba automática verde) |
| CA-12 | FR-101, FR-106 | socios · Historias US4 | `socios.service.spec.ts` | pendiente |
| CA-13 | FR-102 | socios · Contrato | `socios.service.spec.ts` | pendiente |
| CA-14 | FR-103 | socios · Invariantes | `socios.service.spec.ts` | pendiente |
| CA-15 | FR-104 | socios · Límites | `socio.validacion.spec.ts` | pendiente |
| CA-16 | FR-105 | socios · Historias US5 | `socios.service.spec.ts` | pendiente |
| CA-17 | FR-107 | socios · Casos borde | `socios.service.spec.ts` | pendiente |
| CA-18 | FR-108 | socios · Modos de falla | `socios.service.spec.ts` | pendiente |
| CA-19 | FR-109 | socios · Modos de falla | `socios.service.spec.ts` | pendiente |
| CA-20 | FR-201, FR-202 | préstamos · Límites | `prestamos.service.spec.ts` | pendiente |
| CA-21 | FR-203 | préstamos · Invariantes | `prestamos.service.spec.ts` | pendiente |
| CA-22 | FR-204 | préstamos · Invariantes | `prestamos.service.spec.ts` | pendiente |
| CA-23 | FR-205 | préstamos · Límites | `prestamos.service.spec.ts` | pendiente |
| CA-24 | FR-203, FR-204, FR-205 | préstamos · Modos de falla | `prestamos.service.spec.ts` | pendiente |
| CA-25 | FR-206 | préstamos · Historias US6 | manual | pendiente |
| CA-26 | FR-207, FR-208 | préstamos · Flujo | `prestamos.service.spec.ts` | pendiente |
| CA-27 | FR-209 | préstamos · Modos de falla | `prestamos.service.spec.ts` | pendiente |
| CA-28 | FR-210 | préstamos · Invariantes | `prestamos.service.spec.ts` | pendiente |
| CA-29 | FR-211, FR-212 | préstamos · Contrato | `prestamos.service.spec.ts` | pendiente |
| CA-30 | FR-213 | préstamos · Invariantes | `estado.spec.ts` | pendiente |
| CA-31 | FR-214 | préstamos · Casos borde | `prestamos.service.spec.ts` | pendiente |
| CA-32 | FR-215 | préstamos · Historias US8 | `prestamos.service.spec.ts` | pendiente |
| CA-33 | FR-216 | préstamos · Modos de falla | `prestamos.service.spec.ts` | pendiente |
| CA-34 | FR-301, FR-302, FR-303, FR-304, FR-306 | dashboard · Historias US9 | `indicadores.spec.ts` | pendiente |
| CA-35 | FR-305 | dashboard · Historias US9 | `indicadores.spec.ts` | pendiente |
| CA-36 | FR-301 | dashboard · Casos borde | `indicadores.spec.ts` | pendiente |
| CA-37 | — | constitución · P2 | lint y build | ✅ F1 (lint sin errores; build sin zone.js; sin NgModule) |
| CA-38 | — | constitución · P3 | tsc y lint | ✅ F1 (tsc estricto y no-explicit-any) |
| CA-39 | — | constitución · P4 | lint | ✅ F1 (no-restricted-globals; localStorage solo en core/repositorio) |
| CA-40 | — | constitución · P1, P6 | cobertura y lint | ✅ F1 (cobertura dominio 97 % ≥ 80 %; sin Date fuera del Reloj) |

## Pendientes de decisión

## Ajustes durante la construcción

- 2026-12-11 (F1, sin cambio de spec): los tokens de inyección de repositorio viven junto a la entidad (`LIBROS_REPO` en `catalogo/dominio/libro.ts`, `PRESTAMOS_REPO` en `prestamos/dominio/prestamo.ts`); `core/repositorio` solo tiene la interfaz genérica `RepositorioColeccion<T>` para no invertir la dependencia core → capacidades. El modelo mínimo de `Prestamo` se adelantó a F1 porque el catálogo deriva disponibles de él; F3 lo amplía.
- 2026-12-11 (verificación de F1): se hallaron dos huecos de la Propuesta —el orden por defecto "título ascendente" (Límites y defaults) y el modo de falla "datos ilegibles" no tenían criterio—. El primero estaba sin construir (discrepancia de Dirección 1): se corrigió con prueba primero bajo CA-01 (`73572ce`); el segundo ya estaba construido y se cubrió con prueba bajo CA-11. El spec no cambió. SC-001 y SC-002 se evaluaron cualitativamente en el navegador, sin medición cronometrada.
