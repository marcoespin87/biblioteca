# Spec: Préstamos y devoluciones

**Estado:** en desarrollo · **Última revisión:** 2026-12-11

## Propósito
Registrar qué socio tiene qué libro, hasta cuándo y cuándo lo devolvió, aplicando las reglas de la biblioteca (stock, estado del socio, tope de préstamos y plazo). Lo usa el bibliotecario; es la capacidad con más reglas de negocio.

## Comportamiento
Subcapacidades: Registrar préstamo · Registrar devolución · Consultar préstamos y vencidos

### Alcance
Un único rol: el bibliotecario (sin autenticación). Cubre la pantalla *Préstamos*. Consume libros (`spec-catalogo-libros.md`) y socios (`spec-socios.md`).

Términos: **sin devolver** = préstamo con estado persistido `ACTIVO`. **Estado efectivo** = `DEVUELTO` si hay fecha de devolución; `VENCIDO` si está sin devolver y hoy es posterior a la fecha límite; `ACTIVO` en cualquier otro caso. `VENCIDO` no se guarda: se deriva al leer.

### Historias de usuario

#### US6 · Registrar un préstamo — Prioridad: P1
**Por qué P1:** es la operación central de la biblioteca y concentra las reglas de negocio.
**Prueba independiente:** con los datos semilla, se presta un libro con ejemplares a un socio `ACTIVO` con menos de 3 préstamos sin devolver, y se comprueba cada rechazo posible.
**Escenarios:**
1. **Dado** un socio `ACTIVO` con menos de 3 préstamos sin devolver y un libro con al menos 1 ejemplar disponible, **cuando** se registra el préstamo, **entonces** queda `ACTIVO` con fecha de préstamo igual a hoy y fecha límite 14 días calendario después, y los disponibles del libro bajan en 1. → CA-20
2. **Dado** un libro con 0 ejemplares disponibles, **cuando** se intenta prestar, **entonces** se rechaza y no se crea el préstamo. → CA-21
3. **Dado** un socio `SUSPENDIDO`, **cuando** se intenta registrar un préstamo, **entonces** se rechaza. → CA-22
4. **Dado** un socio con 3 préstamos sin devolver (aunque alguno esté vencido), **cuando** se intenta un cuarto, **entonces** se rechaza; con 2 se acepta. → CA-23
5. **Dado** un socio `SUSPENDIDO` y un libro sin ejemplares, **cuando** se intenta el préstamo, **entonces** se informan ambos motivos a la vez. → CA-24
6. **Dado** el formulario de préstamo, **cuando** se abren las listas de socio y de libro, **entonces** solo se ofrecen socios `ACTIVO` y libros con ejemplares disponibles. → CA-25
7. **Dado** que el almacenamiento falla al guardar, **cuando** se registra un préstamo, **entonces** se informa el error y no queda ningún cambio. → CA-33

#### US7 · Registrar una devolución — Prioridad: P1
**Por qué P1:** sin devoluciones el stock se agota; cierra el ciclo del préstamo.
**Prueba independiente:** con los datos semilla se devuelve un préstamo sin devolver y se comprueba el estado, la fecha y el stock.
**Escenarios:**
1. **Dado** un préstamo sin devolver (vencido o no), **cuando** se registra la devolución, **entonces** pasa a `DEVUELTO` con fecha de devolución igual a hoy y los disponibles del libro suben en 1. → CA-26
2. **Dado** un préstamo ya `DEVUELTO`, **cuando** se intenta devolver otra vez, **entonces** se rechaza y el stock no cambia. → CA-27
3. **Dado** un socio `SUSPENDIDO` con un préstamo sin devolver, **cuando** se registra la devolución, **entonces** se acepta. → CA-28

