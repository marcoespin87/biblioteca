---
name: sdd-propuesta
description: Use right after sdd-exploracion confirmed the Case, or when the user asks to write, review or approve the spec, the acceptance criteria or the plan of a change. Creates the local change branch from the integration trunk, resolves ambiguities with structured clarification questions ([NEEDS CLARIFICATION], max 5 per round with a recommended option), writes the spec delta (prioritized user stories, FR-NNN requirements, edge cases, success criteria) and numbered criteria (CA-NN, each with a verification method), and, when the change has phases or open decisions, its change folder (plan with constitution check, tasks by story, quality checklist), runs the linter and the pre-code analysis, asks for the human approval gate and commits the approved spec as the fixed reference before any code is written. Not for changes whose proposal is already approved on the current branch (that is sdd-aplicacion).
argument-hint: [instrucción completa del cambio a construir; opcional si ya se dio en /sdd-exploracion]
---

# sdd-propuesta — Fase 2: Propuesta de cambio

Segunda fase del ciclo y la que concentra el gate humano principal. Convertir la Exploración confirmada + la instrucción del usuario en lo siguiente, escrito **antes de tocar código** y **dentro de una rama de cambio**:

1. **La rama del cambio**, creada desde el tronco.
2. **El delta del spec**, escrito en `docs/specs/`: historias de usuario priorizadas, casos borde, requisitos `FR-NNN`, criterios de éxito y supuestos. Lo ambiguo se **pregunta** (Paso 4), no se supone.
3. **Los criterios de aceptación** `CA-NN`, concretos, cada uno con su método de verificación.
4. **El plan, solo si hace falta** (regla 3.3): si el cambio tiene fases, alternativas o decisiones abiertas, una carpeta `docs/cambios/<tema>-<fecha>/` con `plan.md` (contexto técnico, chequeo de constitución), `tareas.md` (por historia) y `checklist.md` (calidad del spec para el Gate 1). Si no, el delta del spec *es* el plan y los criterios van en el cuerpo del commit de propuesta.
5. **El commit de propuesta**: una vez aprobado, el spec queda commiteado como punto fijo contra el que se construye y se verifica.

Es la regla 3.1: *leer antes de proponer, escribir antes de codificar*. No tocar código en esta fase.

Leer `../_shared/convenciones.md`, `../_shared/plantilla-spec.md`, `../_shared/ramas-y-commits.md` y `../_shared/criterios-y-pruebas.md` antes de escribir nada, y `docs/constitution.md` del proyecto (Paso 1b). Si el cambio tiene plan: `../_shared/plantilla-plan.md`, `../_shared/plantilla-tareas.md` y `../_shared/plantilla-checklist.md`. Las rutas `../_shared/` son relativas a la carpeta de esta skill.

> **Git solo por script.** Toda escritura en git (crear rama, cambiar de rama, commit, merge, borrar rama, tag, worktree) se hace con `bash ../_shared/scripts/sdd-git.sh <subcomando>`, nunca con `git switch`, `git add`, `git commit`, `git merge`, `git branch` o `git tag` armados a mano. El script simula por defecto, valida las reglas del ciclo y solo ejecuta con `--ejecutar`; los subcomandos sensibles exigen `--aprobado "<cita del OK del usuario>"`. No hay comandos de remoto: nada de push, pull, PR ni `gh`. Las lecturas (`git status`, `git diff`, `git log`, `git show`) sí pueden hacerse directamente. Detalle en `../_shared/ramas-y-commits.md` §0.

## Paso 0 — Estado de git y rama del cambio

1. Correr `bash ../_shared/scripts/sdd-estado.sh` y leer el resultado.
2. **Si ya hay una rama de cambio con trailer `SDD-Fase: propuesta` sobre esta capacidad**, no crear otra: es una propuesta en curso. Retomarla (¿falta aprobar el gate? ¿se están pidiendo cambios?).
3. **Si el árbol de trabajo tiene cambios ajenos** al cambio, detenerse: llevarlos a su propia rama o guardarlos antes de seguir. No mezclar.
4. **Si se está en el tronco**, proponer la rama según `ramas-y-commits.md` §2 (`<tipo>/<capacidad>-<slug>`, tipo según el Caso) y **esperar el OK del usuario**. Luego `bash ../_shared/scripts/sdd-git.sh crear-rama <tipo> <capacidad> <slug>` (simula), mostrar el resultado y repetir con `--ejecutar`. El script parte del tronco de integración y rechaza un árbol sucio.
5. Pedir **una sola autorización** para este cambio: *"¿puedo hacer commits locales en esta rama mientras dure el cambio?"* (`ramas-y-commits.md` §4). El merge, el borrado de ramas y los tags se piden aparte, cada vez. Nada se hace contra remotos.
6. Sin repositorio git: decirlo y pedir al usuario que ejecute él `git init` (el agente no lo hace); no seguir sin él: el estado del ciclo vive en git. Las skills trabajan solo con el repositorio local; los remotos, si existen, se ignoran.

