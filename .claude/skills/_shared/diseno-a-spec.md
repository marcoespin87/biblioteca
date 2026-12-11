# Del contexto de las fases previas al spec (Planificación y Diseño)

> **Extensión de las skills.** El visualizador copia a `docs/contexto/` lo que dejaron Planificación y Diseño (ADR 0008): historias con Gherkin, requisitos, glosario y, por cada historia, un **paquete de diseño** (arquitectura, modelo de datos, contrato de API, seguridad). Ese contexto es **insumo**: `sdd-exploracion` lo lee y `sdd-propuesta` lo convierte en spec, criterios `CA-NN` y plan. Lo que sale de Desarrollo hacia las fases siguientes es el **spec aprobado**; el contexto queda **referenciado** desde él, no copiado.

## 1. Qué es el contexto y dónde vive

Todo vive en `docs/contexto/` (solo lectura; lo escribe el visualizador y queda en el primer commit). **No hay `.zip`, ni se pide el contexto a la persona.** Nombres tal como los generan las fases previas; no se renombran.

```
docs/contexto/
├── 00-manifiesto-contexto.md     qué hay, de dónde vino (SHA-256), Preflight y decisiones del Gate 0
├── preflight.json                lo mismo, legible por máquina
├── planificacion/
│   ├── requisitos_historias.json historias con Gherkin, RF, RNF, glosario, plan del proyecto
│   ├── phase2_handoff_manifest.json  bounded_contexts_ddd, architectural_drivers_nfr, compliance_controls, mvp_sprint1_stories
│   └── glossary.yaml             vocabulario (si existe)
└── diseno/
    ├── phase3_handoff_manifest.json  implementation_order, readiness_gate y trazabilidad por HU (tables, endpoints, components)
    ├── 00_ARQUITECTURA_GLOBAL.md, 02_MODELO_DATOS_GLOBAL.md, 02_SCHEMA_GLOBAL.sql, 03_OPENAPI_GLOBAL.json
    ├── 06_FIGMA_ASIS_ATOMIC_SPEC.md  especificación visual de Figma (si existe): paleta, tipografía, medidas, componentes y pantallas
    └── blueprints/<ID>/          (opcional/heredado; el modelo actual es Global-First sin duplicados ni actas por HU)
```

El **`<ID>` de la historia es el que trae el contexto** (`HU-001`, `US-12`…): se usa tal cual en el spec, en `Historias:` y en el trailer `SDD-HU`. No se renombra a `HU-NNN`.

| Archivo del paquete `blueprints/<ID>/` | Contenido |
|---|---|
| `00_ACTA_APROBACION_DOR.md` | Definition of Ready: criterios de diseño y firmas por rol (`[ ] Aprobado` → `[x] Aprobado`) |
| `01_ARQUITECTURA_C4_Y_ADR.md` | C4 (contexto, contenedores, componentes), diagrama de secuencia, ADR de la historia |
| `02_MODELO_DATOS_ERD.md`, `02_SCHEMA_DDL.sql` | ERD, diccionario de datos y DDL |
| `03_OPENAPI_CONTRATO.json` | Contrato OpenAPI (errores Problem Details; mocks en `03_SIMULADORES_MOCKS.json`) |
| `04_UI_ESPECIFICACION_4_ESTADOS.md` | Estados de pantalla y tokens (el prototipo HTML no se copia) |
| `05_MATRIZ_SEGURIDAD_ACCESOS.md` | Roles y permisos, mitigaciones OWASP, clasificación de datos |
| `06_PLAN_CONSTRUCCION_WBS.md` (global, si existe) | **Solo referencia**: tareas por capa. Ver §3 |

**Precedencia:** `spec` > constitución / ADR > contexto de las fases previas. El contexto es una propuesta hasta que el spec aprobado la recoge; si lo contradice, gana el spec y la corrección se hace en la fase de origen, no a mano en el spec.

**Qué se lee y qué no.** `sdd-contexto.sh` valida e inventaría `docs/contexto/` sin escribir nada. Se lee **solo** lo que pide la tabla de cobertura de la historia en curso (§5); el resto del contexto no se resume ni se vuelca a la conversación.

