# Spec: Catálogo de libros

**Estado:** en desarrollo · **Última revisión:** 2026-12-11

## Propósito
Mantener el catálogo de títulos de la biblioteca y permitir encontrarlos: registrar, consultar, buscar, filtrar, editar y eliminar libros, y saber cuántos ejemplares hay y cuántos están disponibles para préstamo. Lo usa el bibliotecario.

## Comportamiento

### Alcance
Un único rol: el bibliotecario (sin autenticación). Cubre la pantalla *Libros* y las operaciones de catálogo. Los préstamos que consumen ejemplares son de `spec-prestamos.md`.

Términos: **sin devolver** = préstamo cuyo estado persistido es ACTIVO (incluye los vencidos). **Ejemplares disponibles** = ejemplares totales − préstamos sin devolver de ese libro.

### Historias de usuario

#### US1 · Registrar y consultar libros — Prioridad: P1
**Por qué P1:** sin catálogo no hay préstamos ni indicadores; es el MVP de todo el sistema.
**Prueba independiente:** con solo esta historia se abre *Libros*, se ve el catálogo semilla y se registra un libro nuevo que aparece en la lista.
**Escenarios:**
1. **Dado** que es la primera carga y no hay datos, **cuando** se abre *Libros*, **entonces** se ve la lista semilla con título, autor, ISBN, categoría, año, ejemplares totales y disponibles. → CA-01
2. **Dado** un formulario válido, **cuando** se guarda, **entonces** el libro aparece en la lista con disponibles igual a totales. → CA-02
3. **Dado** un ISBN que ya existe (aunque cambien guiones o espacios), **cuando** se guarda, **entonces** se rechaza con un mensaje y no se crea el libro. → CA-03
4. **Dado** valores fuera de los límites (título vacío, año o ejemplares fuera de rango), **cuando** se guarda, **entonces** se muestran errores por campo y no se guarda. → CA-04
5. **Dado** que el almacenamiento falla al guardar, **cuando** se registra un libro, **entonces** se informa el error y la lista no cambia. → CA-11

#### US2 · Buscar y filtrar — Prioridad: P2
**Por qué P2:** con un catálogo grande la lista sola no alcanza, pero el sistema funciona sin esto.
**Prueba independiente:** con el catálogo semilla se busca por texto y se combinan filtros; la lista se reduce a lo esperado.
**Escenarios:**
1. **Dado** un libro de autor "García Márquez", **cuando** se busca "garcia marquez", **entonces** aparece en los resultados. → CA-05
2. **Dado** el catálogo, **cuando** se combinan texto, categoría y "solo disponibles", **entonces** se muestran solo los libros que cumplen todo. → CA-06
3. **Dado** un filtro sin coincidencias, **cuando** se aplica, **entonces** se muestra "sin resultados", distinto del mensaje de catálogo vacío. → CA-07

#### US3 · Editar y eliminar libros — Prioridad: P3
**Por qué P3:** corrige errores de carga; no bloquea el flujo de préstamos.
**Prueba independiente:** se edita un libro y se eliminan dos, uno sin préstamos pendientes y otro con préstamos sin devolver.
**Escenarios:**
1. **Dado** un libro con 2 préstamos sin devolver, **cuando** se intenta bajar los ejemplares totales a 1, **entonces** se rechaza; a 2 se acepta. → CA-08
2. **Dado** un libro sin préstamos sin devolver, **cuando** se elimina y se confirma, **entonces** desaparece del catálogo. → CA-09
3. **Dado** un libro con préstamos sin devolver, **cuando** se intenta eliminar, **entonces** se bloquea con un mensaje y el libro queda intacto. → CA-10

### Casos borde
- ISBN escrito con guiones o espacios distintos → se compara normalizado (FR-003) · CA-03.
- Año exactamente en el límite inferior o superior → Límites y defaults · CA-04.
- Ejemplares totales igual al número de préstamos sin devolver → permitido; disponibles queda en 0 · CA-08.
- Catálogo vacío tras eliminar todo → mensaje de catálogo vacío, sin datos semilla nuevos · CA-07.
- Falla del almacenamiento en cualquier escritura → Modos de falla · CA-11.

### Requisitos funcionales
- **FR-001:** El sistema DEBE listar los libros con título, autor, ISBN, categoría, año, ejemplares totales y ejemplares disponibles.
- **FR-002:** El sistema DEBE permitir registrar un libro con título, autor, ISBN, categoría, año y ejemplares totales; los ejemplares disponibles se calculan, no se ingresan.
- **FR-003:** El sistema DEBE rechazar un libro cuyo ISBN, normalizado (sin guiones ni espacios, mayúsculas), coincida con el de otro libro.
- **FR-004:** El sistema DEBE validar los campos según *Límites y defaults* y mostrar el error junto al campo.
- **FR-005:** El sistema DEBE buscar por texto en título, autor e ISBN, sin distinguir mayúsculas ni acentos.
- **FR-006:** El sistema DEBE filtrar por categoría y por disponibilidad (solo libros con al menos un ejemplar disponible), de forma combinable entre sí y con el texto.
- **FR-007:** El sistema DEBE distinguir en pantalla "catálogo vacío" de "sin resultados para el filtro".
- **FR-008:** El sistema DEBE permitir editar un libro, sin permitir ejemplares totales menores que sus préstamos sin devolver.
- **FR-009:** El sistema DEBE pedir confirmación para eliminar un libro y DEBE bloquear la eliminación si tiene préstamos sin devolver.
- **FR-010:** El sistema DEBE cargar un catálogo semilla (al menos 8 libros en al menos 3 categorías) cuando no hay datos guardados.
- **FR-011:** El sistema DEBE informar el error y no aplicar el cambio cuando el almacenamiento falla al escribir.