## Paso 1 — Recuperar o re-derivar el Caso

Si en esta misma conversación ya corrió `/sdd-exploracion`, usar el Caso, delta tentativo, invariantes, specs relacionadas y dependencias por evaluar que dejó. Si esta es una sesión nueva sin ese contexto:

1. Leer el estado de git del Paso 0: los trailers `SDD-Caso` de los commits de la rama.
2. Buscar el spec `en desarrollo` más reciente en `docs/specs/`, o la carpeta `docs/cambios/*/` cuyo `plan.md` siga `en desarrollo` (o el `docs/plan-*.md` del formato anterior).
3. Si no hay nada claro, **no adivinar el Caso** — decirle al usuario que falta la Exploración y ofrecer correr `/sdd-exploracion` primero, o pedirle que confirme el Caso directamente.

**Caso 5:** si la Fase 0 de la capacidad todavía no terminó (spec candidato en `en desarrollo` sin revisión humana cerrada), no seguir: la Fase 0 se cierra primero en `/sdd-exploracion`. Si la revisión terminó pero quedan **fixes colaterales** pendientes (spec `en desarrollo`), el único cambio que entra es uno de esos fixes (Caso 3); el resto espera a que el spec quede `desplegado`. Una vez `desplegado`, este cambio entra como Caso 2 o Caso 3.

**Cambio de arquitectura:** si lo pedido modifica la forma transversal del sistema, no es esta skill: ir a `/sdd-arquitectura`.

## Paso 1b — Leer la constitución

Leer `docs/constitution.md`: el bloque **Principios** (cada uno con su regla, porqué y cómo se comprueba, más *Umbrales y aprobaciones*) y su **Versión**. Quedarse con los principios que este cambio puede tocar (los que dejó anotados `/sdd-exploracion`): se responden en el *Chequeo de constitución* del plan (Paso 6).

- **Caso 1 sin constitución:** esta Propuesta la crea con `../_shared/plantilla-constitution.md` (dos bloques: Principios y Arquitectura) y la muestra en el gate.
- **Proyecto con el nombre anterior `docs/arquitectura.md`:** avisarlo. La migración a `docs/constitution.md` la hace `/sdd-arquitectura` en su propia rama, no esta skill.
- **Los principios no se enmiendan acá.** Si el cambio los contradice, el Paso 4 lo resuelve (rediseñar, o violación justificada).

## Paso 2 — Reunir la instrucción completa

`$ARGUMENTS` (o lo que el usuario aporte en el chat) debe describir **qué construir o cambiar**, no solo la idea general que ya dio en Exploración. Si faltan detalles necesarios (mockups, stack a usar, nombres, prioridades), preguntarlos ahora — no en `/sdd-aplicacion`.

## Paso 3 — Cargar la rama del Caso

Ir a `references/caso1.md`, `caso2.md`, `caso3.md` o `caso4.md` según el Caso confirmado en el Paso 1. (El Caso 5, una vez que su Fase 0 terminó, entra acá como Caso 2 o Caso 3 — no existe `references/caso5.md`.) Cada archivo dice qué delta del spec escribir, qué criterios corresponden (y qué contiene el plan, si lo hay) para ese Caso, y qué preguntas abiertas son típicas de él.

## Paso 3b — Si hay paquete de diseño de la historia (contexto de las fases previas)

Si `docs/contexto/diseno/blueprints/<ID>/` existe, es el **insumo** de este paso: seguir `../_shared/diseno-a-spec.md`. El commit de propuesta lleva `--insumo "contexto:<suma>"` (el que imprimió `sdd-contexto.sh` en `/sdd-exploracion`) además de `--hu <ID>`. Lo que la persona aceptó en el Gate 0 como `[Inferido]` se puede derivar y se marca así en el spec; lo que rechazó no se infiere.

