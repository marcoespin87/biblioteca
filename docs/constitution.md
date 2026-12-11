# Constitución: Sistema de Gestión de Biblioteca

**Versión:** 1.0.0 · **Ratificada:** 2026-12-11 · **Última enmienda:** 2026-12-11

## Principios

> Bloque normativo. Cada plan responde contra estos principios en su sección *Chequeo de constitución*. Un principio que un plan viola solo se acepta justificado en *Complejidad aceptada*.

### P1 · Reglas de negocio con pruebas primero
- **Regla:** toda regla de negocio (stock, tope de préstamos, plazo, vencimiento, unicidad) vive en funciones o servicios de dominio sin dependencia de la UI y se escribe con su prueba fallando antes que el código.
- **Porqué:** las reglas son lo que más cambia y lo que más cuesta ver roto en pantalla; probarlas aisladas y primero evita regresiones silenciosas al reemplazar el repositorio por una API.
- **Cómo se comprueba:** cada `CA-NN` automático tiene una prueba Vitest localizable por `grep CA-NN`; el commit `test(...)` precede al `feat(...)`; la cobertura de las carpetas `dominio/` no baja del umbral.

### P2 · Angular moderno, standalone y zoneless
- **Regla:** sin `NgModules`; componentes standalone con `ChangeDetectionStrategy.OnPush`; estado con signals (`signal`, `computed`, `linkedSignal`); control flow nativo (`@if`, `@for`, `@switch`, `@defer`); `input()`, `output()` e `inject()`; aplicación zoneless.
- **Porqué:** es el estándar fijado para Angular 21 y deja un único modelo de reactividad, previsible y fácil de migrar.
- **Cómo se comprueba:** `npm run lint` (reglas de angular-eslint `prefer-standalone`, `prefer-on-push-component-change-detection`, `prefer-inject`, `prefer-signals`) y `ng build` sin `zone.js` en `polyfills`.

### P3 · Formularios reactivos estrictamente tipados
- **Regla:** todo formulario usa Reactive Forms tipados (`FormGroup<...>` / `NonNullableFormBuilder`); no se usa `any` ni `FormControl<any>`.
- **Porqué:** el tipado estricto detecta en compilación los desajustes entre formulario y modelo de dominio.
- **Cómo se comprueba:** `tsc --noEmit` y `ng build` en modo estricto; regla `@typescript-eslint/no-explicit-any` en error.

### P4 · Acceso a datos solo por la interfaz del repositorio
- **Regla:** ningún componente ni servicio de dominio toca `localStorage`; toda lectura y escritura pasa por las interfaces de repositorio (asíncronas) inyectadas por token; la única implementación que usa `localStorage` es la de infraestructura.
- **Porqué:** permite reemplazar el almacenamiento por una API REST (`httpResource` o `HttpClient`) cambiando una sola clase, sin tocar reglas ni pantallas.
- **Cómo se comprueba:** regla de lint `no-restricted-globals` para `localStorage` fuera de `src/app/core/repositorio/`; revisión del diff de importaciones.

### P5 · Una sola fuente de verdad por dato
- **Regla:** lo que se puede derivar no se persiste: *ejemplares disponibles* y el estado *VENCIDO* se calculan a partir de ejemplares totales, préstamos y la fecha actual.
- **Porqué:** dos copias del mismo dato se desincronizan (stock negativo, vencidos que nadie actualizó) y obligan a barridos y reparaciones.
- **Cómo se comprueba:** los modelos persistidos no contienen campos `disponibles` ni `VENCIDO`; criterios `CA-01`, `CA-29` y `CA-30` lo ejercitan.

### P6 · El tiempo es una dependencia inyectada
- **Regla:** ninguna regla de negocio ni pantalla llama a `Date.now()` ni `new Date()` directamente; usan el servicio `Reloj` (fecha actual a nivel de día).
- **Porqué:** el plazo de 14 días y el vencimiento se prueban en bordes exactos solo si la fecha se controla en la prueba.
- **Cómo se comprueba:** regla de lint que prohíbe `Date.now` y `new Date()` sin argumentos fuera de la implementación del `Reloj`; pruebas con reloj fijo.