#### US8 · Consultar préstamos y vencidos — Prioridad: P2
**Por qué P2:** da visibilidad sobre qué está prestado y qué venció; el flujo de préstamo funciona sin esto.
**Prueba independiente:** con los datos semilla se abre *Préstamos*, se filtra por estado y se cambia la fecha simulada para ver el paso a `VENCIDO`.
**Escenarios:**
1. **Dado** los datos semilla, **cuando** se abre *Préstamos*, **entonces** se listan con libro, socio, fechas y estado efectivo, y se pueden filtrar por estado. → CA-29
2. **Dado** un préstamo cuya fecha límite es hoy, **cuando** se consulta, **entonces** está `ACTIVO`; **cuando** pasa al día siguiente sin devolverse, **entonces** está `VENCIDO`, sin escribir ningún dato. → CA-30
3. **Dado** un préstamo devuelto cuyo libro o socio fue eliminado después, **cuando** se consulta, **entonces** sigue mostrando el título y el nombre de cuando se prestó. → CA-31
4. **Dado** que es la primera carga, **cuando** se abre *Préstamos*, **entonces** hay préstamos semilla coherentes con el stock, al menos uno `ACTIVO`, uno `VENCIDO` y uno `DEVUELTO`. → CA-32

### Casos borde
- Fecha límite que cruza fin de mes o de año (25 dic → 8 ene) → FR-202 · CA-20.
- Socio con exactamente 2 o 3 préstamos sin devolver → FR-205 · CA-23.
- Préstamo vencido que se devuelve → pasa a `DEVUELTO` y libera stock · CA-26.
- Varias reglas violadas a la vez → se muestran todos los motivos · CA-24.
- Último ejemplar prestado → disponibles 0; al devolverlo vuelve a 1 · CA-21, CA-26.
- Falla del almacenamiento al guardar → Modos de falla · CA-33.

### Requisitos funcionales
- **FR-201:** El sistema DEBE permitir registrar un préstamo asociando un socio y un libro.
- **FR-202:** El sistema DEBE fijar la fecha de préstamo en la fecha actual y la fecha límite 14 días calendario después.
- **FR-203:** El sistema DEBE rechazar el préstamo si el libro no tiene ejemplares disponibles.
- **FR-204:** El sistema DEBE rechazar el préstamo si el socio está `SUSPENDIDO`.
- **FR-205:** El sistema DEBE rechazar el préstamo si el socio ya tiene 3 préstamos sin devolver, contando los vencidos.
- **FR-206:** El formulario DEBE ofrecer solo socios `ACTIVO` y libros con ejemplares disponibles; las reglas se aplican igualmente al registrar.
- **FR-207:** El sistema DEBE permitir registrar la devolución de un préstamo sin devolver, guardando la fecha de devolución y pasándolo a `DEVUELTO`.
- **FR-208:** El sistema DEBE actualizar los ejemplares disponibles del libro automáticamente al prestar y al devolver.
- **FR-209:** El sistema DEBE rechazar la devolución de un préstamo que ya está `DEVUELTO`.
- **FR-210:** El sistema DEBE permitir devolver libros a un socio `SUSPENDIDO`.
- **FR-211:** El sistema DEBE listar los préstamos con libro, socio, fecha de préstamo, fecha límite, fecha de devolución y estado efectivo.
- **FR-212:** El sistema DEBE permitir filtrar los préstamos por estado efectivo (`ACTIVO`, `VENCIDO`, `DEVUELTO`).
- **FR-213:** El sistema DEBE considerar `VENCIDO` a un préstamo sin devolver cuando la fecha actual es posterior a su fecha límite, calculándolo al consultar.
- **FR-214:** El sistema DEBE conservar en cada préstamo el título del libro y el nombre del socio al momento de prestar.
- **FR-215:** El sistema DEBE cargar préstamos semilla coherentes con el stock cuando no hay datos guardados.
- **FR-216:** El sistema DEBE informar el error y no aplicar ningún cambio cuando el almacenamiento falla al escribir un préstamo o una devolución.

### Contrato
| Operación | Quién | Resultado | Entrada / salida |
|---|---|---|---|
| Pantalla *Préstamos* (`/prestamos`) | bibliotecario | lista con filtro por estado | Salida: campos de FR-211 |
| Registrar préstamo | bibliotecario | préstamo `ACTIVO` o lista de motivos de rechazo | Entrada: socio y libro |
| Registrar devolución | bibliotecario | préstamo `DEVUELTO` o rechazo | Entrada: préstamo |
| Contar préstamos sin devolver por libro o por socio | catálogo, socios, dashboard | número (solo lectura) | Entrada: libro o socio |

Tipos exactos: ver Referencias → `src/app/prestamos/dominio/prestamo.ts`.