1. **Una rama por HU** (`<tipo>/<capacidad>-<slug>`); varias HU de una misma capacidad son cambios sucesivos sobre el mismo spec, cada uno con su Gate 1.
2. **Plan de construcción (WBS) como referencia — gate.** Si `docs/contexto/diseno/06_PLAN_CONSTRUCCION_WBS.md` existe, léelo solo como referencia y **presenta a la persona, antes de escribir `tareas.md`, qué propones: reutilizarlo (qué tareas, con qué cambios) o reestructurarlo (por qué)**. Espera su decisión; el plan se escribe según ella. Si no existe, arma el plan desde el spec y los `CA-NN`.
3. **Aplicar la tabla de mapeo** (§3): la forma observable del contrato, los modos de falla, los invariantes (reglas del DDL, matriz de roles, mitigaciones) y el flujo van al spec; la forma exacta (OpenAPI, DDL, UI, prototipo) se **referencia** en *Referencias* (`Diseño:`), no se copia.
4. **Escribir la HU en el spec:** línea `Historias:` en *Referencias* y columna *Historias* del índice.
5. **Arquitectura transversal** (C4, tokens de UI, clasificación de datos, estructura de repo, umbral de cobertura, aprobadores del Gate 1): en un Caso 1 se escribe en `docs/constitution.md` en esta propuesta; después, solo por `/sdd-arquitectura`. Un ADR transversal repetido en varias HU se consolida en uno solo.
6. **Resultado de la cobertura del paquete** (la dejó `/sdd-exploracion`): si quedó algo sin resolver, es una decisión abierta y **bloquea el gate**.

## Paso 4 — Aclarar con el usuario (clarificación estructurada)

Antes de escribir nada definitivo, **no suponer: preguntar**. Lo que quede ambiguo se marca en el borrador con `[NEEDS CLARIFICATION: pregunta concreta]` y se resuelve acá; **ninguno puede llegar al gate** (`sdd-lint.sh` lo rechaza).

1. **Barrido por categorías.** Revisar el pedido y la Exploración contra esta lista y anotar lo que falta o es ambiguo en cada una:
   - **Alcance y roles:** quién lo usa, en qué modos o ambientes aplica, qué queda fuera.
   - **Datos:** entidades, estados, retención, qué es sensible.
   - **Límites:** topes, timeouts, volúmenes, valores por defecto y **qué pasa al excederlos**.
   - **Modos de falla:** qué se hace cuando algo choca, falla o no responde, y qué ve el usuario.
   - **Casos borde:** vacío, duplicado, concurrente, el límite exacto.
   - **No funcionales:** rendimiento, seguridad, accesibilidad, observabilidad (solo los que el pedido toca).
   - **Dependencias:** con qué otras capacidades interactúa (`convenciones.md`).
   - **Terminología:** términos del dominio con más de un significado.
2. **Preguntar en rondas de hasta 5 preguntas**, ordenadas por impacto (primero las que cambian el alcance o el diseño; los detalles, al final). Cada pregunta lleva **una opción recomendada** con su porqué y las alternativas concretas, para poder responder con una palabra. Ejemplo: *"¿Qué pasa al cancelar una reserva que ya empezó? Recomendado: rechazar con 409 (coherente con el invariante de no solapes). Otras: permitir con aviso; permitir solo a un administrador."* Si tras responder aparecen más dudas, otra ronda. No se preguntan detalles que el código resuelve mejor.
3. **Las respuestas se escriben de vuelta en el spec** (en *Alcance*, *Límites y defaults*, *Modos de falla*, *Invariantes*, *Casos borde*, *Supuestos* o *Fuera de alcance*), reemplazando el marcador. No quedan solo en el chat ni en el plan, y no se deja un "TBD". Lo que el usuario delega y es razonable suponer se anota como **Supuesto**, con su porqué.
4. **Las dependencias o riesgos "por evaluar"** que dejó la Exploración son decisiones abiertas como cualquier otra: se preguntan acá. Mientras alguna siga abierta (en *Pendientes de decisión* del plan, o en el chat si no hay plan), el gate del Paso 9 no se aprueba.
5. **Un conflicto con un invariante de otra spec** detiene la Propuesta: o se rediseña el cambio, o la otra spec cambia en este mismo cambio (o en uno previo), con decisión fechada en las dos.
6. **Un conflicto con un principio de la constitución** no se esconde: se rediseña, o el usuario lo acepta explícitamente como violación y queda justificada en *Complejidad aceptada* (Paso 6).
7. **Reversión** (v2): si el cambio toca datos persistentes o es difícil de deshacer, preguntar ahora cómo se revierte (`entrega.md` §5). La respuesta va a los criterios y al cuerpo del commit de propuesta.

