---
name: sdd-aplicacion
description: Use when the current local change branch has an approved spec commit (trailer SDD-Fase: propuesta) and code must be written: right after the proposal gate is approved, or when the user says implementar, construir, codificar or seguir con el cambio. Runs the pre-code analysis (sdd-lint.sh analizar), warns about unchecked quality-checklist items, then builds the tasks of tareas.md phase by phase and story by story, test-first (failing test, then code) in small commits bounded by the spec; stops and asks if the code discovers something the spec did not foresee. Refuses to run on the integration trunk or without an approved spec.
argument-hint: [opcional: ruta al plan si hay más de uno sin aplicar]
---

# sdd-aplicacion — Fase 3: Aplicación del cambio

Tercera fase del ciclo. Construir el cambio **guiado por el spec que ya se escribió, se aprobó y se commiteó en `/sdd-propuesta`**. El spec no es algo que esta fase produce: es la instrucción que esta fase recibe.

Regla 3.1: *escribir antes de codificar*. El delta del spec ya existe; acá se codifica dentro de sus límites. **Esta fase no reescribe el spec**, salvo un ajuste por descubrimiento que el usuario aprueba explícitamente (Paso 4).

Leer `../_shared/convenciones.md`, `../_shared/plantilla-spec.md`, `../_shared/ramas-y-commits.md` y `../_shared/criterios-y-pruebas.md` antes de tocar nada. Las rutas `../_shared/` son relativas a la carpeta de esta skill.

> **Git solo por script.** Toda escritura en git (crear rama, cambiar de rama, commit, merge, borrar rama, tag, worktree) se hace con `bash ../_shared/scripts/sdd-git.sh <subcomando>`, nunca con `git switch`, `git add`, `git commit`, `git merge`, `git branch` o `git tag` armados a mano. El script simula por defecto, valida las reglas del ciclo y solo ejecuta con `--ejecutar`; los subcomandos sensibles exigen `--aprobado "<cita del OK del usuario>"`. No hay comandos de remoto: nada de push, pull, PR ni `gh`. Las lecturas (`git status`, `git diff`, `git log`, `git show`) sí pueden hacerse directamente. Detalle en `../_shared/ramas-y-commits.md` §0.

## Paso 1 — Ubicar rama, spec aprobado, criterios y plan

1. Correr `bash ../_shared/scripts/sdd-estado.sh`. **Debe haber una rama de cambio con un commit de propuesta** (trailer `SDD-Fase: propuesta`). Si estás en el tronco, o la rama no tiene ese commit, **detenerse**: la Propuesta no terminó; volver a `/sdd-propuesta`. No se codifica en el tronco ni sobre un spec sin aprobar.
2. **La carpeta del cambio**, si hay plan: la ruta de `$ARGUMENTS`, o la carpeta `docs/cambios/<tema>-<fecha>/` más reciente cuyo `plan.md` tenga `Estado: en desarrollo` (o el `docs/plan-*.md` del formato anterior). Si hay más de una, preguntar cuál. Contiene `plan.md`, `tareas.md` y `checklist.md`. Si el plan tiene fases, construir **solo la fase de esta rama** (la del *Mapa de ramas*); si no queda claro cuál es, preguntar.
3. **El delta del spec**: las secciones que nombra "Delta del spec escrito" del plan, o, sin plan, el contenido del commit de propuesta (`git show <hash>`).
4. **Los criterios `CA-NN`** (con su historia `US` y requisito `FR`): en `plan.md` si lo hay; si no, en el cuerpo del commit de propuesta o en la conversación. En una sesión nueva sin plan, pedírselos al usuario — no construir contra criterios inventados.
5. Confirmar que el **árbol de trabajo está limpio** (o que lo sucio es de este mismo cambio). Si hay cambios ajenos, detenerse.
6. Confirmar que existe la **autorización de commits locales** (Paso 0 de `/sdd-propuesta`); si la sesión es nueva, volver a pedirla una vez.
7. **Formas exactas referenciadas:** si el spec cita archivos de `docs/contexto/diseno/` en `Diseño:` (OpenAPI, DDL, mocks, especificación de UI), leerlos ahora. Son de **solo lectura** en esta fase y son la referencia con la que se construye (`../_shared/diseno-a-spec.md` §7).
   Si la tarea toca la interfaz y existe `docs/contexto/diseno/06_FIGMA_ASIS_ATOMIC_SPEC.md`, leerlo siempre, aunque el spec no lo cite: sus colores, tipografía, medidas, componentes y estados son obligatorios.
8. **Consumos de API ya generados:** si existe `docs/contexto/consumos/README.md`, leerlo. Son consumos de endpoints HTTP que el agente liviano `sdd-consumo-api` generó y una persona aprobó (Clean Architecture, con su contrato y su prueba sin red). Cuando una tarea necesite consumir uno de esos endpoints, **reutilizar** su código de `docs/contexto/consumos/<nombre>/codigo/` (copiarlo y adaptarlo a la estructura del proyecto, sin cambiar su contrato) en vez de escribirlo desde cero, y llevar también su prueba. La carpeta es de solo lectura; los headers `sensitive` se reciben en tiempo de ejecución, nunca se escriben en código ni configuración.