## 2. HU y capacidad

La unidad de las skills es la **capacidad** (`spec-<capacidad>.md`); la de Diseño es la **HU**.

| Situación | Qué se hace |
|---|---|
| Una HU, capacidad nueva | Nace el spec (Caso 1 o 2) |
| Varias HU de la misma capacidad | Mismo spec; cada HU es una **subcapacidad** (sección nueva en *Comportamiento*) y **un cambio propio**: su rama, su Gate 1, su commit de propuesta |
| Una HU sobre una capacidad que ya existe | Cambio sobre ese spec (Caso 2 si agrega, Caso 3 si cambia lo prometido) |
| Una HU que abarca dos capacidades | Se parte en dos cambios, en orden de dependencia (`/sdd-ramas`) |

La relación se registra en tres lugares: la columna *Historias* del índice `docs/specs/README.md`, la línea `Historias:` de *Referencias* del spec y el trailer `SDD-HU` de los commits.

## 3. Tabla de mapeo: del paquete al spec y a la arquitectura

| Del paquete | Va a | Cómo |
|---|---|---|
| OpenAPI (operaciones, entradas, salidas) | Spec → *Contrato* | Tabla en forma **observable**: operación, quién, respuesta, entrada/salida con su significado. El `.json` se referencia como forma exacta. |
| OpenAPI (errores Problem Details) | Spec → *Modos de falla* | Un ítem por error relevante, con lo que ve quien llama |
| DDL y diccionario de datos | Spec → *Referencias* (forma exacta) | El `.sql` se referencia y luego se implementa como migración. No se copia. |
| Reglas del DDL (`UNIQUE`, `FK RESTRICT`, `CHECK` de estados, baja lógica) | Spec → *Invariantes* y *Límites y defaults* | Cada invariante lleva su porqué |
| ERD | Queda en el paquete | Se referencia; no se duplica en el spec |
| Diagrama de secuencia | Spec → *Flujo* | Resumido en prosa; el diagrama se referencia |
| C4 contexto y contenedores | `docs/constitution.md` | **Una vez por proyecto**, no por HU (en un Caso 1 lo escribe `sdd-propuesta`; después, `sdd-arquitectura`) |
| ADR de la HU | `docs/adr/NNNN-*.md` o *Decisiones* | Si es transversal (p. ej. «monolito modular»), un solo ADR global vía `sdd-arquitectura`; si es propio de la capacidad, *Decisiones* del spec, con fecha |
| UI de 4 estados | Spec → *Contrato* (pantalla), *Flujo*, *Modos de falla* (error) y *Límites* (carga) | Cada estado se vuelve un `CA-NN` |
| Tokens de diseño | `docs/constitution.md` | Convención transversal de UI |
| Prototipo HTML | Spec → *Referencias* | Solo se referencia |
| Especificación visual de Figma (`06_FIGMA_ASIS_ATOMIC_SPEC.md`) | `docs/constitution.md` (*Convenciones de UI*) y Spec → *Referencias* | Se referencia como obligatoria, no se copia. Cada pantalla del alcance genera un `CA-NN` de que respeta su paleta, tipografía y componentes (verificación manual si no hay prueba visual) |
| Matriz de roles | Spec → *Alcance* (roles) y *Contrato* (columna «quién») | Cada fila permitida y cada fila denegada genera un `CA-NN` |
| Restricciones y mitigaciones (baja lógica, filtro por sucursal, BOLA, inyección) | Spec → *Invariantes* | Cada mitigación genera un `CA-NN` que intenta violar el invariante |
| Clasificación de datos | `docs/constitution.md` (Principios o Seguridad y datos) | Transversal |
| Plan WBS (si existe) | `docs/cambios/<tema>-<fecha>/` (`tareas.md` y `plan.md`) | **Es referencia, no alcance.** `sdd-propuesta` decide si lo reutiliza o lo reestructura y se lo presenta a la persona en un gate antes de adoptarlo (Paso 3b). Si lo adopta, las tareas (`TASK-*`) pasan a `tareas.md` como `T0NN`, con su `[USn]` y los `CA-NN` que cubren; las dependencias (`bloqueada_por`) alimentan el *Mapa de ramas*. Si no existe, el plan lo arma `sdd-propuesta` desde el spec |
| Cobertura mínima (p. ej. 80 %) | `docs/constitution.md` (Principios → Umbrales) | Umbral **del proyecto**; `sdd-verificacion` lo mide |
| Acta DoR | Gate 1 de `sdd-propuesta` | Ver §6 |
| `phase3_handoff_manifest.json` | Lo lee `sdd-exploracion` | Orden de implementación (`implementation_order`), estado de cada paquete y firmas. No se copia al spec |
| Gherkin, RF, RNF, glosario y bounded contexts (de Planificación) | Spec (*Alcance*, *Contrato*, vocabulario) y `CA-NN` | El Gherkin se traduce a `CA-NN` (§4); el glosario fija los nombres del spec; los bounded contexts ordenan las capacidades |