## Paso 5 — Escribir el delta del spec

Escribir el delta directamente en `docs/specs/spec-<capacidad>.md`, siguiendo `plantilla-spec.md` y la tabla de la regla 3.2 que está al final de ese archivo para decidir qué secciones tocar:

- **Comportamiento:** la sección nueva o la porción reemplazada. Para todo cambio que agrega o cambia comportamiento observable, escribir, en este orden y solo las que apliquen:
  1. *Alcance* (roles, modos).
  2. ***Historias de usuario*** — `#### US<N> · <título> — Prioridad: P1|P2|P3`, ordenadas por prioridad y **cada una construible y probable sola**: *Por qué*, *Prueba independiente* y escenarios *Dado/Cuando/Entonces*. La P1 es el MVP. Un cambio chico puede tener una sola historia.
  3. ***Casos borde*** y ***Requisitos funcionales*** (`FR-NNN`: "El sistema DEBE …").
  4. *Contrato*, *Flujo*, *Límites y defaults*, *Modos de falla*, ***Criterios de éxito*** (`SC-NNN`, medibles y sin tecnología), ***Supuestos*** y *Arquitectura propia*.
- **El spec dice QUÉ y POR QUÉ, no CÓMO:** sin elección de stack, estructura de código ni algoritmos internos (eso es del plan: *Contexto técnico* y *enfoque técnico*). Excepción: lo propio de la capacidad que el código no puede expresar mejor (*Arquitectura propia*).
- **Invariantes**, **Fuera de alcance**, **Decisiones** (fechada, con porqué) y **Referencias**, incluidas las dependencias confirmadas ("Depende de / Usada por"), recíprocas en la otra spec.
- **Spec que nace** (Caso 1, o capacidad nueva en Caso 2): crearlo completo con `Estado: en desarrollo` y agregar su fila en `docs/specs/README.md`.
- **Cambio sin delta de comportamiento** (regla 3.2): escribir **solo** la entrada de *Decisiones* y las *Referencias*, sin historias ni `FR`. *Comportamiento* queda intacto, palabra por palabra. El criterio de paridad va con los criterios de aceptación (Paso 6).
- **No tocar** las secciones del spec que describen lo que no cambia. Los ids `US`/`FR`/`SC` ya existentes no se renumeran: los nuevos continúan la numeración.
- **Revisar las cuatro secciones que acotan al agente** (*Invariantes*, *Límites y defaults*, *Modos de falla*, *Fuera de alcance*): si el cambio agrega comportamiento y el delta no dice nada en ninguna de ellas, casi seguro está incompleto.
- **No escribir estados transitorios** en el spec ("implementación a medias", "todavía sin endpoint"): eso va en el plan o en el mensaje del commit.

**Si hay una división de spec aprobada** (extensión de las skills, ver `../_shared/verificacion-division.md`): aplicarla **antes** de escribir el delta, en un commit propio (`sdd-git.sh commit --tipo spec --capacidad <cap> --asunto "dividir …" --fase propuesta`) que no toca código ni contiene el delta.

## Paso 6 — Criterios, plan, tareas y checklist (regla de proporción)

**Criterios de aceptación, siempre:** con identificador `CA-NN`, condición observable, **método de verificación** (automática con la ruta prevista de la prueba, medición con umbral, o manual con pasos) y **la historia y el requisito a los que pertenece**: `**CA-03** (US1 · FR-004) …` (formato y tipos que casi siempre faltan en `../_shared/criterios-y-pruebas.md` §1). Nunca "funciona bien". Son los que `/sdd-verificacion` va a usar después; si quedan vagos acá, la verificación no tiene con qué trabajar.

