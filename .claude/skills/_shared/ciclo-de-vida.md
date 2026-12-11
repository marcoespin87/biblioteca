# Ciclo de vida completo — mapa de skills v2

La v1 cubre cuatro fases (explorar → proponer → aplicar → verificar). La v2 las mantiene idénticas en intención y **agrega lo que rodea al cambio**: dónde vive (ramas), cómo se retoma, qué pasa después del merge y qué hacer cuando algo falla en producción. **Todo es local** (sin remotos) y **toda escritura en git pasa por `scripts/sdd-git.sh`**.

```
                               /sdd-estado   (¿dónde estoy?  lee git; siempre disponible)
                                    │
 /sdd-ramas ─── mapa de ramas desde specs/planes (varios cambios o fases)
                                    │
 ┌────────────── un cambio ─────────────────────────────────────────────────────────┐
 │ 1 /sdd-exploracion   lee, detecta Caso, no escribe nada                           │
 │ 2 /sdd-propuesta     crea RAMA · escribe delta + criterios CA-NN · GATE 1 humano  │
 │                      → commit de propuesta (punto fijo del spec aprobado)          │
 │ 3 /sdd-aplicacion    pruebas en rojo → código en verde · commits pequeños          │
 │                      descubrimiento ⇒ detenerse y pedir OK (ajuste de spec)        │
 │ 4 /sdd-verificacion  2 direcciones · matriz CA→prueba · DoD · seguridad            │
 │                      (contexto limpio) · GATE 2 humano · merge local                 │
 └───────────────────────────────────────────────────────────────────────────────────┘
                                    │
 /sdd-entrega ── versión semántica · changelog · tag · despliegue · humo · reversión
                                    │
 /sdd-hotfix ─── bug en producción: prueba que reproduce → arreglo mínimo → PATCH
 /sdd-arquitectura ─ cambio transversal: ADR + docs/constitution.md (rama `arq/`)
```

## Entrada del ciclo (agnóstica de otras fases)

Las skills **no dependen de ningún artefacto de fases previas** (planificación, diseño, paquetes por historia, actas, planes de construcción externos). Solo se alimentan de dos cosas:

1. **El pedido en lenguaje natural:** lo que se quiere hacer en el sistema, tal como lo dice la persona (`$ARGUMENTS` o el chat). Lo que falte o sea ambiguo se **pregunta** en `/sdd-propuesta` (Paso 4); nunca se busca en carpetas de otras fases ni se infiere de ellas.
2. **La especificación del tronco del repositorio:** `docs/constitution.md` (o el archivo de arquitectura que haga sus veces), `docs/specs/` con su índice, y el código y el estado de git del repo. Si el pedido trae material adjunto (un mockup, un contrato, un SQL), la persona lo cita y entra como **referencia** del spec; no es un insumo obligatorio ni cambia el flujo.

Si el repo no tiene specs ni constitución, no es un bloqueo: es el Caso 1 (desde cero) o el Caso 5 (código sin spec).

## Qué skill usar

| Situación | Skill |
|---|---|
| "¿Dónde me quedé?", sesión nueva, rama ajena | `/sdd-estado` |
| Tengo un plan con fases o varios specs y quiero las ramas | `/sdd-ramas` |
| Idea, pedido o necesidad nueva | `/sdd-exploracion` → `/sdd-propuesta` → `/sdd-aplicacion` → `/sdd-verificacion` |
| El cambio toca la forma transversal del sistema (stack, capas, despliegue, proveedor de LLM, base de datos) | `/sdd-arquitectura` (en vez de la Propuesta normal) |
| Cambio ya mergeado que hay que publicar | `/sdd-entrega` |
| Algo falla en producción | `/sdd-hotfix` |

## Los cuatro gates humanos (no se saltan)

| Gate | Dónde | Qué aprueba |
|---|---|---|
| 1 | `/sdd-propuesta` | El diff del spec, los criterios, el plan, las tareas, el **checklist de calidad** (lo marca el revisor) y la tabla de *Complejidad aceptada*: "¿describe lo que queremos construir?" |
| 2 | `/sdd-verificacion` | El reporte, el diff del spec si se ajustó, y el cierre del cambio |
| 3 | `/sdd-entrega` | Versión, changelog y tag antes de publicar |
| 4 | Siempre | Cualquier acción que cambia el tronco o no se deshace: merge, tag, borrar ramas, reset, reescribir historia (ver `ramas-y-commits.md` §4) |

Una aprobación **no se extiende** a la acción siguiente: aprobar el spec no autoriza el merge; aprobar el merge no autoriza el release.

## Qué entrega cada fase dentro de un cambio (v3)

| Fase | Entregable | Dónde queda |
|---|---|---|
| `/sdd-exploracion` | Caso, delta tentativo, **principios de la constitución que condicionan el cambio**, specs relacionadas | La conversación (no escribe nada) |
| `/sdd-propuesta` | Dudas resueltas (`[NEEDS CLARIFICATION]` → respuesta en el spec) · **spec**: historias `US` priorizadas, casos borde, `FR-NNN`, `SC-NNN`, supuestos · criterios `CA-NN` · si hay plan: **carpeta del cambio** (`plan.md` con contexto técnico y chequeo de constitución, `tareas.md`, `checklist.md`) | Rama del cambio → commit de propuesta tras el Gate 1 |
| `/sdd-aplicacion` | **Análisis previo** (`sdd-lint.sh analizar`), luego tareas por fase e historia, pruebas en rojo antes del código, tareas marcadas `[x]` en `tareas.md` | Commits de la rama |
| `/sdd-verificacion` | Matriz `FR → CA → prueba`, dos direcciones, DoD, seguridad, **Convergencia** (tareas anexadas a `tareas.md` si falta algo → vuelve a `/sdd-aplicacion`) | Commit de merge |

