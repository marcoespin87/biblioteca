# Plantilla de tareas — `docs/cambios/<tema>-<fecha>/tareas.md`

Las tareas son **de código** y salen del plan: cada una dice qué archivo toca y qué criterios `CA-NN` cubre. Se organizan por fases y **por historia de usuario** (`US1`, `US2`…, ver `plantilla-spec.md`), en orden de prioridad, para que cada historia pueda construirse y probarse sola.

Solo existe si el cambio tiene plan (regla de proporción, `convenciones.md`).

```markdown
# Tareas: <Tema del cambio>

**Plan:** `plan.md` · **Fecha:** AAAA-MM-DD

> Formato: `- [ ] T001 [P] [US1] Descripción con ruta/archivo.ext (cubre CA-01, CA-02)`
> `[P]` = se puede hacer en paralelo (archivos distintos, sin dependencia). `[US1]` = pertenece a esa historia (solo en las fases de historia). La prueba de un `CA-NN` va **antes** que su código y debe verse fallar.

## Fase 1 — Preparación
- [ ] T001 <estructura, dependencias, configuración> `ruta`
- [ ] T002 [P] <lint, formato, herramientas> `ruta`

## Fase 2 — Base (bloquea todas las historias)
<Lo que TODAS las historias necesitan (esquema, autenticación, base de pruebas). Sin esto no empieza ninguna historia.>
- [ ] T003 <tarea base> `ruta`

**Checkpoint:** <qué debe funcionar antes de empezar las historias>.

## Fase 3 — US1 · <Título> (P1 · MVP)
**Meta:** <qué entrega esta historia>.
**Prueba independiente:** <cómo se comprueba esta historia sola>.

- [ ] T004 [P] [US1] Prueba de <comportamiento> `tests/…` (cubre CA-01)
- [ ] T005 [P] [US1] Prueba de <falla o borde> `tests/…` (cubre CA-02)
- [ ] T006 [US1] <implementación> `src/…` (cubre CA-01, CA-02)

**Checkpoint:** US1 funciona y se prueba sola; puede entregarse como MVP.

## Fase 4 — US2 · <Título> (P2)
**Meta:** …
**Prueba independiente:** …

- [ ] T007 [US2] … `ruta` (cubre CA-03)

**Checkpoint:** US2 funciona sola, sin romper US1.

## Fase N — Pulido
- [ ] T0NN <documentación, limpieza, rendimiento, endurecimiento> `ruta` (cubre CA-0N)

## Dependencias y orden
- Fase 1 → Fase 2 → historias (en orden de prioridad; pueden ir en paralelo si no comparten archivos) → Pulido.
- Dentro de una historia: pruebas → modelos/datos → servicios → interfaz.
- <Dependencias entre tareas concretas, si hay.>

## Convergencia
<Lo completa `/sdd-verificacion`. Vacía mientras no haya faltantes. Si la verificación encuentra algo que falta, agrega aquí las tareas nuevas (T0NN [CONV] …) y el cambio vuelve a `/sdd-aplicacion`.>
```

## Reglas

- **`T001`, `T002`, …:** ids únicos de tres dígitos, correlativos, sin reutilizar. Se marcan `[x]` al terminar (lo hace `/sdd-aplicacion`).
- **Ruta en cada tarea** (entre comillas invertidas): `sdd-analizar.sh` avisa si dos tareas `[P]` de la misma fase tocan el mismo archivo.
- **Cada `CA-NN` del plan está cubierto por al menos una tarea**, y cada tarea de historia cita los `CA-NN` que cubre. `sdd-analizar.sh` lo comprueba antes de codificar.
- **`[US N]` existe en el spec.** Las fases de historia se ordenan por prioridad (P1 primero).
- **Pruebas primero:** las tareas de prueba de una historia van antes de su implementación (`criterios-y-pruebas.md` §2). Config, plantillas y documentación quedan exentas.
- **Las tareas no incluyen escribir el spec**: ya se hizo en `/sdd-propuesta`.
- **Con paquete de diseño:** las tareas del WBS (`TASK-BD/BE/FE/QA-NN`) son la base; se renumeran `T0NN`, se les agrega el `[US N]` y los `CA-NN`, y sus `bloqueada_por` ordenan las fases y alimentan el *Mapa de ramas* del plan.
- **Convergencia:** la sección la escribe solo `/sdd-verificacion`. No se borran tareas hechas.
