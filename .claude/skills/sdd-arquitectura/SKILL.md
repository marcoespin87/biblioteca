---
name: sdd-arquitectura
description: Use when the user wants to decide, change or record a transversal decision or to create, migrate or amend the project constitution (principles block and architecture block, versioned): stack, database, LLM provider, module boundaries, deployment, branching or testing conventions (arquitectura, ADR, cambiar de base de datos, definir el flujo de ramas). Runs a dedicated change on its own local branch: an ADR in docs/adr/, the update of docs/constitution.md and an impact analysis over all specs, with a human gate. Not for functional changes.
argument-hint: [descripción del cambio de arquitectura que se quiere decidir o registrar]
---

# sdd-arquitectura — Cambio dedicado de arquitectura

`convenciones.md` dice que la constitución del proyecto "solo se actualiza mediante un cambio dedicado a arquitectura — nunca como efecto lateral de un cambio funcional", pero la v1 no tenía una skill para ese cambio. Esta es.

Lo que decide la arquitectura (stack, capas, fronteras de módulos, base de datos, proveedor de LLM, despliegue, convenciones de ramas y pruebas) **condiciona todos los specs**. Por eso se trata aparte: tiene su propia rama, su propio registro de decisión (ADR) y su propio gate.

Leer `../_shared/convenciones.md` (sección "Constitución del proyecto") y `../_shared/ramas-y-commits.md`.

> **Git solo por script.** Toda escritura en git (crear rama, cambiar de rama, commit, merge, borrar rama, tag, worktree) se hace con `bash ../_shared/scripts/sdd-git.sh <subcomando>`, nunca con `git switch`, `git add`, `git commit`, `git merge`, `git branch` o `git tag` armados a mano. El script simula por defecto, valida las reglas del ciclo y solo ejecuta con `--ejecutar`; los subcomandos sensibles exigen `--aprobado "<cita del OK del usuario>"`. No hay comandos de remoto: nada de push, pull, PR ni `gh`. Las lecturas (`git status`, `git diff`, `git log`, `git show`) sí pueden hacerse directamente. Detalle en `../_shared/ramas-y-commits.md` §0.

## La constitución: dos bloques y quién la enmienda

`docs/constitution.md` (plantilla en `../_shared/plantilla-constitution.md`) es **un solo documento con dos bloques**, y esta es la **única skill que lo enmienda**:

- **Principios (normativo):** reglas con identificador estable (`P1`, `P2`…), cada una con *Regla*, *Porqué* y *Cómo se comprueba*; más *Umbrales y aprobaciones* y *Gobernanza*. Cada plan responde contra ellos en su *Chequeo de constitución*. Enmendarlos cambia lo que se exige a todos los cambios futuros, por eso es una decisión con ADR y gate humano.
- **Arquitectura (descriptivo):** el estado actual del sistema (patrón, stack, comandos, flujo de trabajo, despliegue, C4). Se enmienda cuando el sistema cambia.

La línea `**Versión:** X.Y.Z · **Ratificada:** … · **Última enmienda:** …` se actualiza en cada enmienda: **MAYOR** si se quita o redefine un principio, **MENOR** si se agrega uno o se amplía su alcance, **PARCHE** si es solo redacción o un cambio del bloque Arquitectura sin efecto en los principios. Los identificadores `P<N>` no se renumeran ni se reutilizan: un principio retirado se tacha y enlaza el ADR que lo retiró.

## Cuándo usarla

