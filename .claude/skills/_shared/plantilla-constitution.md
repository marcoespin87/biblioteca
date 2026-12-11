# Plantilla de la constitución — `docs/constitution.md`

Un solo documento por proyecto, **dos bloques**: lo que es **normativo** (Principios: se cumple y se audita en cada plan) y lo que es **descriptivo** (Arquitectura: cómo está hecho el sistema). Reemplaza al antiguo `docs/arquitectura.md`.

Copiar esta estructura literal. No renombrar ni reordenar las secciones de primer nivel (`##`).

```markdown
# Constitución: <Nombre del proyecto>

**Versión:** 1.0.0 · **Ratificada:** AAAA-MM-DD · **Última enmienda:** AAAA-MM-DD

## Principios

> Bloque normativo. Cada plan responde contra estos principios en su sección *Chequeo de constitución*. Un principio que un plan viola solo se acepta justificado en *Complejidad aceptada*.

### P1 · <Nombre del principio>
- **Regla:** <qué se exige o qué no puede pasar, en una frase verificable>.
- **Porqué:** <la razón; es lo que evita que una sesión futura la "optimice">.
- **Cómo se comprueba:** <prueba, comando, revisión o criterio observable>.

### P2 · <Nombre del principio>
- **Regla:** …
- **Porqué:** …
- **Cómo se comprueba:** …

### Umbrales y aprobaciones
- **Umbral de cobertura:** <p. ej. 80 % en el código tocado> *(opcional; lo mide `/sdd-verificacion`)*.
- **Aprobadores del Gate 1:** <roles separados por coma; si no se declaran, el Gate 1 es de una sola persona>.

### Gobernanza
- Los principios solo se enmiendan con `/sdd-arquitectura` (rama `arq/`, ADR numerado, gate humano). Nunca como efecto lateral de un cambio funcional.
- **Versionado:** MAYOR = se quita o redefine un principio; MENOR = se agrega uno o se amplía; PARCHE = redacción sin cambio de significado. Cada enmienda actualiza *Versión* y *Última enmienda* y enlaza su ADR.
- **Enmiendas:** <quién las aprueba>. Un principio violado sin justificación en *Complejidad aceptada* es un hallazgo de verificación.
- Regla 3.1: leer el spec antes de proponer; escribir y aprobar el delta del spec antes de codificar.

## Arquitectura

> Bloque descriptivo: el estado actual del sistema, no su historia (la historia son los ADR en `docs/adr/`).

### Patrón y límites
<Patrón arquitectónico, módulos o servicios y sus fronteras, reglas de dependencia.>

### Stack y entorno
<Lenguajes, frameworks, base de datos, proveedor de LLM, restricciones del entorno.>

### Comandos útiles
<Cómo correr, testear, lintear, buildear y medir el proyecto.>

### Flujo de trabajo
- **Tronco de integración:** `<rama>`
- **Rama de releases:** `<rama>` *(opcional)*
- Convención de ramas y commits, estrategia de merge, protecciones: ver `ramas-y-commits.md`.

### Despliegue y reversión
<Cómo se publica, cómo se vuelve atrás (`entrega.md`).>

### Seguridad y datos (transversal)
<Clasificación de datos, reglas de seguridad que aplican a todas las capacidades.>

### Convenciones de UI y estructura del repositorio
<Tokens de UI, estructura de carpetas recomendada. Solo si hay paquetes de diseño.>
<Si existe `docs/contexto/diseno/06_FIGMA_ASIS_ATOMIC_SPEC.md`, escribir aquí: «Especificación visual obligatoria: `docs/contexto/diseno/06_FIGMA_ASIS_ATOMIC_SPEC.md`. Toda pantalla respeta sus colores, tipografía, medidas, componentes y estados.» Se referencia, no se copia.>

### Diagramas C4
<Contexto y contenedores, una sola vez por proyecto, no por HU.>

### ADR
<Enlace a `docs/adr/`.>
```

## Reglas

- **Cada principio tiene los tres campos** (*Regla*, *Porqué*, *Cómo se comprueba*): un principio sin porqué es una regla que el siguiente agente va a cuestionar y probablemente romper; uno sin forma de comprobarlo no se puede auditar. `sdd-lint.sh` lo exige.
- **Identificadores estables `P1`, `P2`, …:** no se renumeran. Un principio retirado se tacha con su ADR; el número no se reutiliza. Los planes lo citan por ese id.
- **Principios, no preferencias.** Entra lo que, si se rompe, el cambio debe justificarse o rechazarse (p. ej. "pruebas antes del código", "sin dependencias nuevas sin auditoría", "una sola fuente de verdad por dato"). Lo que simplemente describe cómo está hecho el sistema va en *Arquitectura*.
- **No se copian artículos de otros proyectos.** Los principios de este documento salen de este proyecto y de sus invariantes transversales.
- **Si el proyecto ya tiene `AGENTS.md` / `CLAUDE.md` con contenido de arquitectura**, ese archivo sigue siendo el documento (ver `convenciones.md`) y adopta estas dos secciones. Si la herramienta generó uno sin ese contenido, se crea `docs/constitution.md` y el archivo de contexto solo lo enlaza.
- **Migración desde `docs/arquitectura.md`:** se renombra a `docs/constitution.md` con un cambio `/sdd-arquitectura`, se separa lo normativo (invariantes transversales, umbral de cobertura, aprobadores) en *Principios* y el resto queda en *Arquitectura*. Mientras no se migre, los scripts siguen leyendo el tronco desde `docs/arquitectura.md` y `sdd-lint.sh` / `sdd-estado.sh` avisan que hay que migrar.
