# Spec: Dashboard de resumen

**Estado:** en desarrollo · **Última revisión:** 2026-12-11

## Propósito
Mostrar de un vistazo el estado de la biblioteca con cuatro indicadores: total de libros, ejemplares disponibles, préstamos activos y préstamos vencidos. Es de solo lectura y lo usa el bibliotecario como pantalla de inicio.

## Comportamiento

### Alcance
Un único rol: el bibliotecario (sin autenticación). Cubre la pantalla de inicio (`/`). No modifica datos. Los datos y reglas vienen de catálogo y préstamos.

### Historias de usuario

#### US9 · Ver los indicadores — Prioridad: P1
**Por qué P1:** es la única historia de esta capacidad y entrega todo su valor.
**Prueba independiente:** con los datos semilla se abre el inicio y los cuatro números coinciden con los de las listas de libros y préstamos.
**Escenarios:**
1. **Dado** los datos semilla, **cuando** se abre el inicio, **entonces** se muestran el total de libros (títulos), la suma de ejemplares disponibles, los préstamos `ACTIVO` y los `VENCIDO`, con los valores esperados. → CA-34
2. **Dado** el inicio abierto, **cuando** se registra un préstamo o una devolución, **entonces** los indicadores reflejan el cambio sin recargar la página. → CA-35
3. **Dado** que no hay libros ni préstamos, **cuando** se abre el inicio, **entonces** los cuatro indicadores muestran 0. → CA-36

### Casos borde
- Préstamo con fecha límite igual a hoy → cuenta como activo, no como vencido (misma regla que `spec-prestamos.md`) · CA-34.
- Préstamos `DEVUELTO` → no cuentan en activos ni en vencidos · CA-34.
- Datos vacíos → ceros, sin errores ni divisiones · CA-36.
- Falla al leer el almacenamiento → Modos de falla.

### Requisitos funcionales
- **FR-301:** El sistema DEBE mostrar el total de libros, entendido como el número de títulos registrados en el catálogo.
- **FR-302:** El sistema DEBE mostrar el total de ejemplares disponibles, sumando los disponibles de todos los libros.
- **FR-303:** El sistema DEBE mostrar el número de préstamos activos, es decir, los sin devolver que no están vencidos.
- **FR-304:** El sistema DEBE mostrar el número de préstamos vencidos.
- **FR-305:** El sistema DEBE reflejar los cambios de datos en los indicadores sin recargar la página.
- **FR-306:** El sistema DEBE calcular los indicadores con la misma fecha actual y la misma regla de vencimiento que la capacidad de préstamos.

### Contrato
| Operación | Quién | Resultado | Entrada / salida |
|---|---|---|---|
| Pantalla de inicio (`/`) | bibliotecario | cuatro indicadores numéricos | Salida: total de libros, ejemplares disponibles, préstamos activos, préstamos vencidos |

### Flujo
Abrir el inicio → leer libros y préstamos → calcular los cuatro indicadores → mostrarlos; al cambiar los datos, recalcular.

### Límites y defaults
- Los indicadores son números enteros mayores o iguales a 0.
- Mientras se leen los datos se muestra un estado de carga.

### Modos de falla
- Si no se pueden leer los datos, se muestra un mensaje de error en lugar de números; nunca se muestran valores parciales o inventados.

### Criterios de éxito
- **SC-007:** los cuatro indicadores son visibles sin desplazarse en una pantalla de 1280×720.
- **SC-008:** tras registrar un préstamo, el indicador correspondiente cambia en menos de 1 segundo.

### Supuestos
- "Total de libros" cuenta títulos del catálogo, no ejemplares; los ejemplares disponibles se muestran aparte.
- "Préstamos activos" excluye los vencidos, de modo que activos + vencidos = préstamos sin devolver.

## Invariantes (no negociables)
- **Solo lectura:** el dashboard no escribe ni modifica datos. *(Porqué: un resumen que altera lo que resume deja de ser confiable.)*
- **Misma regla que préstamos:** el criterio de vencido es el de `spec-prestamos.md`, sin reglas propias. *(Porqué: dos definiciones de vencido producen números que no coinciden entre pantallas.)*

## Decisiones
- 2026-12-11: "total de libros" cuenta títulos y "activos" excluye vencidos — *Porqué: es la lectura más directa de los cuatro indicadores pedidos, que además se complementan sin solaparse.*

## Fuera de alcance
- Gráficos, series históricas y exportación.
- Enlaces desde los indicadores a listas filtradas.
- Indicadores adicionales (socios activos, libros más prestados).
- Actualización entre pestañas del navegador.

## Referencias
- Dependencias:
  - Depende de: `spec-catalogo-libros.md` (§Contrato · libros y disponibles) — total de libros y ejemplares disponibles; `spec-prestamos.md` (§Flujo · estado efectivo) — préstamos activos y vencidos.
  - Usada por: nadie.
- Código: `src/app/dashboard/`
- Tests: `src/app/dashboard/**/*.spec.ts`