- Elegir o cambiar el **stack** o una pieza central (base de datos, cola, framework, proveedor de LLM).
- Cambiar las **fronteras entre módulos** o las reglas de dependencia.
- Definir o cambiar el **despliegue**, la reversión, los entornos.
- Definir o cambiar el **flujo de trabajo**: tronco, ramas, estrategia de merge, protecciones.
- Registrar una decisión que ya se tomó y no quedó escrita (ADR retroactivo).
- **Enmendar la constitución:** agregar, cambiar o retirar un principio, un umbral o los aprobadores del Gate 1.
- **Crear o migrar la constitución:** si el proyecto aún tiene `docs/arquitectura.md` (nombre anterior), renombrarla a `docs/constitution.md` y separar lo normativo (invariantes transversales, umbral de cobertura, aprobadores) en el bloque Principios y el resto en Arquitectura.
- **Consolidar lo que traen los paquetes de diseño** de varias HU (C4, ADR, tokens de UI, clasificación de datos, estructura de repo, umbral de cobertura, aprobadores del Gate 1) en `docs/constitution.md` y `docs/adr/`, una sola vez por proyecto (`../_shared/diseno-a-spec.md` §3).

No usarla para un cambio de comportamiento funcional (eso son los Casos 1 a 4) ni para un bug (`/sdd-hotfix`). Si un cambio funcional **necesita** una decisión de arquitectura, se hace **primero** esta, en su propia rama, y el cambio funcional después.

## Paso 1 — Leer el estado actual

1. `bash ../_shared/scripts/sdd-estado.sh`; confirmar rama limpia y tronco actualizado.
2. `docs/constitution.md` (o `docs/arquitectura.md` si todavía tiene el nombre anterior, o el archivo de contexto con contenido de arquitectura) —sus Principios y su Versión— y los ADR existentes en `docs/adr/`. La precedencia es `spec` > arquitectura/ADR > plan: si la decisión nueva contradice un spec, **los specs afectados cambian en este mismo cambio**.
3. El índice de specs: para el análisis de impacto del Paso 3.

## Paso 2 — Plantear la decisión

Con el usuario, dejar explícitos y por escrito:

- **Contexto:** qué problema o presión motiva la decisión.
- **Opciones consideradas** (mínimo dos, incluida "no cambiar"), cada una con sus ventajas, costos y riesgos.
- **Decisión** propuesta y por qué.
- **Consecuencias:** qué se vuelve más fácil, qué más difícil, qué deuda se acepta.
- **Reversibilidad:** cómo se deshace y cuánto cuesta.
- **Tipo de enmienda** (si toca la constitución): qué principios cambian (id y texto antes/después) o qué parte del bloque Arquitectura, y la **versión resultante** según MAYOR / MENOR / PARCHE.

No decidir por el usuario. Si falta información (costo, restricciones de la organización), preguntarla.

## Paso 3 — Análisis de impacto sobre los specs

Recorrer **todos** los specs del índice (no solo el más cercano) y para cada uno decir si la decisión: no lo toca, toca su *Arquitectura propia* o sus *Referencias*, toca un invariante, o lo contradice. El resultado es una tabla:

| Spec | Efecto | Cambio necesario |
|---|---|---|
| `spec-x.md` | Toca Invariantes (concurrencia) | Reescribir invariante con nuevo porqué |

Si la decisión enmienda un principio, recorrer también los **planes abiertos** (`docs/cambios/*/plan.md` en desarrollo): su *Chequeo de constitución* debe seguir respondiendo al texto nuevo (agregar la fila del principio nuevo, o revisar el veredicto).

Un spec contradicho o con invariante afectado **entra en este cambio** (se edita con su decisión fechada). Si el impacto es grande, proponer partirlo en varios cambios y decir el orden.

## Paso 4 — Rama y escritura

1. Proponer la rama `arq/<slug>` (`ramas-y-commits.md` §2) y esperar OK para crearla; pedir la autorización de commits locales.
2. Escribir:
   - **ADR** `docs/adr/NNNN-titulo-en-kebab.md` (numeración correlativa, nunca se renumera ni se borra; una decisión reemplazada pasa a `Estado: reemplazado por NNNN`).
   - **Actualizar `docs/constitution.md`:** el bloque Arquitectura describe el estado resultante (no el historial: eso es el ADR) con los comandos, el despliegue y el flujo de trabajo al día; si cambió un principio, el bloque Principios con su *Regla / Porqué / Cómo se comprueba*, y la línea de **Versión** (y *Última enmienda*) actualizada. Si es una **migración desde `docs/arquitectura.md`**, renombrar el archivo en disco (`mv`; no es una escritura de git) y commitear ambas rutas (la nueva y la eliminada) en el mismo commit.
   - **Specs afectados** (Paso 3), con su `Decisión` fechada que enlaza al ADR.

