# Checklist de calidad del spec: Biblioteca base (Angular 21)

**Spec:** `docs/specs/spec-catalogo-libros.md`, `spec-socios.md`, `spec-prestamos.md`, `spec-dashboard.md` · **Plan:** `plan.md` · **Revisor:** propietario del proyecto · **Fecha:** 2026-12-11

## Completitud
- [ ] CHK-001 ¿Cada historia de usuario tiene prioridad, prueba independiente y al menos un escenario Dado/Cuando/Entonces?
- [ ] CHK-002 ¿Están descritos los casos borde y los modos de falla de cada operación nueva?
- [ ] CHK-003 ¿Los límites y defaults nuevos tienen valor y comportamiento al excederlos?

## Claridad
- [ ] CHK-004 ¿No queda ninguna marca NEEDS CLARIFICATION sin resolver en el spec ni en el plan?
- [ ] CHK-005 ¿Cada requisito `FR-NNN` se puede leer de una sola manera?
- [ ] CHK-006 ¿Los términos de dominio (sin devolver, estado efectivo, activo, vencido, disponibles) se usan igual en todo el spec?

## Medibilidad
- [ ] CHK-007 ¿Cada `CA-NN` tiene método de verificación (automática, medición o manual con pasos)?
- [ ] CHK-008 ¿Cada criterio de éxito `SC-NNN` tiene un umbral numérico u observable?
- [ ] CHK-009 ¿Cada `FR` está cubierto por al menos un `CA`?

## Alcance y forma
- [ ] CHK-010 ¿El spec describe QUÉ y POR QUÉ, sin decidir stack, estructura de código ni algoritmos (eso va en el plan)?
- [ ] CHK-011 ¿*Fuera de alcance* dice lo que no se construye (renovaciones, multas, reservas, suspensión automática)?
- [ ] CHK-012 ¿Los invariantes nuevos tienen su porqué y un criterio que intenta violarlos?

## Constitución y dependencias
- [ ] CHK-013 ¿El *Chequeo de constitución* del plan responde a cada principio, y toda violación está en *Complejidad aceptada*?
- [ ] CHK-014 ¿Las dependencias entre los cuatro specs están declaradas y son recíprocas?
- [ ] CHK-015 ¿Se definió cómo se revierte el cambio si toca datos persistentes (claves `biblioteca.v1.*` y `git revert`)?

## Notas
Evaluación del agente (sin marcar; las marca el revisor): CHK-001/002/003 satisfechos (cada historia tiene escenarios con `→ CA`, y cada spec tiene Casos borde, Límites y Modos de falla); CHK-004 satisfecho (lint sin marcadores); CHK-007/009 satisfechos (CA-01..CA-40 con método; todos los FR citados); CHK-013 satisfecho (seis principios `cumple`, sin violaciones); CHK-014 satisfecho; CHK-015 cubierto en la constitución (*Despliegue y reversión*). CHK-006: «activo» excluye vencidos en dashboard y préstamos, y «sin devolver» los incluye; conviene que el revisor lo confirme.

Cierre de F0 (2026-12-11): el propietario aprueba el cierre con los 15 ítems sin marcar. Pendiente suyo: CHK-006 (términos activo / sin devolver). La rama init/biblioteca-angular-base se conserva como historial tras el merge.
