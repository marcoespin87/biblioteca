# Plantilla del checklist de calidad del spec — `docs/cambios/<tema>-<fecha>/checklist.md`

Es la **"prueba unitaria" del spec**: no pregunta si el código funciona, sino si **lo escrito está bien escrito**: completo, claro, medible y sin decidir cómo se implementa. Se presenta en el **Gate 1** de `/sdd-propuesta`.

**De quién es:** del **revisor humano**. `[x]` significa *"el revisor considera satisfecho este criterio de calidad del requisito"*, **no** que la implementación esté hecha. El agente puede evaluar los ítems y proponer un veredicto, pero **no marca `[x]` por nadie**; la marca la pone la persona (igual que el acta DoR). `/sdd-aplicacion` lee el estado de los ítems como puerta y **nunca los modifica**.

Solo existe si el cambio tiene plan. Sin plan, el agente recorre estas mismas categorías en el chat durante el Gate 1 y deja el resultado (una línea) en el cuerpo del commit de propuesta.

```markdown
# Checklist de calidad del spec: <Tema del cambio>

**Spec:** `docs/specs/spec-<capacidad>.md` · **Plan:** `plan.md` · **Revisor:** <nombre o rol> · **Fecha:** AAAA-MM-DD

## Completitud
- [ ] CHK-001 ¿Cada historia de usuario tiene prioridad, prueba independiente y al menos un escenario Dado/Cuando/Entonces?
- [ ] CHK-002 ¿Están descritos los casos borde y los modos de falla de cada operación nueva?
- [ ] CHK-003 ¿Los límites y defaults nuevos tienen valor y comportamiento al excederlos?

## Claridad
- [ ] CHK-004 ¿No queda ningún `[NEEDS CLARIFICATION]` en el spec ni en el plan?
- [ ] CHK-005 ¿Cada requisito `FR-NNN` se puede leer de una sola manera?
- [ ] CHK-006 ¿Los términos de dominio se usan igual en todo el spec?

## Medibilidad
- [ ] CHK-007 ¿Cada `CA-NN` tiene método de verificación (automática, medición o manual con pasos)?
- [ ] CHK-008 ¿Cada criterio de éxito `SC-NNN` tiene un umbral numérico u observable?
- [ ] CHK-009 ¿Cada `FR` está cubierto por al menos un `CA`?

## Alcance y forma
- [ ] CHK-010 ¿El spec describe QUÉ y POR QUÉ, sin decidir stack, estructura de código ni algoritmos (eso va en el plan)?
- [ ] CHK-011 ¿*Fuera de alcance* dice lo que no se construye?
- [ ] CHK-012 ¿Los invariantes nuevos tienen su porqué y un criterio que intenta violarlos?

## Constitución y dependencias
- [ ] CHK-013 ¿El *Chequeo de constitución* del plan responde a cada principio, y toda violación está en *Complejidad aceptada*?
- [ ] CHK-014 ¿Las dependencias con otros specs están declaradas (y recíprocas)?
- [ ] CHK-015 ¿Se definió cómo se revierte el cambio si toca datos persistentes?

## Notas
<Observaciones del revisor. Un ítem que no aplica se deja sin marcar y se explica aquí; no se borra.>
```

## Reglas

- **Ids `CHK-001`, `CHK-002`, …** únicos. Se pueden agregar categorías e ítems propios del cambio; los de arriba son la base y no se quitan.
- **Gate 1:** quedan pendientes los ítems sin `[x]`. `sdd-analizar.sh` los cuenta y los reporta; el revisor decide si aprueba con alguno pendiente (y lo anota en *Notas*).
- **Por qué existe aparte del lint:** `sdd-lint.sh` mide formato (mecánico). Este checklist mide calidad del contenido (juicio humano). Lo que el lint ya garantiza (marcadores sin resolver, ids con formato) se verifica ahí; el checklist se concentra en lo que requiere criterio.
