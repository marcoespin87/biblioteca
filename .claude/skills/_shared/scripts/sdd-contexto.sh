#!/usr/bin/env bash
# sdd-contexto.sh — ÚNICA puerta de las skills SDD para leer el contexto que dejaron Planificación y Diseño.
# El visualizador ya copió ese contexto a docs/contexto/ del repo y lo versionó en el primer commit (ADR 0008).
# Este script SOLO LEE: valida que el contexto esté completo y sin alterar, inventaría los paquetes por historia,
# resume lo que la persona decidió en el Gate 0 y marca señales de paquete genérico. No escribe, no extrae, no usa la red.
# Solo bash + utilidades básicas (grep, cksum); sin Python ni jq.
#
# Uso: bash sdd-contexto.sh [--historia <ID>]
# Códigos de salida: 0 ok (las señales NO son error) · 2 contexto ausente o alterado · 64 uso.

die() { echo "RECHAZADO: $*" >&2; exit 2; }
uso() { echo "USO: $*" >&2; exit 64; }

HIST=""
while [ $# -gt 0 ]; do
  case "$1" in
    --historia) shift; [ -n "${1:-}" ] || uso "--historia necesita un id"; HIST="$1" ;;
    --*) uso "opción desconocida $1" ;;
    *) uso "sdd-contexto.sh [--historia <ID>]" ;;
  esac
  shift
done
[[ -z "$HIST" || "$HIST" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || uso "el id de historia solo puede llevar letras, números, punto, guion y guion bajo"

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
C="$ROOT/docs/contexto"
[ -d "$C" ] || die "no existe docs/contexto/: el visualizador copia ahí el contexto de Planificación y Diseño al preparar el repo. No hay .zip ni otra forma de cargarlo"
MAN="$C/00-manifiesto-contexto.md"
[ -f "$MAN" ] || die "falta docs/contexto/00-manifiesto-contexto.md: el contexto está incompleto"
[ -f "$C/preflight.json" ] || die "falta docs/contexto/preflight.json: el contexto está incompleto"

# ---------------------------------------------------------------- cabecera: lo que dice el manifiesto
campo() { local l; while IFS= read -r l || [ -n "$l" ]; do l="${l%$'\r'}"; [[ "$l" == "- **$1:**"* ]] && { CAMPO="${l#*:** }"; return; }; done < "$MAN"; CAMPO=""; }
campo "Huella"; HUELLA="${CAMPO//\`/}"
campo "Caso sugerido"; CASO="$CAMPO"
campo "Puede continuar"; PUEDE="$CAMPO"
campo "Repositorio legacy"; LEGADO="$CAMPO"
[ -n "$HUELLA" ] || die "el manifiesto no trae la huella del contexto"
[[ "$PUEDE" == sí* ]] || die "el Preflight tenía brechas bloqueantes: el contexto no es válido para trabajar. Se completan en la fase de origen"

echo "== Contexto de las fases previas =="
echo "Huella:          $HUELLA"
echo "Caso sugerido:   $CASO"
echo "Repo legacy:     $LEGADO"
[ -d "$ROOT/legado" ] && echo "                 (copia de solo lectura en legado/; registrada en sdd.legado)"

# ---------------------------------------------------------------- Gate 0: decisiones sobre brechas
echo
echo "== Decisiones del Gate 0 (brechas inferibles) =="
n=0; insumo=""
while IFS= read -r l || [ -n "$l" ]; do
  l="${l%$'\r'}"
  if [[ "$l" =~ ^-\ \*\*([a-z0-9_]+)\*\*\ \(Inferible ]]; then insumo="${BASH_REMATCH[1]}"
  elif [[ -n "$insumo" && "$l" =~ Decisión:\ \*\*([a-z]+)\*\* ]]; then
    d="${BASH_REMATCH[1]}"; n=$((n+1))
    case "$d" in
      aceptada)  echo "  $insumo: ACEPTADA → puede derivarse, marcado [Inferido]" ;;
      rechazada) echo "  $insumo: RECHAZADA → no inferir; preguntarlo en el gate del Caso" ;;
      *)         echo "  $insumo: PENDIENTE → falta decidir; no avanzar" ;;
    esac
    insumo=""
  fi
done < "$MAN"
[ "$n" -gt 0 ] || echo "  Ninguna: el contexto vino completo."

# ---------------------------------------------------------------- inventario de diseño (Global-First o blueprints por historia)
BP="$C/diseno/blueprints"
echo
if [ -d "$BP" ]; then
  echo "== Paquetes de diseño por historia =="
