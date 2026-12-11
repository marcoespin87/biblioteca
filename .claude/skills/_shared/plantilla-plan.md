# Plantilla del plan — carpeta del cambio `docs/cambios/<tema>-<fecha>/`

**El plan es opcional** (metodología v4, regla 3.3, "regla de proporción"): se crea **solo** si el cambio tiene fases, alternativas o decisiones abiertas. Si no tiene ninguna, no se crea nada de esto: el delta del spec es el plan, y los criterios de aceptación `CA-NN` van en el cuerpo del commit de propuesta (y el reporte de `/sdd-verificacion` en el commit de merge).

Cuando existe, el cambio tiene **su propia carpeta** (como el directorio por feature de spec-kit), con un archivo por cosa:

```
docs/cambios/<tema>-<fecha>/
├── plan.md          siempre      contexto, delta, enfoque técnico, chequeo de constitución, criterios, trazabilidad
├── tareas.md        siempre      tareas de código por fase e historia   (plantilla-tareas.md)
├── checklist.md     siempre      calidad del spec para el Gate 1        (plantilla-checklist.md)
├── research.md      si hay alternativas técnicas reales    (opcional)
└── quickstart.md    si hay validación manual o de humo      (opcional)
```

`<tema>` en kebab-case; `<fecha>` = `AAAA-MM-DD` del día en que nace el plan. **No se renombra la carpeta** si el cambio se retoca después: la fecha marca el nacimiento. El spec **no** vive aquí: sigue en `docs/specs/spec-<capacidad>.md` (el spec es por capacidad y vive más que el cambio).

Usar encabezados en español, siempre los mismos.

## `plan.md`

```markdown
# Plan: <Tema del cambio>

**Fecha:** AAAA-MM-DD
**Estado:** en desarrollo | destilado
**Caso:** 1 | 2 | 3 | 4 (Caso 5 ya resuelto entra como 2 o 3)

## Contexto
<Qué existe hoy, qué se pide cambiar, por qué. Si el cambio parte de un
spec existente, resumir la porción relevante.>

## Delta
<Uno de: AGREGADO | MODIFICADO | ELIMINADO | NULO | 100% del sistema (solo
Caso 1). Una frase de qué significa concretamente en este cambio.>

## Delta del spec escrito
<Qué se escribió en docs/specs/ en esta Propuesta, sin copiarlo: qué spec,
qué sección nació o se reemplazó, y qué sub-secciones se tocaron. Ej.:
"`spec-reservas-salas.md`: sección nueva 'Reservas recurrentes' (Historias,
Contrato, Límites y defaults, Modos de falla) + Decisión fechada + Referencias".
En un cambio sin delta de comportamiento: "solo Decisiones + Referencias;
Comportamiento intacto".>

- **Spec(s):** `spec-<capacidad>.md`
- **Historias nuevas:** US1, US2
- **Requisitos nuevos:** FR-004, FR-005, FR-006   *(ids separados por coma, sin rangos: `sdd-analizar.sh` exige que cada uno tenga un `CA`)*

## Contexto técnico
<Lo que el plan necesita saber para construir. Lo desconocido se marca
[NEEDS CLARIFICATION: pregunta] y se resuelve antes del Gate 1. Lo que ya está
fijado en la constitución no se repite: se cita.>

| Campo | Valor |
|---|---|
| Lenguaje / versión | … |
| Dependencias principales | … |
| Almacenamiento | … |
| Pruebas | … |
| Plataforma de destino | … |
| Rendimiento esperado | … |
| Restricciones | … |
| Escala / alcance | … |

## Chequeo de constitución
<Una fila por cada principio de `docs/constitution.md` (Principios). Veredicto:
`cumple`, `viola` o `no aplica`. Todo `viola` va a *Complejidad aceptada*.
Se hace antes de investigar y se revisa tras definir el enfoque técnico.>

| Principio | Veredicto | Nota |
|---|---|---|
| P1 · <nombre> | cumple | <cómo> |
| P2 · <nombre> | no aplica | <por qué> |

## Complejidad aceptada
<Solo si algún principio quedó en `viola`. Si no hay violaciones: "Ninguna".>

| Violación | Por qué es necesaria | Alternativa más simple descartada |
|---|---|---|
| P1 · … | … | … |

## Decisiones tomadas y enfoque técnico
<Decisiones ya cerradas para este cambio (stack si aplica, dónde vive la
lógica, formato de errores, etc.) y el enfoque técnico general. Alternativas
evaluadas y descartadas, si las hubo (si son largas: `research.md`).>

## Mapa de ramas
<Una fila por rama. En un plan con fases, una rama por fase, en orden de
dependencia (ver `ramas-y-commits.md` §2 y `/sdd-ramas`). En un plan de una
sola fase: una fila. Cada rama corresponde a una o más historias o fases de `tareas.md`.>

| Fase | Rama | Depende de | Spec(s) | Historias / fases de tareas | Estado |
|---|---|---|---|---|---|
| F1 | `feat/<capacidad>-<slug>` | tronco | `spec-<capacidad>.md` | US1 (Fase 3) | pendiente / en curso / mergeada |

## Criterios de aceptación
<Casos concretos y verificables — NO "funciona bien". Se escriben antes de
construir, junto con el delta del spec, para que la verificación no la defina
quien construyó. Cada uno lleva identificador `CA-NN`, la historia a la que
pertenece y método de verificación (automática con ruta de la prueba,
medición con umbral, o manual con pasos). Ver `criterios-y-pruebas.md`.>
- **CA-01** (US1 · FR-004) <condición observable, en forma Dado/Cuando/Entonces si aplica>. Verificación: <automática: ruta::prueba | medición: umbral | manual: pasos>
- **CA-02** (US1 · FR-005) <condición observable>. Verificación: <…>

## Trazabilidad
<La completa /sdd-verificacion. Una fila por criterio; ningún criterio sin fila.>

| Criterio | Requisito | Sección del spec | Prueba | Resultado |
|---|---|---|---|---|
| CA-01 | FR-004 | Contrato · … | `tests/…::test_…` | pendiente |

## Pendientes de decisión
<Preguntas abiertas que necesitan respuesta humana, incluidas las
dependencias o riesgos "por evaluar" que salieron de Exploración y todo
[NEEDS CLARIFICATION] sin resolver. Mientras haya alguna, el gate de
/sdd-propuesta no se aprueba. Dejar la sección vacía si no hay ninguna.>

## Ajustes durante la construcción
<Lo completa /sdd-aplicacion si descubrió algo que el spec no previó: qué se
descubrió, qué ajuste del spec se propuso y quién lo aprobó. Vacío si no hubo.>
```

