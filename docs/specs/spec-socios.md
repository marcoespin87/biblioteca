# Spec: Socios (lectores)

**Estado:** en desarrollo · **Última revisión:** 2026-12-11

## Propósito
Registrar a las personas habilitadas para pedir libros prestados y controlar su estado (`ACTIVO` o `SUSPENDIDO`). Lo usa el bibliotecario; los préstamos consultan este estado para decidir si un socio puede pedir libros.

## Comportamiento

### Alcance
Un único rol: el bibliotecario (sin autenticación). Cubre la pantalla *Socios* y sus operaciones. Quién puede prestar y cuántos libros puede tener es de `spec-prestamos.md`; aquí solo se guarda el estado.

### Historias de usuario

#### US4 · Registrar y listar socios — Prioridad: P1
**Por qué P1:** sin socios no se pueden registrar préstamos.
**Prueba independiente:** con solo esta historia se abre *Socios*, se ve la lista semilla y se registra un socio nuevo que aparece como `ACTIVO`.
**Escenarios:**
1. **Dado** que es la primera carga, **cuando** se abre *Socios*, **entonces** se ve la lista semilla con nombre, documento, email y estado, incluido al menos un socio `SUSPENDIDO`. → CA-12
2. **Dado** un formulario válido, **cuando** se guarda, **entonces** el socio aparece con estado `ACTIVO`. → CA-13
3. **Dado** un documento que ya existe (aunque cambien guiones o espacios), **cuando** se guarda, **entonces** se rechaza y no se crea el socio. → CA-14
4. **Dado** nombre vacío, email mal formado o documento fuera de rango, **cuando** se guarda, **entonces** se muestran errores por campo. → CA-15
5. **Dado** que el almacenamiento falla al guardar, **cuando** se registra un socio, **entonces** se informa el error y la lista no cambia. → CA-19

#### US5 · Gestionar estado, editar y eliminar — Prioridad: P2
**Por qué P2:** el sistema funciona con la semilla y altas básicas; suspender y corregir datos es el siguiente paso de uso real.
**Prueba independiente:** se suspende y reactiva un socio, se edita su email y se eliminan dos socios, uno sin préstamos pendientes y otro con préstamos sin devolver.
**Escenarios:**
1. **Dado** un socio `ACTIVO`, **cuando** el bibliotecario lo suspende, **entonces** queda `SUSPENDIDO`; al reactivarlo vuelve a `ACTIVO`, y sus préstamos existentes no cambian. → CA-16
2. **Dado** un socio, **cuando** se edita nombre, documento o email con valores válidos, **entonces** se guardan; con un documento de otro socio se rechaza. → CA-17
3. **Dado** un socio sin préstamos sin devolver, **cuando** se elimina y se confirma, **entonces** desaparece; con préstamos sin devolver se bloquea. → CA-18

### Casos borde
- Documento escrito con guiones o espacios distintos → se compara normalizado (FR-103) · CA-14.
- Suspender a un socio que tiene préstamos sin devolver → permitido; los préstamos siguen y pueden devolverse · CA-16.
- Dos socios con el mismo email → permitido (la unicidad es del documento) · CA-17.
- Límites exactos de nombre y documento → Límites y defaults · CA-15.
- Falla del almacenamiento en cualquier escritura → Modos de falla · CA-19.

### Requisitos funcionales
- **FR-101:** El sistema DEBE listar los socios con nombre, documento, email y estado.
- **FR-102:** El sistema DEBE permitir registrar un socio con nombre, documento y email; el estado inicial es `ACTIVO`.
- **FR-103:** El sistema DEBE rechazar un socio cuyo documento, normalizado (sin guiones ni espacios, mayúsculas), coincida con el de otro socio.
- **FR-104:** El sistema DEBE validar nombre, documento y email según *Límites y defaults* y mostrar el error junto al campo.
- **FR-105:** El sistema DEBE permitir cambiar manualmente el estado de un socio entre `ACTIVO` y `SUSPENDIDO`, sin alterar sus préstamos existentes.
- **FR-106:** El sistema DEBE cargar socios semilla (al menos 5, incluido al menos uno `SUSPENDIDO`) cuando no hay datos guardados.
- **FR-107:** El sistema DEBE permitir editar nombre, documento y email de un socio.
- **FR-108:** El sistema DEBE pedir confirmación para eliminar un socio y DEBE bloquear la eliminación si tiene préstamos sin devolver.
- **FR-109:** El sistema DEBE informar el error y no aplicar el cambio cuando el almacenamiento falla al escribir.