### Umbrales y aprobaciones
- **Umbral de cobertura:** 80 % de líneas en las carpetas `dominio/` de cada capacidad *(lo mide `/sdd-verificacion`)*.
- **Aprobadores del Gate 1:** propietario del proyecto.

### Gobernanza
- Los principios solo se enmiendan con `/sdd-arquitectura` (rama `arq/`, ADR numerado, gate humano). Nunca como efecto lateral de un cambio funcional.
- **Versionado:** MAYOR = se quita o redefine un principio; MENOR = se agrega uno o se amplía; PARCHE = redacción sin cambio de significado. Cada enmienda actualiza *Versión* y *Última enmienda* y enlaza su ADR.
- **Enmiendas:** las aprueba el propietario del proyecto. Un principio violado sin justificación en *Complejidad aceptada* es un hallazgo de verificación.
- Regla 3.1: leer el spec antes de proponer; escribir y aprobar el delta del spec antes de codificar.

## Arquitectura

> Bloque descriptivo: el estado actual del sistema, no su historia (la historia son los ADR en `docs/adr/`). Mientras no exista código, describe la arquitectura decidida; se ajusta al construirse.

### Patrón y límites
SPA Angular 21 organizada por capacidad. Cada capacidad (`catalogo`, `socios`, `prestamos`, `dashboard`) tiene `dominio/` (funciones y servicios puros, sin UI ni almacenamiento), `ui/` (componentes standalone y formularios) y rutas propias cargadas con lazy loading. `core/` contiene lo compartido: el `Reloj`, las interfaces de repositorio (una por entidad: libros, socios, préstamos), su implementación sobre `localStorage` con datos semilla y latencia simulada, y los tokens de inyección.

Regla de dependencia: `ui` → `dominio` → interfaces de repositorio (`core`). `dominio` no importa `ui`. `prestamos` depende de `catalogo` y `socios`; `dashboard` depende de las tres; `catalogo` lee del repositorio de préstamos solo para derivar ejemplares disponibles (lectura).

### Stack y entorno
Angular 21 (standalone, zoneless, signals), TypeScript estricto, Reactive Forms tipados, CSS propio con variables (sin librería de UI), Vitest como runner de pruebas, Node LTS y npm. Datos sintéticos de prueba; sin usuarios reales ni información sensible.

### Comandos útiles
- Instalar: `npm install`
- Servir: `npm start` (`ng serve`)
- Pruebas: `npm test` (Vitest); con cobertura: `npm test -- --coverage`
- Lint y tipos: `npm run lint` · `npx tsc --noEmit -p tsconfig.app.json`
- Build: `npm run build` (`ng build`)

### Flujo de trabajo
- **Tronco de integración:** `main`
- Convención de ramas y commits, estrategia de merge, protecciones: ver `ramas-y-commits.md`. Repositorio solo local: sin push ni remotos.

### Despliegue y reversión
Aplicación estática (`ng build`), servible desde cualquier servidor de archivos. Reversión: `git revert` del merge del cambio. Las claves de `localStorage` llevan versión (`biblioteca.v1.*`); un cambio de forma de los datos persistidos incrementa la versión y trae su migración, y un cambio que no la trae no se mergea.

### Seguridad y datos (transversal)
Herramienta de demostración con datos sintéticos: sin autenticación, sin roles y sin información personal real. Los datos viven en claro en el `localStorage` del navegador. Una entrada de usuario nunca se interpreta como HTML (plantillas de Angular, sin `innerHTML`). Si se reemplaza el repositorio por una API real, la autenticación y la protección de datos personales se definen en un cambio de arquitectura previo.

### Convenciones de UI y estructura del repositorio
Estilos globales con variables CSS (colores, espaciado, tipografía) en `src/styles.css`; componentes con estilos propios mínimos. Etiquetas `label` asociadas a cada campo, mensajes de error con `role="alert"` y navegación por teclado. Estructura: `src/app/{core,catalogo,socios,prestamos,dashboard}`; pruebas junto al código como `*.spec.ts`.

### Diagramas C4
Contexto: bibliotecario → SPA Biblioteca → (hoy) `localStorage` del navegador; (futuro) API REST. Contenedores: una sola SPA; el repositorio es el único punto de contacto con el almacenamiento.

### ADR
Registro en `docs/adr/` (todavía sin ADR).
