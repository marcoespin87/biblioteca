# Skills SDD — ciclo de vida completo + estructura spec-first (`skills-v2`)

Esta carpeta es la **versión ampliada** de las skills SDD Spec-Anchored. **La carpeta `../skills/` no se tocó**: sigue siendo la versión anterior, intacta. Mientras esta carpeta se llame `skills-v2`, Claude Code **no la carga**; se activa a propósito (ver "Cómo activarla").

Conserva las 5 fases y todo lo que ya funcionaba (spec antes que código, gates humanos, ajuste por descubrimiento con OK, verificación en dos direcciones, regla de proporción, git solo por script) y le suma la **estructura de entregables del desarrollo guiado por especificaciones de [github/spec-kit](https://github.com/github/spec-kit)**, adaptada a un spec vivo por capacidad.

## Qué agrega esta versión (spec-kit → SDD)

| Idea de spec-kit | Cómo queda acá | Dónde |
|---|---|---|
| **Constitution** (principios con gates) | `docs/constitution.md` (antes `docs/arquitectura.md`), **un archivo, dos bloques**: *Principios* (normativo: regla, porqué, cómo se comprueba, versión, gobernanza) y *Arquitectura* (descriptivo). Cada plan responde con su **Chequeo de constitución**; toda violación se justifica en **Complejidad aceptada**. Solo `/sdd-arquitectura` la enmienda | `_shared/plantilla-constitution.md`, `_shared/plantilla-plan.md` |
| **Historias priorizadas e independientes** (P1/P2/P3, Dado/Cuando/Entonces) | Sub-sección *Historias de usuario* del spec (`US1`, `US2`…), cada una con *Por qué*, *Prueba independiente* y escenarios; la P1 es el MVP | `_shared/plantilla-spec.md` |
| **Requisitos y éxito medibles** (`FR-NNN`, `SC-NNN`), **casos borde**, **supuestos** | Sub-secciones nuevas de *Comportamiento*. La trazabilidad pasa a `FR → CA → prueba` y cada `CA-NN` indica su historia y su requisito | `_shared/plantilla-spec.md`, `_shared/criterios-y-pruebas.md` |
| **`[NEEDS CLARIFICATION]` + `/clarify`** | Marcador en el spec + **rondas de hasta 5 preguntas con opción recomendada** y barrido por categorías (Paso 4 de `/sdd-propuesta`). Las respuestas se escriben en el spec. Ningún marcador llega al gate: el lint lo rechaza | `sdd-propuesta` |
| **Carpeta por feature** (`plan`, `research`, `quickstart`, `tasks`, `checklists`) | `docs/cambios/<tema>-<fecha>/` con `plan.md`, `tareas.md`, `checklist.md` y, solo si hacen falta, `research.md` y `quickstart.md`. Sin fases ni decisiones abiertas **no se crea nada** (regla de proporción). El spec sigue en `docs/specs/` | `_shared/plantilla-plan.md` |
| **Contexto técnico** del plan | Tabla de lenguaje, dependencias, almacenamiento, pruebas, plataforma, rendimiento, restricciones y escala | `_shared/plantilla-plan.md` |
| **`tasks.md`** por historia, con `[P]` | `tareas.md`: `- [ ] T001 [P] [US1] descripción con ruta (cubre CA-01)`, en fases Preparación → Base (checkpoint) → una fase por historia → Pulido; pruebas antes del código | `_shared/plantilla-tareas.md` |
| **`/analyze`** (consistencia antes de implementar) | `sdd-lint.sh analizar` (= `sdd-analizar.sh`, solo lectura): `CA` sin tarea o sin método, tarea que cita un `CA` inexistente, `FR` sin criterio, `[USn]` sin historia, pendientes abiertos, tareas `[P]` sobre el mismo archivo. `sdd-git.sh` **rechaza el commit de propuesta** si falla | `_shared/scripts/sdd-analizar.sh` |
| **`/checklist`** (pruebas unitarias del spec) | `checklist.md` con ítems `CHK-NNN`: lo marca **el revisor**, nunca el agente; `/sdd-aplicacion` avisa de los pendientes antes de codificar y no los modifica | `_shared/plantilla-checklist.md` |
| **`/converge`** | Sección *Convergencia* de `tareas.md`: `/sdd-verificacion` **anexa** tareas `[CONV]` si falta algo y vuelve a aplicación, hasta que quede *Converged*. Se suma a tus dos direcciones de verificación | `sdd-verificacion` |

**Lo que no se copió, a propósito:** la carpeta `specs/00N-feature/` como lugar del spec (rompería el spec vivo por capacidad), el árbol completo de artefactos siempre (regla de proporción), los artículos de ejemplo de la constitución de spec-kit (los principios salen de cada proyecto), y la prohibición de todo detalle técnico en el spec (se conserva *forma observable vs. forma exacta*; solo se saca el stack y la estructura de código).

## Compatibilidad con proyectos que ya usan la versión anterior

- `docs/arquitectura.md` se sigue **leyendo** (el tronco de integración) y `sdd-lint.sh` / `sdd-estado.sh` avisan que hay que migrarlo a `docs/constitution.md` con `/sdd-arquitectura`. Si existen ambos, gana `constitution.md`.
- Los planes en un solo archivo (`docs/plan-<tema>-<fecha>.md`) se siguen validando con las reglas anteriores y se avisa que son formato anterior. Los planes nuevos usan la carpeta.
- Las sub-secciones nuevas del spec son opcionales y **no cuentan** como subcapacidades para el disparador de división.

## Tres decisiones de diseño (se mantienen)


1. **Solo repositorio local.** Ninguna skill ejecuta `push`, `pull`, `fetch`, `remote` ni `gh`, ni abre PR o issues. Publicar es manual del desarrollador. Los criterios y el reporte de verificación viven en el historial (`commit de propuesta` y `commit de merge`), no en un PR.
2. **Las escrituras en git las hace un script, no el agente.** Todo —crear rama, cambiar de rama, commit, merge, borrar rama, tag, worktree— pasa por `_shared/scripts/sdd-git.sh`, que simula por defecto, valida las reglas del ciclo y solo ejecuta con `--ejecutar`. El agente no arma `git switch/add/commit/merge/branch/tag` a mano.
3. **Las skills se invocan solas.** Sin `disable-model-invocation`: el agente las llama según lo que pide el usuario y el estado real del repo (`sdd-estado.sh` lee ramas y fase). Se detiene únicamente en los gates humanos.

## Qué se analizó de la v1 y qué se encontró

La v1 es sólida en su núcleo (spec antes que código, gates humanos, ajuste por descubrimiento con OK, verificación en dos direcciones, regla de proporción del plan) y eso se **conserva intacto**. Le falta lo que rodea al cambio:

| # | Hueco de la v1 | Cómo lo resuelve la v2 |
|---|---|---|
| 1 | **No hay ramas.** Habla de "MR" pero ninguna fase crea ni nombra una rama | Una rama por cambio, nombre derivado del spec (`<tipo>/<capacidad>-<slug>`); `sdd-ramas` deriva el mapa desde specs y planes |
| 2 | **El delta aprobado queda sin commitear** hasta el cierre | Commit de propuesta tras el gate 1: punto fijo de auditoría ("el spec fue primero"). `sdd-git.sh` impide que ese commit toque algo fuera de `docs/` |
| 3 | **Asume `main` y que hay remoto/`gh`** | Tronco leído del repo local (`git config sdd.tronco` → `docs/constitution.md` → primera rama local conocida); todo funciona sin remoto |
| 4 | **Estado en la conversación** | Estado en git: rama, trailers `SDD-*`, tags. `sdd-estado.sh` lo lee, incluidas ramas atrasadas y árbol sucio |
| 5 | **Criterios sin identificador ni prueba** | `CA-NN` con método de verificación, pruebas primero, matriz criterio → spec → prueba |
| 6 | **Sin definición de terminado ni seguridad** | DoD con evidencia, chequeos de secretos, dependencias y licencias, `security-review` |
| 7 | **Verificación con contexto limpio casi invisible** | Se ofrece siempre en Caso 3/4, diffs grandes o invariantes tocados |
| 8 | **Reglas solo en prosa** | `sdd-lint.sh` (formato de specs, índice, planes), `sdd-git.sh` (reglas de git) y hooks sugeridos |
| 9 | **El ciclo termina en el merge** | `sdd-entrega`: SemVer derivado del delta, changelog del historial, tag local, despliegue documentado, humo, reversión |
| 10 | **Sin camino para bugs en lo que ya corre** | `sdd-hotfix`: prueba que reproduce primero, arreglo mínimo, post-mortem versionado |
| 11 | **Los cambios de arquitectura no tienen skill** | `sdd-arquitectura`: ADR + `docs/constitution.md` + impacto sobre todos los specs |
| 12 | **Ambigüedad sobre qué requiere permiso** | Matriz de autorización: commits locales con una autorización por cambio; merge, borrado, tag y destructivos con OK cada vez |
| 13 | **Un ciclo completo para todo es un estorbo** | **Vía rápida** con límites que el script hace cumplir (≤5 archivos y 40 líneas por commit; ≤8 archivos y 80 líneas por rama; sin tocar specs) |

## Qué hay

```
skills-v2/
├── README.md
├── sdd-estado/         NUEVA  ¿dónde estoy? (solo lectura)
├── sdd-ramas/          NUEVA  mapa de ramas desde specs y planes
├── sdd-exploracion/    v1 + estado de git, desvíos a hotfix/arquitectura/vía rápida
├── sdd-propuesta/      v1 + rama, aclaración estructurada, historias/FR/CA-NN, carpeta del cambio, lint + análisis, commit del spec aprobado
├── sdd-aplicacion/     v1 + análisis previo, puerta del checklist, tareas por historia, pruebas primero, ajustes en commit propio
├── sdd-verificacion/   v1 + trazabilidad FR→CA→prueba, constitución, convergencia, DoD, seguridad, contexto limpio, merge local
├── sdd-entrega/        NUEVA  versión, changelog, tag local, despliegue, humo, reversión
├── sdd-hotfix/         NUEVA  bug en lo que ya corre
├── sdd-arquitectura/   NUEVA  ADR + constitución (principios y arquitectura, versionada)
└── _shared/
    ├── convenciones.md, plantilla-spec.md, plantilla-plan.md, verificacion-division.md   (ajustados)
    ├── plantilla-constitution.md  NUEVA  constitución: Principios (normativo) + Arquitectura (descriptivo), versionada
    ├── plantilla-tareas.md        NUEVA  tareas.md por fase e historia: T001 [P] [US1] (cubre CA-NN)
    ├── plantilla-checklist.md     NUEVA  checklist de calidad del spec (CHK-NNN) para el Gate 1
    ├── ciclo-de-vida.md        mapa, invocación automática, encadenamiento, vía rápida
    ├── ramas-y-commits.md      §0 el script de git · ramas · commits y trailers · autorizaciones · merge local
    ├── criterios-y-pruebas.md  CA-NN, pruebas primero, trazabilidad
    ├── entrega.md              DoD, seguridad, versión, changelog, reversión
    ├── plantilla-reporte.md    reporte de verificación = cuerpo del commit de merge
    ├── claude-md-plantilla.md  CLAUDE.md sugerido para reforzar la invocación automática
    ├── hooks-ejemplo.md        guardarraíles (sugeridos, no instalados)
    ├── diseno-a-spec.md        paquete de diseño por HU → spec, CA-NN y plan; Gate 1 con varios roles
    └── scripts/
        ├── sdd-git.sh          ÚNICA puerta de escritura en git (solo local)
        ├── sdd-estado.sh       estado del ciclo leído de git
        ├── sdd-lint.sh         formato de constitución, specs, índice y carpetas de cambio (y `analizar`)
        ├── sdd-analizar.sh     NUEVA  consistencia spec ↔ plan ↔ tareas antes de codificar (solo lectura)
        ├── sdd-contexto.sh     valida e inventaría docs/contexto/ (contexto de Planificación y Diseño, solo lectura)
        └── sdd-comun.sh        resolución de la constitución y del tronco (compartida)
```

## `sdd-git.sh`: qué hace y qué rechaza

Subcomandos: `tronco`, `crear-rama`, `cambiar`, `commit`, `actualizar-rama`, `merge`, `borrar-rama`, `tag`, `worktree`, `ayuda`. **No existen** subcomandos de remoto (`push`, `pull`, `fetch`, `remote`, `gh` devuelven RECHAZADO).

Rechaza, con el motivo (exit 2): nombre o tipo de rama inválido · árbol sucio al crear o cambiar de rama · commit en el tronco (única excepción: `chore` de entrega) · commit de propuesta que toque algo fuera de `docs/` · commit de aplicación sin commit de propuesta previo · `spec` en aplicación sin `--ajuste` y `--aprobado` · specs o planes con `sdd-lint.sh` en rojo · merge sin commit de verificación o con la rama atrasada · borrar una rama no mergeada, el tronco o la rama activa · tag fuera de SemVer, repetido o fuera del tronco. Un conflicto de merge se aborta solo (exit 3). Las aprobaciones humanas que cita el agente quedan en `.git/sdd-aprobaciones.log`.

## Extensión: paquete de diseño por historia de usuario

Cuando la fase de Diseño entrega un paquete por HU (`docs/contexto/diseno/blueprints/<ID>/`: arquitectura C4 + ADR, modelo de datos, OpenAPI, UI de 4 estados, matriz de seguridad, plan WBS, acta DoR), ese paquete es **insumo** de la Propuesta, que lo convierte en spec, criterios `CA-NN` y plan. Qué cambió:

- `_shared/diseno-a-spec.md` (nuevo): tabla de mapeo paquete → spec/arquitectura/plan, derivación de `CA-NN`, cobertura del paquete y Gate 1 con varios aprobadores.
- Una capacidad puede tener una o varias HU; cada HU es un cambio con su rama. Índice con columna *Historias* y trailer `SDD-HU`.
- `sdd-git.sh commit --hu` registra el trailer y **rechaza** el commit de propuesta si el acta DoR tiene firmas sin aprobar; `sdd-estado.sh` muestra el `SDD-HU`; `sdd-lint.sh` comprueba que las rutas de `docs/contexto/ y docs/design/` citadas en los specs existan y que cada HU con paquete figure en el índice.
- `sdd-exploracion` lee el paquete y verifica su cobertura; `sdd-propuesta` aplica el mapeo y deriva los criterios; `sdd-arquitectura` consolida C4/ADR/tokens una sola vez; `sdd-aplicacion` y `sdd-verificacion` tratan el contrato y el DDL referenciados como forma exacta; `sdd-ramas` usa el WBS y una rama por HU.

## Qué se verificó y qué no

**Probado en esta versión** (repositorios de juguete en una carpeta temporal; nada tocó un repo real). **90 comprobaciones, 0 fallas**:

- **`sdd-lint.sh` y `sdd-analizar.sh` (47):** fixtures válidos sin errores; cada defecto sembrado se detecta con su mensaje (leído, no solo el código de salida): `[NEEDS CLARIFICATION]` sin resolver, prioridad inválida, historia sin prueba independiente o sin Dado/Cuando/Entonces, `FR`/`SC` mal formados o duplicados, historia vacía o duplicada, constitución sin versión / sin porqué / sin bloque / con principio duplicado, plan sin chequeo de constitución, con veredicto inválido, con un principio que la constitución no tiene o con una violación sin justificar, tareas y checklist mal formados o con ids duplicados, carpeta mal nombrada o sin `checklist.md`, `CA` sin tarea o sin método, tarea que cita un `CA` o `[USn]` inexistente, `FR` sin criterio, pendientes de decisión abiertos, tareas `[P]` sobre el mismo archivo. Además: sin constitución no se exige el chequeo; el plan en formato anterior sigue válido; `docs/arquitectura.md` avisa que hay que migrar; las sub-secciones nuevas no inflan el conteo de subcapacidades.
- **`sdd-git.sh` y `sdd-estado.sh` (31):** el tronco se lee de `docs/constitution.md` (y de `docs/arquitectura.md` como respaldo; gana la constitución si están las dos); el **commit de propuesta se rechaza** si `sdd-analizar` encuentra un `CA` sin tarea o pendientes abiertos, o si el lint encuentra un marcador sin resolver; se acepta con la carpeta completa y deja `SDD-Plan` con la ruta de `plan.md`; los commits de aplicación aceptan `tareas.md` marcada y rechazan un `tareas.md` mal formado; la propuesta sin carpeta de cambio (regla de proporción) y el rechazo de código en la propuesta siguen funcionando; la vía rápida rechaza `docs/constitution.md` y `docs/cambios/`; migración `arquitectura.md → constitution.md` con renombre en disco y commit de ambas rutas, y una constitución sin versión se rechaza al commitear; `sdd-estado.sh` muestra constitución, versión, progreso de tareas y checklist sin marcar.
- **Ciclo completo (12):** propuesta con carpeta → aplicación → verificación → merge `--no-ff` (simula primero) → borrar rama → tag semver → rechazo de commit directo en el tronco; y la vía rápida de punta a punta.

**No probado:**

- **El ciclo conducido por Claude de punta a punta** con las skills nuevas (las pruebas ejercitan los scripts y las plantillas, no el comportamiento del agente siguiendo los `SKILL.md`). Hay que observar las primeras sesiones, sobre todo las **rondas de aclaración del Paso 4** y el **recorrido del checklist en el Gate 1**.
- La invocación automática en una sesión real (depende de cómo tu versión de Claude Code pondere las descripciones), los hooks, la verificación en subagente, y bash menor a 4 (el script usa arreglos asociativos).
- **Heredado de la versión anterior, no repetido:** la suite anterior de 45 comprobaciones de `sdd-git.sh` y la corrida de `sdd-lint.sh` sobre los specs reales de `datafactory`. Esta versión modifica `sdd-git.sh` (lint y análisis al commitear la propuesta, límites de vía rápida) y `sdd-lint.sh`, y se volvió a probar lo tocado y el ciclo completo, pero **no** se reejecutó esa suite entera (worktrees, `actualizar-rama`, conflictos de merge, hotfix, entrega a la rama de releases, `--hu` con acta DoR). Pasar `sdd-lint.sh` sobre los specs reales de `datafactory` queda pendiente: sus specs no tienen historias ni `FR`, y como esas sub-secciones son opcionales no deberían fallar, pero no se comprobó.

## Cómo activarla

1. **Probar sin riesgo:** renombrar carpetas — `skills` → `skills-anterior` y `skills-v2` → `skills`. Se revierte con el mismo renombrado.
2. **Este repo ya tiene `develop` como tronco** (`git config sdd.tronco develop`, local). Para que lo vea cualquier clon, agregarlo a `docs/constitution.md` → "Flujo de trabajo": `- **Tronco de integración:** \`develop\``.
3. **`.gitignore`:** hoy ignora `.claude` completo, así que las skills **no se versionan**. Recomendado ignorar solo `.claude/settings.local.json`.
4. **Reforzar la invocación automática:** copiar la plantilla de `_shared/claude-md-plantilla.md` a un `CLAUDE.md` en la raíz.
5. **Proyectos con `docs/arquitectura.md`:** siguen funcionando (se lee como respaldo y se avisa). Migrar con `/sdd-arquitectura` cuando convenga: renombra a `docs/constitution.md` y separa Principios de Arquitectura. Los planes en un solo archivo no hace falta migrarlos.
6. **Opcional, recomendado:** los hooks de `_shared/hooks-ejemplo.md` — sobre todo "git de escritura solo vía script" y "nada contra remotos". Sin hooks, el script garantiza las reglas, pero nada impide que el agente use `git` a mano si se desvía.

## Límites honestos

- `sdd-git.sh` **garantiza** las reglas cuando se usa; no puede impedir por sí solo que el agente invoque `git` directamente. Para eso son los hooks.
- `--aprobado "<cita>"` es una cita que el agente escribe: queda registrada, pero el script no puede comprobar que el usuario la dijera. Es trazabilidad, no autenticación.
- El tronco `develop` y `master` están en el mismo commit. Mientras no se declare una rama de releases (`git config sdd.release master`), `sdd-entrega` taggea sobre `develop`.
- Un hotfix creado desde la rama de releases entra al tronco de integración con el script; llevarlo a producción sin arrastrar cambios no entregados es una operación manual del desarrollador.