### Contrato
| Operación | Quién | Resultado | Entrada / salida |
|---|---|---|---|
| Pantalla *Socios* (`/socios`) | bibliotecario | lista de socios con su estado | Salida: campos de FR-101 |
| Registrar socio | bibliotecario | socio `ACTIVO` o errores de campo | Entrada: nombre, documento, email |
| Cambiar estado | bibliotecario | socio con el nuevo estado | Entrada: socio y estado destino |
| Editar socio | bibliotecario | socio actualizado o error | Mismos campos que registrar |
| Eliminar socio | bibliotecario | socio eliminado o bloqueo | Entrada: socio y confirmación |

Tipos exactos: ver Referencias → `src/app/socios/dominio/socio.ts`.

### Flujo
Abrir *Socios* → ver lista → registrar o editar mediante formulario → cambiar estado desde la fila → eliminar con confirmación (bloqueado si hay préstamos sin devolver).

### Límites y defaults
- Nombre: 1–120 caracteres. Documento: 3–20 caracteres alfanuméricos tras normalizar. Email: formato de correo válido, máximo 120 caracteres.
- Estado por defecto al registrar: `ACTIVO`. Orden por defecto: nombre ascendente.

### Modos de falla
- Documento duplicado o campo inválido → se rechaza con mensaje claro; no se guarda nada.
- Eliminar con préstamos sin devolver → bloqueado con mensaje; el socio no cambia.
- El almacenamiento falla al escribir o está ilegible → mensaje de error visible; no quedan cambios parciales.

### Criterios de éxito
- **SC-003:** un bibliotecario da de alta un socio en menos de 1 minuto sin ayuda.
- **SC-004:** suspender o reactivar a un socio requiere una sola acción desde la lista.

### Supuestos
- El documento es un identificador de la persona (por ejemplo, número de identidad); no se valida contra ninguna entidad externa.
- La suspensión y la reactivación son siempre decisión manual del bibliotecario.

## Invariantes (no negociables)
- **Estados cerrados:** un socio solo puede estar `ACTIVO` o `SUSPENDIDO`. *(Porqué: las reglas de préstamo dependen de un estado sin ambigüedades.)*
- **Documento único:** no hay dos socios con el mismo documento normalizado. *(Porqué: el documento identifica a la persona; duplicarlo permite evadir el tope de préstamos con una segunda ficha.)*
- **Suspender no atrapa libros:** suspender a un socio nunca impide devolver. *(Porqué: bloquear devoluciones dejaría ejemplares fuera de circulación sin motivo.)*

## Decisiones
- 2026-12-11: la suspensión es solo manual — *Porqué: la suspensión automática por vencidos agrega reglas y casos borde; elegido por el propietario para la v1.*
- 2026-12-11: unicidad por documento, no por email — *Porqué: elegido por el propietario; dos socios pueden compartir un correo.*
- 2026-12-11: eliminar un socio con préstamos sin devolver se bloquea — *Porqué: protege el historial en curso; elegido por el propietario.*

## Fuera de alcance
- Suspensión automática por préstamos vencidos o multas.
- Búsqueda y filtros en el listado de socios.
- Historial de préstamos dentro de la ficha del socio.
- Autenticación de los socios o acceso de los socios a la aplicación.

## Referencias
- Dependencias:
  - Depende de: `spec-prestamos.md` (§Contrato · préstamos sin devolver por socio, solo lectura) — para bloquear la eliminación.
  - Usada por: `spec-prestamos.md` — consulta el estado del socio para permitir préstamos nuevos.
- Código: `src/app/socios/`
- Tests: `src/app/socios/**/*.spec.ts`
- Tipos exactos: `src/app/socios/dominio/socio.ts` (a crear).