## Reglas

- **Las tareas no viven en `plan.md`:** están en `tareas.md`. El plan dice *qué y por qué*; las tareas dicen *en qué orden y en qué archivos*. Así el plan se mantiene estable y las tareas (que se marcan al avanzar) generan diffs aislados.
- **Las tareas son de código.** Escribir el spec no es una tarea: ya se hizo en `/sdd-propuesta`, antes de aprobar el plan. Nunca poner "en `/sdd-aplicacion`: agregar la sección al spec".
- **El plan no copia el delta del spec**, lo referencia en "Delta del spec escrito". Si los dos dicen lo mismo con palabras distintas, en algún momento van a divergir.
- **Chequeo de constitución obligatorio** si el proyecto tiene `docs/constitution.md` con principios: una fila por cada principio (`P1`, `P2`…). `sdd-lint.sh` lo comprueba, y una fila `viola` exige al menos una fila en *Complejidad aceptada*. Sin constitución todavía, la sección se omite.
- **Contexto técnico:** un campo desconocido se marca `[NEEDS CLARIFICATION: …]`. Ninguno puede quedar al presentar el Gate 1 (`sdd-lint.sh` lo rechaza).
- **Pendientes de decisión vacío** para poder aprobar. `sdd-analizar.sh` lo comprueba.
- **`research.md`** (opcional): alternativas técnicas comparadas (opción · ventajas · costos · por qué se descartó o eligió). Solo si hay una elección real que justificar; si es transversal, es un ADR (`/sdd-arquitectura`), no un `research.md`.
- **`quickstart.md`** (opcional): los escenarios de validación manual o de humo, con pasos exactos. Cada escenario debería estar cubierto por un `CA-NN` de método *manual*.
- Un plan grande (varias fases) es un plan padre con sub-secciones de fase, pero cada fase se sigue cerrando como su propio cambio acotado (regla 3.3) — no se junta todo en un solo cambio gigante. Las fases siguientes usan esta misma carpeta: no se crea una carpeta por fase.
- **Destilar** (en `/sdd-verificacion`): el delta del spec ya estaba escrito desde la Propuesta, así que destilar es confirmar que el spec describe exactamente lo construido, recortar lo que no se hizo, actualizar **Estado** a `destilado` y dejar una nota de qué quedó en el spec y qué quedó afuera. En un plan con fases, al cerrar cada fase se marcan sus tareas como hechas y el plan sigue `en desarrollo`; pasa a `destilado` recién al cerrar la última fase.
- El plan puede tener alternativas descartadas, dudas y fases futuras — el spec no puede. No confundir los dos documentos.
- Si el usuario aprobó dividir un spec (ver `verificacion-division.md`, extensión de las skills), eso **no es un plan aparte** ni obliga a crear uno: si ya hay plan, va como una tarea más en `tareas.md` ("separar `<subcapacidad>` en `spec-<padre>-<subcapacidad>.md`, en commit aparte"), que se ejecuta en `/sdd-propuesta` antes de escribir el delta, con los siete puntos de control como criterios de aceptación de esa tarea. Si la negó, la decisión fechada va en `Decisiones` del spec.

## Planes del formato anterior (`docs/plan-<tema>-<fecha>.md`)

Los proyectos que ya tienen planes en un solo archivo **no se migran a mitad de un cambio**. Los scripts siguen leyéndolos (con las reglas antiguas). Los planes nuevos usan la carpeta.