### Contrato
| Operación | Quién | Resultado | Entrada / salida |
|---|---|---|---|
| Pantalla *Libros* (`/libros`) | bibliotecario | lista con búsqueda y filtros | Salida: libros con campos de FR-001 |
| Registrar libro | bibliotecario | libro creado o errores de campo | Entrada: título, autor, ISBN, categoría, año, ejemplares totales |
| Editar libro | bibliotecario | libro actualizado o error | Mismos campos que registrar |
| Eliminar libro | bibliotecario | libro eliminado o bloqueo | Entrada: libro y confirmación |

Tipos exactos: ver Referencias → `src/app/catalogo/dominio/libro.ts`.

### Flujo
Abrir *Libros* → ver lista → buscar o filtrar → registrar o editar mediante formulario → guardar → la lista refleja el cambio. Eliminar exige confirmación y se bloquea si hay préstamos sin devolver.

### Límites y defaults
- Título y autor: 1–200 caracteres. Categoría: 1–60 caracteres, texto libre; el filtro ofrece las categorías existentes.
- ISBN: 10 o 13 caracteres tras normalizar (dígitos; `X` final admitido en 10). Sin verificación del dígito de control.
- Año: entero entre 1000 y el año actual, ambos inclusive.
- Ejemplares totales: entero entre 1 y 999.
- Orden por defecto: título ascendente.

### Modos de falla
- ISBN duplicado, campo inválido o total por debajo de los préstamos sin devolver → se rechaza con mensaje claro; no se guarda nada.
- Eliminar con préstamos sin devolver → bloqueado con mensaje; el libro no cambia.
- El almacenamiento falla al escribir o está ilegible → mensaje de error visible; no quedan cambios parciales; no se sobrescribe en silencio el contenido existente.

### Criterios de éxito
- **SC-001:** un bibliotecario registra un libro nuevo en menos de 1 minuto sin ayuda.
- **SC-002:** encontrar un libro por parte del título o autor lleva una sola búsqueda, sin recargar la página.

### Supuestos
- El año máximo es el año de la fecha actual del sistema; no se validan ediciones futuras.
- No se verifica el dígito de control del ISBN: se acepta cualquier cadena con el formato indicado.
- Los libros del historial no se ven afectados por editar el catálogo: los préstamos guardan el título al momento de prestar (ver `spec-prestamos.md`).

## Invariantes (no negociables)
- **Disponibles derivado:** los ejemplares disponibles nunca se guardan ni se editan; siempre son totales menos préstamos sin devolver. *(Porqué: dos copias del stock se desincronizan y permiten prestar sin existencias.)*
- **ISBN único:** no hay dos libros con el mismo ISBN normalizado. *(Porqué: el ISBN identifica la edición; los duplicados rompen búsqueda y conteo de stock.)*
- **0 ≤ disponibles ≤ totales:** ninguna operación deja un libro con disponibles negativos o mayores que los totales. *(Porqué: es la garantía de que el stock nunca miente.)*

## Decisiones
- 2026-12-11: ejemplares disponibles se deriva y no se persiste — *Porqué: una sola fuente de verdad; elegido por el propietario en la aclaración.*
- 2026-12-11: eliminar un libro con préstamos sin devolver se bloquea (no hay borrado lógico) — *Porqué: es la opción más simple que protege el historial en curso; elegido por el propietario.*
- 2026-12-11: el catálogo lee préstamos solo para derivar disponibles, y `spec-prestamos.md` depende del catálogo para el stock — *Porqué: el conteo vive donde están los préstamos; la lectura es de solo lectura y no crea un ciclo de escritura.*

## Fuera de alcance
- Gestión de imágenes de portada, descripciones largas o autores como entidad propia.
- Importación o exportación masiva (CSV) de libros.
- Verificación del dígito de control del ISBN.
- Reservas o lista de espera de libros sin ejemplares.
- Paginación del listado en esta versión.

## Referencias
- Dependencias:
  - Depende de: `spec-prestamos.md` (§Contrato · préstamos sin devolver por libro, solo lectura) — para derivar disponibles y bloquear eliminación o reducción de totales.
  - Usada por: `spec-prestamos.md` — consulta stock y títulos; `spec-dashboard.md` — total de libros y ejemplares disponibles.
- Código: `src/app/catalogo/`
- Tests: `src/app/catalogo/**/*.spec.ts`
- Tipos exactos: `src/app/catalogo/dominio/libro.ts` (a crear).
