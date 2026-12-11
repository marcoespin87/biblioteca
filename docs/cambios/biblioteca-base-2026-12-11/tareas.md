# Tareas: Biblioteca base (Angular 21)

**Plan:** `plan.md` · **Fecha:** 2026-12-11

> Formato: `- [ ] T001 [P] [US1] Descripción con ruta/archivo.ext (cubre CA-01, CA-02)`
> `[P]` = se puede hacer en paralelo (archivos distintos, sin dependencia). `[US1]` = pertenece a esa historia (solo en las fases de historia). La prueba de un `CA-NN` va **antes** que su código y debe verse fallar.
> Cada fase de código se cierra como su propio cambio (rama del *Mapa de ramas* del plan).

## Fase 1 — Preparación (rama F1)
- [x] T001 Crear el proyecto Angular 21 standalone, zoneless, con Vitest y rutas, en la raíz del repo `package.json`
- [x] T002 Configurar lint: angular-eslint con `prefer-standalone`, `prefer-on-push-component-change-detection`, `no-explicit-any`, `no-restricted-globals` para `localStorage` y prohibición de `Date.now`/`new Date()` fuera del reloj `eslint.config.js` (cubre CA-37, CA-38, CA-39, CA-40)
- [x] T003 Configurar cobertura con umbral 80 % en `src/app/**/dominio/` `vitest.config.ts` (cubre CA-40)
- [x] T004 Estilos globales con variables CSS y layout con navegación `src/styles.css`

## Fase 2 — Base (bloquea todas las historias)
- [x] T005 Servicio `Reloj` (fecha actual a nivel de día) con implementación del sistema y de prueba `src/app/core/reloj.ts`
- [x] T006 Interfaces de repositorio asíncronas de libros, socios y préstamos, y sus tokens `src/app/core/repositorio/repositorios.ts`
- [x] T007 Implementación de repositorio sobre `localStorage` con claves `biblioteca.v1.*`, latencia simulada y manejo de contenido ilegible `src/app/core/repositorio/local-storage.repositorio.ts`
- [x] T008 Repositorio en memoria con fallo inyectable para pruebas `src/app/core/repositorio/memoria.repositorio.ts`
- [x] T009 Rutas con lazy loading de `/`, `/libros`, `/socios` y `/prestamos` `src/app/app.routes.ts`

**Checkpoint:** la app compila, navega entre las cuatro rutas vacías y `npm run lint` pasa.

## Fase 3 — US1, US2, US3 · Catálogo de libros (P1/P2/P3; rama F1)
**Meta:** catálogo completo con registro, búsqueda, filtros, edición y eliminación.
**Prueba independiente:** con la semilla se registra, busca, edita y elimina un libro desde *Libros*.

- [x] T010 [P] [US1] Pruebas de semilla, alta, ISBN duplicado, falla de escritura `src/app/catalogo/dominio/libros.service.spec.ts` (cubre CA-01, CA-02, CA-03, CA-11)
- [x] T011 [P] [US1] Pruebas de límites de validación `src/app/catalogo/dominio/libro.validacion.spec.ts` (cubre CA-04)
- [x] T012 [US1] Modelo `Libro`, validación y normalización de ISBN `src/app/catalogo/dominio/libro.ts` (cubre CA-03, CA-04)
- [x] T013 [US1] Servicio de libros con semilla, alta y disponibles derivados `src/app/catalogo/dominio/libros.service.ts` (cubre CA-01, CA-02, CA-11)
- [x] T014 [US1] Pantalla *Libros*: lista y formulario tipado `src/app/catalogo/ui/libros.page.ts` (cubre CA-01, CA-02)
- [x] T015 [P] [US2] Pruebas de búsqueda sin acentos y filtros combinados `src/app/catalogo/dominio/busqueda.spec.ts` (cubre CA-05, CA-06)
- [x] T016 [US2] Funciones de búsqueda y filtros `src/app/catalogo/dominio/busqueda.ts` (cubre CA-05, CA-06)
- [x] T017 [US2] Barra de búsqueda, filtros y mensajes de vacío en la pantalla `src/app/catalogo/ui/libros.page.ts` (cubre CA-07)
- [x] T018 [P] [US3] Pruebas de edición, eliminación y bloqueo con préstamos sin devolver `src/app/catalogo/dominio/libros.editar.spec.ts` (cubre CA-08, CA-09, CA-10)
- [x] T019 [US3] Edición y eliminación en el servicio, con conteo de préstamos sin devolver `src/app/catalogo/dominio/libros.service.ts` (cubre CA-08, CA-09, CA-10)
- [x] T020 [US3] Acciones de editar y eliminar con confirmación en la pantalla `src/app/catalogo/ui/libros.page.ts` (cubre CA-09, CA-10)

**Checkpoint:** el catálogo funciona solo, con la colección de préstamos vacía; tests y lint verdes.

## Fase 4 — US4, US5 · Socios (P1/P2; rama F2)
**Meta:** registro, estado manual, edición y eliminación de socios.
**Prueba independiente:** con la semilla se registra un socio, se suspende y reactiva, y se eliminan dos.