**Si hay paquete de diseño**, derivar los `CA-NN` según `../_shared/diseno-a-spec.md` §4 (operaciones y errores del contrato, filas de la matriz de roles permitidas y denegadas, estados de pantalla, mitigaciones de seguridad, reglas del DDL, criterios Gherkin de la HU) y anotar de qué archivo del paquete sale cada uno.

**Cobertura del spec** (se comprueba antes del gate):
- Cada ítem nuevo de *Contrato*, *Límites y defaults*, *Modos de falla* y *Casos borde* tiene al menos un criterio, y cada invariante nuevo uno que intenta violarlo.
- **Cada `FR-NNN` nuevo tiene al menos un `CA`.**
- **Cada historia tiene su prueba independiente** (la P1 sin excepción), y cada escenario Dado/Cuando/Entonces del spec remite a su criterio (`→ CA-NN`).
- Un ítem sin criterio es un hueco: agregarlo ahora.

Los criterios van **en `plan.md` si hay plan; si no, en el cuerpo del commit de propuesta** (`plantilla-reporte.md`).

**¿Hace falta plan?** Crear la carpeta `docs/cambios/<tema>-<fecha>/` (fecha de hoy) **solo** si el cambio tiene **fases, alternativas o decisiones abiertas** (regla 3.3). Si no tiene ninguna, no crear nada: el diff del spec más los criterios es la propuesta, el enfoque técnico (si hace falta explicarlo) va con los criterios en el cuerpo del commit de propuesta, y el checklist de calidad se recorre en el chat del Gate 1.

Si hay plan, la carpeta lleva (`../_shared/plantilla-plan.md`):

- **`plan.md`**, con:
  - **Caso** y **Delta** explícitos (AGREGADO / MODIFICADO / ELIMINADO / NULO / 100%).
  - **Delta del spec escrito:** qué spec y qué secciones se escribieron en el Paso 5, **referenciado, no copiado**, más las líneas `Historias nuevas:` y `Requisitos nuevos:` (ids separados por coma, sin rangos).
  - **Contexto técnico:** lenguaje, dependencias, almacenamiento, pruebas, plataforma, rendimiento, restricciones y escala. Lo que ya fija la constitución se cita, no se repite. Lo desconocido es un `[NEEDS CLARIFICATION]` que el Paso 4 ya debió resolver.
  - **Chequeo de constitución:** una fila por **cada principio** de `docs/constitution.md` con veredicto `cumple`, `viola` o `no aplica`. Se hace antes de elegir el enfoque y se revisa después. **Toda violación va a *Complejidad aceptada*** (violación, por qué es necesaria, alternativa más simple descartada) y se muestra en el gate; sin esa justificación el lint la rechaza.
  - **Decisiones tomadas y enfoque técnico**, **Mapa de ramas** (una rama por fase; ver `/sdd-ramas`), **Criterios de aceptación** y la tabla de **Trazabilidad** (`FR → CA → prueba`, la completa `/sdd-verificacion`), **Pendientes de decisión** (vacío para poder aprobar).
- **`tareas.md`** (`../_shared/plantilla-tareas.md`): tareas **de código** (escribir el spec no es una tarea: ya está hecho) como `- [ ] T001 [P] [US1] descripción con ruta (cubre CA-01)`, en fases **Preparación → Base (con checkpoint) → una fase por historia en orden de prioridad (con *Meta*, *Prueba independiente* y checkpoint) → Pulido**. Las pruebas de una historia van antes de su implementación. **Con paquete de diseño**, las tareas del WBS (`TASK-BD/BE/FE/QA-NN`) son la base: se renumeran `T0NN`, se les agrega `[USn]` y los `CA-NN` que cubren, y su `bloqueada_por` ordena las fases y alimenta el *Mapa de ramas*.
- **`checklist.md`** (`../_shared/plantilla-checklist.md`): la calidad del spec para el Gate 1. **El agente puede evaluar cada ítem y proponer un veredicto con su evidencia, pero no escribe `[x]`**: la marca la pone el revisor.
- **`research.md`** y **`quickstart.md`**: solo si hay alternativas técnicas reales que comparar o escenarios de validación manual. Si la alternativa es transversal, es un ADR (`/sdd-arquitectura`), no un `research.md`.