## 4. Cómo se derivan los `CA-NN` del paquete

Además de los tipos de `criterios-y-pruebas.md` §1, `sdd-propuesta` crea al menos un criterio por cada:

1. **Operación del contrato** (camino feliz y cada error documentado).
2. **Fila de la matriz de roles**, permitida y denegada (la denegada intenta la acción y espera el rechazo).
3. **Estado de pantalla** (vacío, cargando, éxito, error). Verificación automática si hay prueba de interfaz; si no, manual con pasos exactos.
4. **Mitigación de seguridad** (BOLA/IDOR, inyección, exposición de datos): un criterio que intenta romperla.
5. **Regla del DDL** que sea invariante (unicidad, integridad referencial, baja lógica).
6. **Criterio Gherkin de la HU**, si existe (viene de Planificación): se traduce a `CA-NN`.

Cada `CA-NN` indica en la matriz de trazabilidad de qué archivo del paquete salió. Un ítem del paquete sin criterio es un hueco, igual que un ítem del spec sin criterio.

## 5. Cobertura del paquete (la hace `sdd-exploracion`, antes de proponer)

Antes de escribir un spec a partir del paquete, comprobar y reportar en una tabla corta *requisito de la HU → dónde aparece en el paquete*:

- Cada requisito y cada criterio Gherkin de la HU aparece en el paquete (por ejemplo: «doble aprobación», «MFA», «multimoneda»). Si falta, **no se inventa**: se devuelve al generador del diseño.
- El modelo de datos no es genérico para todas las HU (mismas columnas y nombres derivados solo del título). Señales de plantilla: nombres mal pluralizados, la misma tabla en historias distintas, tablas o APIs «reutilizadas» sin relación con la historia.
- Los roles del acta y de la matriz coinciden con los de la HU.
- **Lo `[Inferido]`.** Si la persona aceptó en el Gate 0 una brecha inferible (glosario, secuencia, C4, RNF), puede derivarse y se marca `[Inferido]` en el spec; **sin esa aceptación no genera un `CA-NN`**. Si la rechazó, se pregunta en el gate del Caso.

Un paquete que no pasa esta revisión **bloquea el gate de `sdd-propuesta`**, como cualquier decisión abierta.

## 6. Gate 1 con varios aprobadores (acta DoR)

- Los roles que deben aprobar se declaran en `docs/constitution.md`, bloque *Principios* → *Umbrales y aprobaciones*: `- **Aprobadores del Gate 1:** Arquitecto de Software, Líder Técnico, Diseñador UI/UX, Oficial de Seguridad`. Sin declaración, el Gate 1 sigue siendo de una sola persona.
- `sdd-propuesta` muestra el diff del spec y los `CA-NN` y pide el OK **a cada rol**. **El agente no firma por nadie:** la marca `[x] Aprobado` (con nombre y fecha) la pone la persona; el agente solo puede editarla si esa persona la pide en el chat.
- El commit de propuesta lleva `--hu HU-0NN` y `--aprobado` con la cita de **cada rol**, por ejemplo `Arquitecto: «…»; Líder técnico: «…»; UI/UX: «…»; Seguridad: «…»`. Queda en `.git/sdd-aprobaciones.log`.
- `sdd-git.sh commit --fase propuesta --hu HU-0NN` **rechaza** el commit mientras el acta tenga `[ ] Aprobado` sin marcar.