## Paso 1b — Análisis previo y puertas (antes de escribir código)

1. **Análisis:** si hay carpeta de cambio, correr `bash ../_shared/scripts/sdd-lint.sh analizar <carpeta>` (solo lectura). **Cero errores**. Si falla (un `CA` sin tarea o sin método, una tarea que cita un criterio inexistente, un `FR` sin criterio, una tarea `[USn]` sin historia en el spec, pendientes de decisión abiertos), **no se codifica**: el plan quedó incompleto. Si el arreglo es solo de `plan.md` o `tareas.md` y no cambia el delta del spec ni los criterios, se corrige en un commit propio y con OK; si cambia el delta o los criterios, se vuelve a `/sdd-propuesta` (nuevo gate).
2. **Puerta del checklist:** leer `checklist.md`. Si tiene ítems sin marcar, **avisar antes de empezar** (cuántos y cuáles) y preguntar si se sigue. El checklist es del revisor: **esta fase nunca lo modifica**. Seguir con pendientes es decisión del usuario y se anota en el cierre de la fase.
3. **Constitución:** leer los *Principios* de `docs/constitution.md` y el *Chequeo de constitución* del plan. Las reglas que condicionan el código (por ejemplo, pruebas primero) se respetan mientras se construye; una violación aceptada en *Complejidad aceptada* es la única excepción.
4. **Alcance de esta sesión:** las fases de `tareas.md` en orden — Preparación y Base primero; después **una historia por vez, en orden de prioridad** (P1 primero). En un plan con fases, solo las tareas de la fase de esta rama.

## Paso 2 — Cargar la rama del Caso

El plan (o el trailer `SDD-Caso` del commit de propuesta) indica el Caso. Ir a `references/caso1.md`, `caso2.md`, `caso3.md` o `caso4.md` según corresponda (Caso 5 ya resuelto en `/sdd-exploracion` entra como Caso 2 o Caso 3 acá también).

## Paso 3 — Leer el spec como instrucción acotada y construir, pruebas primero

Antes de escribir código, leer del spec de la capacidad las **cuatro secciones que acotan al agente**:

- **Invariantes:** lo que el código nunca puede violar.
- **Límites y defaults:** topes, valores por defecto y qué pasa al excederlos.
- **Modos de falla:** cómo tiene que comportarse el código cuando algo falla.
- **Fuera de alcance:** lo que **no** hay que construir, aunque parezca natural agregarlo.

Después, **por cada tarea de `tareas.md`** (o por unidad coherente de trabajo, sin plan), respetando el orden de fases:

1. **Prueba primero.** Escribir la(s) prueba(s) de los `CA-NN` que cubre la tarea, con el identificador en el nombre o en un marcador (`criterios-y-pruebas.md` §2). Correrlas y **ver que fallan por la razón correcta**. Commit con `bash ../_shared/scripts/sdd-git.sh commit --tipo test --capacidad <cap> --asunto "…" --fase aplicacion --caso <n> --ca "CA-01" --archivos <pruebas> --ejecutar` (el script rechaza este commit si la rama no tiene el commit de propuesta).
2. **Código mínimo** para que pasen. Commit con `sdd-git.sh commit --tipo feat|fix|refactor --capacidad <cap> --asunto "…" --fase aplicacion --caso <n> --ca "…" --archivos <archivos de la tarea> --ejecutar`. Se listan solo los archivos de esta tarea; el script nunca commitea "todo".
3. **Refactorizar** con las pruebas en verde, si hace falta, en commit aparte.
4. **Marcar la tarea `[x]` en `tareas.md`**, en el mismo commit que la termina (así el diff de las tareas acompaña al código).

Commits pequeños, que compilen y pasen lo que antes pasaba. Mientras se construye:

- **Orden y paralelismo:** las tareas `[P]` de una misma fase pueden hacerse en cualquier orden (archivos distintos); las demás, en el orden de `tareas.md`. Al terminar una fase, verificar su **Checkpoint** (para una historia: que funciona y se prueba **sola**, ejecutando su *Prueba independiente*) antes de pasar a la siguiente. La P1 completa es un MVP entregable.

- Reusar código y patrones existentes del proyecto en vez de reinventar — mirar cómo están hechas capacidades vecinas antes de escribir algo nuevo.
- El contrato, los topes y las respuestas de error tienen que coincidir **exactamente** con lo que dice el spec: mismos códigos, mismos límites, mismo comportamiento ante fallas. El spec es la referencia, no una sugerencia. Si el spec referencia un OpenAPI o un DDL, **la implementación debe cumplirlos**; si no puede, es un hallazgo (Paso 4), no un ajuste silencioso.
- No construir nada que el spec no describa. Si parece útil agregar algo, es un cambio aparte (otra rama).
- No tocar archivos fuera del alcance del cambio. Un archivo ajeno que "hay que arreglar de paso" es otro cambio.
- Excepciones a "pruebas primero": configuración, plantillas, documentación y spikes descartables. Decirlo en el commit.