Plantilla del ADR:

```markdown
# ADR NNNN: <Título de la decisión>

**Estado:** propuesto | aceptado | reemplazado por NNNN · **Fecha:** AAAA-MM-DD

## Contexto
<Qué problema o presión motiva la decisión.>

## Opciones consideradas
1. <Opción A> — ventajas · costos · riesgos
2. <Opción B> — …
3. No cambiar — …

## Decisión
<Qué se decide y por qué esta opción.>

## Consecuencias
<Qué mejora, qué empeora, qué deuda se acepta.>

## Reversibilidad
<Cómo se deshace y cuánto cuesta.>

## Constitución
<Principios agregados, cambiados o retirados (id y texto) y la versión: `X.Y.Z → X.Y.Z`. "Sin cambios en Principios" si solo cambió el bloque Arquitectura.>

## Specs afectados
<Lista de `spec-*.md` tocados y qué cambió en cada uno.>
```

## Consolidar lo que traen los paquetes de diseño

Si el insumo son paquetes `docs/contexto/diseno/blueprints/<ID>/`, no se copia un ADR ni un C4 por HU:

- **ADR iguales en varias HU** (p. ej. «monolito modular») se consolidan en **un** ADR numerado en `docs/adr/`; los paquetes lo citan, no lo repiten. Una decisión propia de una sola capacidad no es de esta skill: va en *Decisiones* del spec, con fecha.
- **C4 de contexto y contenedores:** se unifican en `docs/constitution.md`. Si dos HU dibujan contenedores distintos para el mismo sistema, es una contradicción: se resuelve aquí, con el usuario, antes de seguir.
- **Tokens de UI, clasificación de datos, estructura de repo, umbral de cobertura y aprobadores del Gate 1** pasan a `docs/constitution.md` como convenciones del proyecto.

## Paso 5 — Lint y gate humano

1. `bash ../_shared/scripts/sdd-lint.sh` sin errores.
2. Mostrar: el ADR, el diff de `docs/constitution.md`, el diff de cada spec afectado y la tabla de impacto. Consigna: *"¿esto describe la decisión que tomamos y sus consecuencias?"*. **OK explícito** antes de seguir.

## Paso 6 — Commit y cierre

- Commit con `bash ../_shared/scripts/sdd-git.sh commit --tipo docs --capacidad arq --asunto "<decisión>" --fase propuesta --caso arq --spec <spec afectado> --archivos docs/adr/… docs/constitution.md [specs afectados] --ejecutar` (primero simulando; el script corre el lint y solo admite rutas bajo `docs/`). Si se tocaron specs, pueden ir en commits separados del ADR. La rama se crea con `sdd-git.sh crear-rama arq <tema> <slug> --ejecutar`.
- Si la decisión **exige código** (migrar a otra base, cambiar de proveedor), este cambio solo registra la decisión; el código va por el ciclo normal con su propia rama, que cita el ADR. No se mezclan.
- Verificación y merge: el cierre del cambio sigue la skill `sdd-verificacion` (Pasos 6 y 7), con una DoD recortada a lo que aplica (lint, coherencia entre ADR, arquitectura y specs). **El merge local pide OK explícito**; nada se hace contra remotos.

## Lo que esta skill NO hace

- No implementa la decisión en código.
- No reescribe ADR aceptados (se reemplazan con uno nuevo).
- No toma la decisión por el usuario.

## Referencias

- `../_shared/convenciones.md` — constitución del proyecto, precedencia.
- `../_shared/plantilla-constitution.md` — los dos bloques, versión y gobernanza.
- `../_shared/ramas-y-commits.md` — rama `arq/`, commits, autorizaciones.
- `../_shared/scripts/sdd-estado.sh`, `../_shared/scripts/sdd-lint.sh`.