Sin plan (regla de proporción) no hay carpeta: el spec con sus historias y los `CA-NN` en el cuerpo del commit de propuesta son toda la propuesta, y el checklist se recorre en el chat del Gate 1.

## Dónde vive el estado del ciclo

- **Git** es el registro: nombre de rama, trailers `SDD-*` de los commits, tags. `/sdd-estado` lo lee con `sdd-estado.sh`.
- **`docs/specs/`** guarda lo que corre; **`docs/cambios/<tema>-<fecha>/`** (plan, tareas, checklist) lo que falta (los planes del formato anterior, `docs/plan-*.md`, se siguen leyendo); el **historial de git** (rama y commits) el estado del cambio abierto.
- La conversación **no** es el registro: una sesión nueva debe poder retomar solo con el repo.

## Regla de precedencia (igual que v1)

`spec` > `docs/constitution.md` (y ADR) > plan > apuntes y docs históricos. Si dos documentos se contradicen, gana el de la izquierda y el otro se corrige.

## Invocación automática y encadenamiento

**Las skills no se invocan escribiendo comandos**: el agente las llama solo, según lo que pide el usuario y el estado del repositorio, guiado por la descripción de cada skill. Escribir `/sdd-…` sigue funcionando, pero no hace falta.

| Cuando ocurre… | El agente invoca… |
|---|---|
| Empieza una sesión o una tarea que toca el repositorio | `sdd-estado` (siempre primero: lee ramas, fase y specs) |
| El usuario pide construir, cambiar, quitar o migrar algo con efecto observable | `sdd-exploracion` |
| El Caso quedó confirmado por el usuario | `sdd-propuesta` |
| El usuario aprueba el gate 1 y el commit de propuesta está hecho | `sdd-aplicacion` (sin que el usuario lo pida de nuevo) |
| La aplicación terminó con todo en verde | `sdd-verificacion` (se encadena sola) |
| El usuario aprueba el gate 2 | merge local con `sdd-git.sh merge`; si se despliega, ofrece `sdd-entrega` |
| El usuario reporta un fallo en algo que ya funciona | `sdd-hotfix` |
| Se discute o cambia stack, base de datos, proveedor de LLM, capas o flujo de ramas | `sdd-arquitectura` |
| El usuario pide planear ramas desde un plan o los specs | `sdd-ramas` |
| El usuario pide versión, changelog, tag o despliegue | `sdd-entrega` |

**Dónde sí se detiene el agente y espera a una persona** (el encadenamiento nunca atraviesa estos puntos):

1. Confirmar el Caso y el alcance al final de la exploración.
2. **Gate 1**: aprobación del diff del spec y de los criterios, antes de cualquier código.
3. Un hallazgo que el spec no previó (ajuste de spec con OK).
4. **Gate 2**: aprobación del reporte de verificación.
5. Cada acción sensible: merge, borrar rama, tag, despliegue, comandos destructivos (`ramas-y-commits.md` §4).

## Cuándo NO entrar al ciclo

Invocar el ciclo completo para todo sería un obstáculo. No se usa para:

- **Preguntas, explicaciones, lectura de código, análisis** y ejecutar comandos: sin cambios, sin skill de cambio.
- **Cambios menores sin efecto observable** → **vía rápida** (abajo).
- Experimentos descartables (spikes) que no se mergean: se hacen en una rama aparte y se descartan.

## Vía rápida

Para cambios que **no alteran el comportamiento ni tocan specs, planes o arquitectura** (corregir un typo, un comentario, formato, una nota del README, renombrar algo interno sin efecto, añadir una prueba a algo ya especificado). Sigue en rama y con script, pero sin spec ni criterios:

1. `sdd-git.sh crear-rama refactor <capacidad> <slug> --ejecutar` (tipo `refactor`).
2. Commits con `sdd-git.sh commit --caso rapida --fase aplicacion --tipo docs|chore|refactor|test …`.
3. Correr las pruebas y el lint del proyecto si el cambio toca código.
4. `sdd-git.sh merge … --caso rapida --aprobado "…" --ejecutar` con el OK del usuario.

**Límites que el script hace cumplir** (no son sugerencias): hasta 5 archivos y 40 líneas por commit, y 8 archivos y 80 líneas en total en la rama; solo tipos `docs`, `chore`, `refactor` y `test`; nunca `docs/specs/`, `docs/plan-*`, `docs/cambios/`, `docs/adr/` ni `docs/constitution.md`; una rama que mezcle la vía rápida con cualquier otro caso exige verificación completa. Si el cambio se sale de esos límites, **es un cambio de verdad**: se descarta la vía rápida y se empieza por `sdd-exploracion`.

En la duda sobre si algo tiene efecto observable, **se trata como cambio** (ciclo completo).