**Si el cambio es una fase de un plan padre que ya existe** (carpeta con `plan.md` en `en desarrollo` y fases pendientes): **no crear otra carpeta**. Usar esa, decir qué fase se propone, escribir el delta del spec de esa fase, tomar sus criterios y tareas del plan (ajustándolos ahí si hace falta, dentro del mismo gate). La rama de la fase es la que figura en su *Mapa de ramas*.

Si no hay plan, dejar igual explícitos en la respuesta, para el gate: **Caso**, **Delta**, qué se escribió en el spec (historias, `FR`) y los **criterios de aceptación**.

## Paso 7 — Verificación de división sobre el spec con el delta escrito

Extensión de las skills (no está en la metodología v4). Correr `../_shared/verificacion-division.md` sobre el spec **tal como quedó con el delta escrito**. Los disparadores de tamaño y de subcapacidades los mide `bash ../_shared/scripts/sdd-lint.sh` (Paso 8); los cinco criterios los evalúa el agente.

- Si `/sdd-exploracion` ya recomendó una división y el usuario la aprobó, ya se aplicó en el Paso 5, antes del delta.
- Si el usuario la negó, dejar la decisión fechada en `Decisiones` del spec, como parte del delta.
- Si el delta activa un disparador que antes no estaba, evaluar los cinco criterios y **recomendar**, preguntándole al usuario antes del gate. Si aprueba, aplicar la división y reescribir el delta sobre el spec dividido.
- Si no se recomienda dividir, reportarlo en una línea y **no registrar nada en el spec**.

## Paso 8 — Lint y análisis deterministas

1. Correr `bash ../_shared/scripts/sdd-lint.sh` desde la raíz del proyecto. **Cero errores** para presentar el gate: formato de la línea de Estado, secciones y orden, invariantes con su porqué, decisiones con fecha, historias con prioridad y escenarios, ids `FR`/`SC`/`CHK`/`T`, **ningún `[NEEDS CLARIFICATION]` sin resolver**, versión y principios de la constitución, *Chequeo de constitución* completo, índice coherente, nombre de la carpeta del cambio. Los AVISO se leen y se comentan, no bloquean.
2. Si hay carpeta de cambio, correr también `bash ../_shared/scripts/sdd-lint.sh analizar` (solo lectura). **Cero errores**: todo `CA` con método y con al menos una tarea, ninguna tarea cita un `CA` inexistente, todo `FR` nuevo tiene criterio, las tareas `[USn]` apuntan a historias que existen y *Pendientes de decisión* está vacío. Los AVISO (tareas `[P]` sobre el mismo archivo, ítems del checklist sin marcar) se comentan en el gate.

Corregir antes de pedir la aprobación: es trabajo mecánico que no debe consumir la atención del revisor. `sdd-git.sh` repite ambos controles al commitear y **rechaza el commit de propuesta** si fallan.

## Paso 9 — Gate: aprobación humana del diff del spec (+ plan, si existe)

Este es el **gate humano principal del ciclo**. Mostrar:

1. **El diff del spec** (`git diff docs/specs/`, o el texto completo si el spec nació en esta fase): historias priorizadas, `FR`, casos borde, criterios de éxito.
2. Los criterios de aceptación `CA-NN`. Si hay plan: `plan.md` completo o un resumen fiel (delta, contexto técnico, mapa de ramas, criterios, decisiones), las **tareas por historia** (resumen de fases y checkpoints) y la tabla de **Complejidad aceptada**, si hay violaciones de principios.
3. **El checklist de calidad** (`checklist.md`; sin plan, el recorrido de sus categorías en el chat): qué ítems el agente evalúa como satisfechos y con qué evidencia, cuáles no, y los que quedan **para que el revisor marque**. Aprobar con ítems pendientes es decisión del revisor y se anota en *Notas*.
4. El resultado del Paso 7 y del Paso 8 (lint y análisis).
5. La rama propuesta o creada, y el plan de reversión si aplica.

**Con paquete de diseño, el gate es de varios roles.** Los roles que deben aprobar los declara `docs/constitution.md` (*Principios → Umbrales y aprobaciones → Aprobadores del Gate 1*); se pide el OK a **cada uno** y se completa el acta `00_ACTA_APROBACION_DOR.md`. **El agente no firma por nadie:** la marca `[x] Aprobado` la pone la persona. Sin aprobadores declarados, el gate es de una sola persona.