## 7. Qué leen las fases siguientes

- **`sdd-aplicacion`:** el spec y, como **formas exactas de solo lectura**, los archivos de `docs/contexto/diseno/` que el spec referencia (migración DDL, OpenAPI y sus mocks) y, para toda pantalla, `06_FIGMA_ASIS_ATOMIC_SPEC.md` si existe. Si el código no puede cumplirlos, es un hallazgo (Paso 4), no un ajuste silencioso.
- **`sdd-verificacion`:** valida el contrato implementado contra el OpenAPI, el esquema migrado contra el DDL, los estados de pantalla y la matriz de roles, mediante los `CA-NN` derivados; y mide el umbral de cobertura que declare `docs/constitution.md`.
- **`sdd-ramas`:** una rama por HU, ordenadas con las dependencias del WBS y las dependencias entre specs.

## 8. Cómo se lee el contexto (sin zip)

El contexto ya está en `docs/contexto/`. **Solo `_shared/scripts/sdd-contexto.sh` lo inventaría** (igual que `sdd-git.sh` es la única puerta de escritura en git); el agente no ejecuta nada de su contenido y no lo modifica.

```
bash ../_shared/scripts/sdd-contexto.sh                    # valida e inventaría; no escribe
bash ../_shared/scripts/sdd-contexto.sh --historia <ID>    # solo el paquete de esa historia
```

| El script… | Detalle |
|---|---|
| **Rechaza** (salida 2) | `docs/contexto/` ausente, sin manifiesto o sin `preflight.json`; o un Preflight con brechas bloqueantes (el visualizador no debería haber arrancado) |
| **Resume** | huella del contexto, caso sugerido, repo legacy y lo que la persona decidió en el Gate 0: *aceptada* (se puede derivar, marcado `[Inferido]`), *rechazada* (no inferir; preguntar) o *pendiente* (no avanzar) |
| **Inventaría** | por historia: archivos del paquete que no están y firmas pendientes del acta. Qué falta ya lo clasificó el Preflight; no se re-juzga |
| **Marca señales de paquete genérico** (§5) | DDL idéntico entre historias, la misma tabla en historias distintas, nombres mal pluralizados |
| **Imprime** | el trailer para el commit de propuesta: `sdd-git.sh commit --insumo "contexto:<suma>"` |

**Qué hace el agente con el resultado**

- Las señales **no son veredicto**: son pistas para la tabla de cobertura de §5, que arma `sdd-exploracion` leyendo el paquete. Una historia `[REVISAR]` con DDL idéntico al de las demás se devuelve a Diseño y bloquea su gate; no se completa inventando.
- **Varias historias:** no se exploran todas juntas. Se ordenan con `implementation_order` y las dependencias del manifiesto de Diseño, y se le pide a la persona cuál va primero; cada una es un cambio con su rama y su Gate 1 (§2). Se carga solo el paquete de la historia elegida (`--historia`).
- **El acta llega con `[ ] Aprobado` sin marcar y así se queda:** el agente no firma (§6). `sdd-git.sh` lee el acta de `docs/contexto/diseno/blueprints/<ID>/`.
- **Contexto que contradice el código o el legado:** no se corrige; queda como pregunta abierta en el gate del Caso.
- **Contexto desactualizado:** si Planificación o Diseño cambian después, el visualizador copia otra versión con otra huella. El trailer `--insumo` deja registrado con cuál se hizo cada propuesta.
- **Repo legacy:** en migración, el código origen está en `legado/` (solo lectura, registrado con `sdd.legado`). La ruta original la heredó el visualizador de Planificación; nadie la vuelve a pedir.