### Flujo
Registrar: elegir socio y libro → validar reglas (estado del socio, tope, stock) → guardar el préstamo con fecha de hoy y límite +14 días. Devolver: elegir un préstamo sin devolver → guardar fecha de devolución y estado `DEVUELTO`. El estado efectivo se calcula en cada lectura con la fecha actual.

### Límites y defaults
- Plazo estándar: 14 días calendario, fijo y no editable. La fecha límite es el último día en que no está vencido.
- Tope: 3 préstamos sin devolver por socio.
- Fechas a nivel de día (sin hora), según la fecha local del navegador.
- Orden por defecto: fecha de préstamo descendente.

### Modos de falla
- Libro sin ejemplares, socio `SUSPENDIDO` o tope alcanzado → se rechaza con todos los motivos aplicables; no se guarda nada.
- Devolver un préstamo ya devuelto → se rechaza con mensaje; el stock no cambia.
- El almacenamiento falla al escribir o está ilegible → mensaje de error visible; ni el préstamo ni la devolución se aplican de forma parcial.
- Libro o socio inexistente al registrar (eliminado por otro medio) → se rechaza con mensaje.

### Criterios de éxito
- **SC-005:** un bibliotecario registra un préstamo en menos de 30 segundos y una devolución en menos de 15, sin ayuda.
- **SC-006:** en ningún estado de los datos los ejemplares disponibles de un libro quedan por debajo de 0.

### Supuestos
- Un mismo socio puede tener dos préstamos sin devolver del mismo libro si hay ejemplares; el tope de 3 es la única restricción por socio.
- No hay renovaciones, multas ni reservas.
- Los préstamos semilla se generan con fechas relativas a la fecha de la primera carga, de modo que siempre haya uno vencido.
- Un único usuario y una única pestaña usan los datos a la vez.

## Invariantes (no negociables)
- **Nunca sin stock:** no se registra un préstamo si el libro no tiene ejemplares disponibles. *(Porqué: prestar lo que no existe deja el inventario en negativo e inutiliza el control.)*
- **Socio suspendido no pide:** un socio `SUSPENDIDO` no puede registrar préstamos nuevos. *(Porqué: es la sanción de la biblioteca; si se evade, la suspensión no sirve.)*
- **Máximo 3 sin devolver:** ningún socio supera 3 préstamos sin devolver, vencidos incluidos. *(Porqué: un socio con libros vencidos no debe poder acumular más.)*
- **VENCIDO no se persiste:** el estado `VENCIDO` se calcula al leer; en datos solo existen `ACTIVO` y `DEVUELTO`. *(Porqué: un estado guardado queda desfasado apenas pasa la fecha y exigiría un proceso que lo corrija.)*
- **Suspender no impide devolver.** *(Porqué: bloquear devoluciones dejaría ejemplares fuera de circulación.)*

## Decisiones
- 2026-12-11: `VENCIDO` se deriva al leer — *Porqué: una sola fuente de verdad y sin barridos; elegido por el propietario.*
- 2026-12-11: el tope de 3 cuenta ACTIVO y VENCIDO (todo lo sin devolver) — *Porqué: elegido por el propietario; un vencido sigue en poder del socio.*
- 2026-12-11: el préstamo guarda título y nombre al momento de prestar — *Porqué: permite eliminar libros y socios devueltos sin dejar el historial ilegible.*
- 2026-12-11: sin renovaciones ni reservas en la v1 — *Porqué: no están en el alcance pedido.*

## Fuera de alcance
- Renovación de préstamos, multas, recargos y reservas o lista de espera.
- Plazos distintos por categoría de libro o de socio.
- Notificaciones o recordatorios de vencimiento.
- Uso concurrente por varias pestañas o usuarios.
- Edición o anulación de un préstamo ya registrado.

## Referencias
- Dependencias:
  - Depende de: `spec-catalogo-libros.md` (§Contrato · libros y ejemplares totales) — stock y títulos; `spec-socios.md` (§Contrato · estado del socio) — habilitación para prestar.
  - Usada por: `spec-catalogo-libros.md` y `spec-socios.md` — conteo de préstamos sin devolver (solo lectura); `spec-dashboard.md` — préstamos activos y vencidos.
- Código: `src/app/prestamos/`
- Tests: `src/app/prestamos/**/*.spec.ts`
- Tipos exactos: `src/app/prestamos/dominio/prestamo.ts` (a crear).