- [ ] T021 [P] [US4] Pruebas de semilla, alta, documento duplicado y falla de escritura `src/app/socios/dominio/socios.service.spec.ts` (cubre CA-12, CA-13, CA-14, CA-19)
- [ ] T022 [P] [US4] Pruebas de límites de validación `src/app/socios/dominio/socio.validacion.spec.ts` (cubre CA-15)
- [ ] T023 [US4] Modelo `Socio`, validación y normalización de documento `src/app/socios/dominio/socio.ts` (cubre CA-14, CA-15)
- [ ] T024 [US4] Servicio de socios con semilla y alta `src/app/socios/dominio/socios.service.ts` (cubre CA-12, CA-13, CA-19)
- [ ] T025 [US4] Pantalla *Socios*: lista y formulario tipado `src/app/socios/ui/socios.page.ts` (cubre CA-12, CA-13)
- [ ] T026 [P] [US5] Pruebas de cambio de estado, edición y eliminación `src/app/socios/dominio/socios.gestion.spec.ts` (cubre CA-16, CA-17, CA-18)
- [ ] T027 [US5] Cambio de estado, edición y eliminación en el servicio `src/app/socios/dominio/socios.service.ts` (cubre CA-16, CA-17, CA-18)
- [ ] T028 [US5] Acciones de estado, edición y eliminación en la pantalla `src/app/socios/ui/socios.page.ts` (cubre CA-16, CA-18)

**Checkpoint:** socios funciona solo y no rompe el catálogo.

## Fase 5 — US6, US7, US8 · Préstamos y devoluciones (P1/P1/P2; rama F3)
**Meta:** préstamo con todas las reglas, devolución y consulta con vencidos derivados.
**Prueba independiente:** con la semilla se registra un préstamo, se devuelve y se ve un vencido.

- [ ] T029 [P] [US6] Pruebas de préstamo: plazo, stock, suspendido, tope, varios motivos y falla `src/app/prestamos/dominio/prestamos.service.spec.ts` (cubre CA-20, CA-21, CA-22, CA-23, CA-24, CA-33)
- [ ] T030 [P] [US8] Pruebas de estado efectivo con reloj fijo `src/app/prestamos/dominio/estado.spec.ts` (cubre CA-30)
- [ ] T031 [US8] Modelo `Prestamo` y función `estadoEfectivo` `src/app/prestamos/dominio/prestamo.ts` (cubre CA-30)
- [ ] T032 [US6] Servicio de préstamos: validación de reglas y registro `src/app/prestamos/dominio/prestamos.service.ts` (cubre CA-20, CA-21, CA-22, CA-23, CA-24, CA-33)
- [ ] T033 [US6] Pantalla *Préstamos*: formulario tipado con socios y libros elegibles `src/app/prestamos/ui/prestamos.page.ts` (cubre CA-25)
- [ ] T034 [P] [US7] Pruebas de devolución, doble devolución y socio suspendido `src/app/prestamos/dominio/devolucion.spec.ts` (cubre CA-26, CA-27, CA-28)
- [ ] T035 [US7] Devolución en el servicio `src/app/prestamos/dominio/prestamos.service.ts` (cubre CA-26, CA-27, CA-28)
- [ ] T036 [US7] Acción de devolver en la lista `src/app/prestamos/ui/prestamos.page.ts` (cubre CA-26)
- [ ] T037 [P] [US8] Pruebas de lista, filtro, historial con snapshot y semilla coherente `src/app/prestamos/dominio/consulta.spec.ts` (cubre CA-29, CA-31, CA-32)
- [ ] T038 [US8] Lista con estado efectivo, filtro por estado, snapshot de título y nombre, y semilla de préstamos `src/app/prestamos/dominio/prestamos.service.ts` (cubre CA-29, CA-31, CA-32)

**Checkpoint:** el ciclo préstamo → devolución completo funciona y el stock del catálogo se actualiza solo.

## Fase 6 — US9 · Dashboard (P1; rama F4)
**Meta:** los cuatro indicadores en la pantalla de inicio.
**Prueba independiente:** con la semilla el inicio muestra valores iguales a los de las listas.

- [ ] T039 [P] [US9] Pruebas de indicadores con datos conocidos, reactividad y vacío `src/app/dashboard/dominio/indicadores.spec.ts` (cubre CA-34, CA-35, CA-36)
- [ ] T040 [US9] Cálculo de indicadores como signals derivados `src/app/dashboard/dominio/indicadores.ts` (cubre CA-34, CA-35, CA-36)
- [ ] T041 [US9] Pantalla de inicio con las cuatro tarjetas y estados de carga y error `src/app/dashboard/ui/dashboard.page.ts` (cubre CA-34, CA-35)

**Checkpoint:** el dashboard refleja préstamos y devoluciones sin recargar.

## Fase 7 — Pulido
- [ ] T042 Revisión final de lint, tipos, build y cobertura de todo el proyecto `package.json` (cubre CA-37, CA-38, CA-39, CA-40)
- [ ] T043 README con comandos de instalación, ejecución y pruebas `README.md`

## Dependencias y orden
- Fase 1 → Fase 2 → Fase 3 (F1) → Fase 4 (F2) → Fase 5 (F3) → Fase 6 (F4) → Pulido.
- Dentro de una historia: pruebas → modelos/datos → servicios → interfaz.
- T029 necesita libros y socios (fases 3 y 4); el conteo de préstamos sin devolver que usan T019 y T027 se prueba con préstamos puestos directamente en el repositorio en memoria.

## Convergencia