else
  echo "== Entregables globales de Diseño (Global-First) =="
  for g in 00_ARQUITECTURA_GLOBAL.md 02_MODELO_DATOS_GLOBAL.md 02_SCHEMA_GLOBAL.sql 03_OPENAPI_GLOBAL.json 05_SEGURIDAD_GLOBAL.md phase3_handoff_manifest.json; do
    [ -f "$C/diseno/$g" ] && echo "  [OK] docs/contexto/diseno/$g"
  done
  BP=""
fi
ESPERADOS=(00_ACTA_APROBACION_DOR.md 01_ARQUITECTURA_C4_Y_ADR.md 02_MODELO_DATOS_ERD.md 02_SCHEMA_DDL.sql
           03_OPENAPI_CONTRATO.json 04_UI_ESPECIFICACION_4_ESTADOS.md 05_MATRIZ_SEGURIDAD_ACCESOS.md)
declare -A DDL_SUM TABLA_HUS
HUS=()
if [ -n "$BP" ]; then
  for p in "$BP"/*/; do
    [ -d "$p" ] || continue
    id="${p%/}"; id="${id##*/}"
    [ -z "$HIST" ] || [ "$id" = "$HIST" ] || continue
    HUS+=("$id")
  done
  [ -z "$HIST" ] || [ "${#HUS[@]}" -gt 0 ] || die "no hay paquete para la historia $HIST en docs/contexto/diseno/blueprints/"
fi
for id in "${HUS[@]}"; do
  d="$BP/$id"; falta=(); firmas="n/d"
  for f in "${ESPERADOS[@]}"; do [ -f "$d/$f" ] || falta+=("$f"); done
  if [ -f "$d/00_ACTA_APROBACION_DOR.md" ]; then
    firmas=0
    while IFS= read -r l || [ -n "$l" ]; do [[ "$l" == *"[ ] Aprobado"* ]] && firmas=$((firmas+1)); done < "$d/00_ACTA_APROBACION_DOR.md"
  fi
  echo "  $id  firmas pendientes: $firmas  ·  rutas: docs/contexto/diseno/blueprints/$id/"
  [ "${#falta[@]}" -eq 0 ] || echo "      no están: ${falta[*]}  (el Preflight ya clasificó cuáles importan; no lo re-juzgues, anótalo en la tabla de cobertura)"
  if [ -f "$d/02_SCHEMA_DDL.sql" ]; then
    DDL_SUM["$id"]="$(cksum < "$d/02_SCHEMA_DDL.sql")"
    while IFS= read -r l || [ -n "$l" ]; do
      if [[ "$l" =~ [Cc][Rr][Ee][Aa][Tt][Ee][[:space:]]+[Tt][Aa][Bb][Ll][Ee]([[:space:]]+[Ii][Ff][[:space:]]+[Nn][Oo][Tt][[:space:]]+[Ee][Xx][Ii][Ss][Tt][Ss])?[[:space:]]+([A-Za-z0-9_.\"]+) ]]; then
        t="${BASH_REMATCH[2],,}"; TABLA_HUS["$t"]+="${TABLA_HUS[$t]:+ }$id"
      fi
    done < "$d/02_SCHEMA_DDL.sql"
  fi
done

# ---------------------------------------------------------------- señales de paquete genérico (pistas, no veredicto)
echo
echo "== Señales de paquete genérico o incompleto (insumo de la tabla de cobertura) =="
senales=0
declare -A VISTO
for id in "${HUS[@]}"; do
  s="${DDL_SUM[$id]:-}"; [ -n "$s" ] || continue
  if [ -n "${VISTO[$s]:-}" ]; then echo "  [REVISAR] $id tiene un DDL idéntico al de ${VISTO[$s]}"; senales=$((senales+1)); else VISTO["$s"]="$id"; fi
done
for t in "${!TABLA_HUS[@]}"; do
  set -- ${TABLA_HUS[$t]}
  if [ "$#" -gt 1 ]; then echo "  [REVISAR] la tabla '$t' aparece en varias historias: ${TABLA_HUS[$t]}"; senales=$((senales+1)); fi
  [[ "$t" =~ (dads|ss)\"?$ ]] && { echo "  [REVISAR] nombre de tabla mal pluralizado: $t"; senales=$((senales+1)); }
done
[ "$senales" -gt 0 ] || echo "  Ninguna."
echo "  Son pistas: confírmalas leyendo los archivos. Un paquete genérico se devuelve a Diseño; no se completa inventando."

# ---------------------------------------------------------------- trailer
echo
read -r SUMA _ < <(printf '%s' "$HUELLA" | cksum)
echo "Trailer para el commit de propuesta:  --insumo \"contexto:$SUMA\"   (huella completa en docs/contexto/00-manifiesto-contexto.md)"
exit 0