Pedir **aprobación explícita**, con esta consigna para quien revisa: *"mira el diff del spec y dime si describe lo que queremos construir"*. No avanzar a `/sdd-aplicacion` sin ese OK — no asumirlo por silencio ni por un cambio de tema. Mientras haya decisiones abiertas (en el plan o en el chat) o un `[NEEDS CLARIFICATION]`, no se puede aprobar.

**Si el revisor pide cambios**, se corrigen en el spec (y en el plan, las tareas y el checklist, si existen), se vuelve a correr el lint y el análisis y se vuelve a mostrar el diff. Es el momento más barato para corregir: todavía no hay código escrito.

## Paso 10 — Commit de propuesta (solo tras el OK del gate)

Con el OK del Paso 9 y la autorización de commits locales del Paso 0:

1. Verificar con `git status` que solo están los archivos de la propuesta: specs, índice, la carpeta `docs/cambios/<tema>-<fecha>/` si hay plan, la constitución si nació. **Ningún código** (el script lo rechaza: un commit de propuesta solo admite rutas bajo `docs/`).
2. Commit `spec(<capacidad>): <delta en imperativo>` con los trailers `SDD-Caso`, `SDD-Fase: propuesta`, `SDD-Spec`, `SDD-Plan` (la ruta de `plan.md`, si hay), `SDD-CA` (la lista de criterios) y `SDD-HU` (si hay paquete). Se listan con `--archivos` el spec, el índice y **todos los archivos de la carpeta del cambio**. Con paquete: `--hu HU-0NN` y `--aprobado` con la cita de **cada rol**; `sdd-git.sh` rechaza el commit si el acta aún tiene `[ ] Aprobado`. Si la constitución nació, anotar su versión en el cuerpo. Formato en `../_shared/ramas-y-commits.md` §3.
3. Ese commit es el **punto fijo** del spec aprobado. Todo ajuste posterior del spec es un commit distinto, con OK explícito (`/sdd-aplicacion` Paso 4). Las tareas se marcan `[x]` después, en los commits de aplicación.
4. **Nada de push ni de PR**: el repo es solo local. El registro del cambio es el historial: el commit de propuesta lleva los criterios `CA-NN` en su cuerpo (si no hay plan) y el reporte de verificación irá en el commit de merge.

## Cerrar la fase

Confirmar que el delta quedó commiteado en la rama, el hash del commit de propuesta y dónde quedaron los criterios (`plan.md` de la carpeta del cambio, o el cuerpo del commit de propuesta) y, si hay plan, las tareas (`tareas.md`). **Con el gate aprobado y el commit hecho, la siguiente skill (`sdd-aplicacion`) se invoca sola**, salvo que el usuario pida detenerse: construirá **acotada por ese spec**, pruebas primero, sin reescribirlo.

## Referencias

- `../_shared/convenciones.md` — regla 3.1, dependencias entre specs, planes, ramas.
- `../_shared/plantilla-spec.md` — formato del spec, sub-secciones, regla 3.2.
- `../_shared/plantilla-plan.md`, `../_shared/plantilla-tareas.md`, `../_shared/plantilla-checklist.md` — solo si el cambio tiene plan (carpeta `docs/cambios/<tema>-<fecha>/`).
- `../_shared/plantilla-constitution.md` — constitución del proyecto (principios y arquitectura).
- `../_shared/ramas-y-commits.md` — rama, commits, trailers, autorizaciones.
- `../_shared/criterios-y-pruebas.md` — criterios `CA-NN`, tipos que faltan, cobertura.
- `../_shared/plantilla-reporte.md` — cuerpo del commit de propuesta.
- `../_shared/verificacion-division.md` — extensión de las skills (Paso 7).
- `../_shared/diseno-a-spec.md` — paquete de diseño por HU: mapeo al spec, derivación de `CA-NN`, Gate 1 con varios roles.
- `../_shared/scripts/sdd-lint.sh` (y `sdd-lint.sh analizar` = `sdd-analizar.sh`), `../_shared/scripts/sdd-estado.sh`.
- `references/caso1.md` — desde cero
- `references/caso2.md` — funcionalidad nueva
- `references/caso3.md` — modificación de un requerimiento existente
- `references/caso4.md` — migración de lenguaje