## Paso 4 — Si el código descubre algo que el spec no previó

Pasa: un caso borde que nadie contempló, un límite que no se puede cumplir, una dependencia que no estaba declarada, una contradicción entre dos secciones del spec.

**Detenerse. No codificar alrededor del spec.**

1. Explicar al usuario qué se descubrió y por qué el spec no alcanza.
2. Proponer el ajuste concreto del spec: qué sección y con qué texto.
3. **Pedir OK explícito.** Sin ese OK, no se toca el spec y no se sigue construyendo esa parte.
4. Con el OK: aplicar el ajuste al spec **en su propio commit**: `sdd-git.sh commit --tipo spec --capacidad <cap> --asunto "ajuste: …" --fase aplicacion --caso <n> --ajuste --aprobado "<cita del OK del usuario>" --archivos <spec> --ejecutar` (deja `SDD-Ajuste: aprobado` y registra la aprobación). Registrarlo además en "Ajustes durante la construcción" de `plan.md` si lo hay (qué se descubrió, qué se ajustó, quién lo aprobó). Recién entonces seguir construyendo.

Si el ajuste cambia algo sustancial del cambio (el delta, un invariante, los criterios de aceptación), no es un ajuste: es volver a `/sdd-propuesta` con un nuevo commit de propuesta.

**Nunca reescribir el spec en silencio para que coincida con lo que se construyó.** Es exactamente el error que la regla "spec primero" existe para evitar. El commit separado hace que el ajuste sea visible en el historial.

## Paso 5 — Verificación de división, solo si hubo ajuste

Extensión de las skills (no está en la metodología v4). Solo si en el Paso 4 se ajustó el spec: correr `../_shared/verificacion-division.md` sobre el spec ajustado.

**Esta fase nunca divide specs**, ni siquiera con aprobación: la división se aplica en `/sdd-propuesta`, que es la fase que escribe specs. Si se activa un disparador, terminar el cambio como estaba planeado y **avisarlo en el cierre** para que se evalúe en la próxima Exploración.

## Paso 6 — Gate: pruebas, lint y spec en verde

Correr lo que el proyecto use (buscarlo en `docs/constitution.md` bajo "Comandos útiles", o en `package.json`, `Makefile`, `pyproject.toml`): formato/lint, tipos, pruebas del módulo tocado **y de sus dependientes**, y `bash ../_shared/scripts/sdd-lint.sh`. No dar la fase por terminada si algo falla.

- Si el proyecto no tiene alguno de estos comandos todavía, decirlo explícitamente y proponer crearlo como tarea (no omitirlo en silencio).
- **Todos los `CA-NN` automáticos** deben tener ya una prueba pasando. Los manuales y de medición se ejecutan en `/sdd-verificacion`.
- Si hay plan, las tareas completadas están marcadas `[x]` en `tareas.md` y los **checkpoints** de las fases terminadas se cumplieron (decir cuáles y cómo se comprobaron).

## Cerrar la fase

Mostrar al usuario un resumen de:

- Qué se construyó y los commits de la rama (`git log <tronco>..HEAD --oneline`).
- **Si el spec se tocó o no.** Lo normal es "el spec no se tocó en esta fase". Si hubo ajustes por descubrimiento, listarlos con su aprobación y su commit.
- La cobertura de criterios: qué `CA-NN` ya tienen prueba pasando y cuáles quedan para la verificación; tareas hechas / total por fase e historia; los ítems del checklist que quedaron sin marcar al empezar (si el usuario siguió igual).
- El resultado de la verificación de división, si corrió.
- El resultado de las pruebas, el lint y `sdd-lint.sh`.

Indicar que el siguiente paso es la verificación (se encadena sola, ver `../_shared/ciclo-de-vida.md`). **No mergear al tronco**: el merge pide OK aparte (`ramas-y-commits.md` §4). **Nada se hace contra remotos**: publicar es manual del desarrollador.

## Referencias

- `../_shared/convenciones.md` — regla 3.1 y quién escribe el spec.
- `../_shared/plantilla-spec.md` — secciones que acotan al agente.
- `../_shared/ramas-y-commits.md` — commits, trailers, autorizaciones.
- `../_shared/criterios-y-pruebas.md` — pruebas primero, marcado de `CA-NN`, gates.
- `../_shared/verificacion-division.md` — extensión de las skills (Paso 5).
- `../_shared/plantilla-tareas.md`, `../_shared/plantilla-checklist.md` — formato de `tareas.md` y `checklist.md`.
- `../_shared/scripts/sdd-estado.sh`, `../_shared/scripts/sdd-lint.sh` (`sdd-lint.sh analizar` = `sdd-analizar.sh`).
- `references/caso1.md`
- `references/caso2.md`
- `references/caso3.md`
- `references/caso4.md`
