#!/usr/bin/env bash
# sdd-analizar.sh — análisis de consistencia SOLO LECTURA entre spec, plan, tareas y checklist de un cambio,
# ANTES de escribir código. No modifica nada.
# Uso: bash sdd-analizar.sh [carpeta-del-cambio ...]     (por defecto: todas las de docs/cambios/; se corre desde la raíz)
#      bash sdd-lint.sh analizar [carpeta-del-cambio ...]   (misma cosa)
# Salida: una línea por hallazgo:  ERROR|AVISO  archivo[:línea]  mensaje   · exit 1 si hay algún ERROR.
#
# Comprueba (lo que se puede decidir sin criterio humano):
#   1. cada CA-NN del plan tiene método de verificación
#   2. cada CA-NN está cubierto por al menos una tarea; ninguna tarea cita un CA que el plan no define
#   3. cada FR listado en "Requisitos nuevos" existe en el spec y lo cita al menos un CA
#   4. cada [USn] de las tareas existe como historia en el spec; cada historia nueva tiene fase de tareas
#   5. "Pendientes de decisión" está vacío (si no, el Gate 1 no se aprueba)
#   6. dos tareas [P] de una misma fase no tocan el mismo archivo
#   7. el checklist: cuántos ítems quedan sin marcar (los marca la persona; el agente no)

ROOT="."
if [ "$#" -gt 0 ]; then dirs=("$@"); else
  dirs=(); for d in "$ROOT"/docs/cambios/*/; do [ -d "$d" ] && dirs+=("${d%/}"); done
fi

analizar() {
  local dir="$1" base plan tareas check specs s us fr ca
  base="${dir#./}"
  plan="$dir/plan.md"; tareas="$dir/tareas.md"; check="$dir/checklist.md"
  if [ ! -d "$dir" ]; then echo "ERROR  $base  no existe la carpeta del cambio"; return; fi
  for f in plan tareas checklist; do [ -f "$dir/$f.md" ] || echo "ERROR  $base  falta $f.md"; done
  [ -f "$plan" ] && [ -f "$tareas" ] || return

  # --- 1 y 2. Criterios definidos, método de verificación y cobertura por tareas ---
  local definidos cubiertos citados
  definidos=$(awk '/^## Criterios de aceptaci/ {en=1; next} /^## / {en=0} en && /^- \*\*CA-[0-9][0-9]\*\*/' "$plan")
  if [ -z "$definidos" ]; then
    echo "ERROR  $base/plan.md  no define ningún criterio (- **CA-01** … Verificación: …)"
  else
    echo "$definidos" | while IFS= read -r l; do
      echo "$l" | grep -q 'Verificación:' || echo "ERROR  $base/plan.md  criterio sin método de verificación: $(echo "$l" | cut -c1-70)"
    done
  fi
  cubiertos=$(grep -E '^- \[[ x]\] T' "$tareas" | grep -oE '\(cubre [^)]*\)' | grep -oE 'CA-[0-9]{2}' | sort -u)
  for ca in $(echo "$definidos" | grep -oE '^- \*\*CA-[0-9]{2}' | grep -oE 'CA-[0-9]{2}' | sort -u); do
    echo "$cubiertos" | grep -qx "$ca" || echo "ERROR  $base/tareas.md  el criterio $ca no está cubierto por ninguna tarea (agregar la tarea o '(cubre $ca)')"
  done
  for ca in $cubiertos; do
    echo "$definidos" | grep -q "^- \*\*$ca\*\*" || echo "ERROR  $base/tareas.md  una tarea cita $ca pero el plan no lo define"
  done

  # --- Specs del cambio (los que nombra "Delta del spec escrito") ---
  specs=$(awk '/^## Delta del spec escrito/ {en=1; next} /^## / {en=0} en' "$plan" | grep -oE 'spec-[a-z0-9-]+\.md' | sort -u)
  local rutas=""
  for s in $specs; do
    if [ -f "$ROOT/docs/specs/$s" ]; then rutas="$rutas $ROOT/docs/specs/$s"
    else echo "ERROR  $base/plan.md  cita $s pero no existe en docs/specs/"; fi
  done

  # --- 3. Requisitos nuevos ---
  fr=$(grep -m1 -E 'Requisitos nuevos:' "$plan" | grep -oE 'FR-[0-9]{3}' | sort -u)
  local criterios_txt
  criterios_txt=$(awk '/^## Criterios de aceptaci/ {en=1; next} /^## / {en=0} en' "$plan")
  for r in $fr; do
    if [ -n "$rutas" ]; then
      # shellcheck disable=SC2086
      grep -qE "^- \*\*$r:\*\*" $rutas || echo "ERROR  $base/plan.md  $r figura en 'Requisitos nuevos' pero el spec no lo define"
    fi
    echo "$criterios_txt" | grep -q "$r" || echo "ERROR  $base/plan.md  el requisito $r no tiene ningún criterio CA que lo cite"
  done

  # --- 4. Historias ---
  local tags fases_us
  tags=$(grep -E '^- \[[ x]\] T' "$tareas" | grep -oE '\[US[0-9]+\]' | tr -d '[]' | sort -u)
  if [ -n "$rutas" ]; then
    for us in $tags; do
      # shellcheck disable=SC2086
      grep -qE "^#### $us · " $rutas || echo "ERROR  $base/tareas.md  la tarea usa [$us] pero el spec no tiene esa historia"
    done
  fi
  for us in $(grep -m1 -E 'Historias nuevas:' "$plan" | grep -oE 'US[0-9]+' | sort -u); do
    echo "$tags" | grep -qx "$us" || echo "AVISO  $base/tareas.md  la historia $us figura en el plan pero ninguna tarea la lleva ([$us])"
  done
  # tareas de historia sin 'cubre'
  grep -nE '^- \[[ x]\] T[0-9]{3} (\[P\] )?\[US[0-9]+\]' "$tareas" | grep -v 'cubre CA-' | while IFS= read -r t; do
    echo "AVISO  $base/tareas.md:${t%%:*}  tarea de historia sin '(cubre CA-NN)': $(echo "${t#*:}" | cut -c1-70)"
  done

  # --- 5. Pendientes de decisión ---
  local pend
  pend=$(awk '/^## Pendientes de decisi/ {en=1; next} /^## / {en=0} en' "$plan" | sed '/^[[:space:]]*$/d' | grep -viE '^[[:space:]]*(-[[:space:]]*)?(ninguna?|—|-)\.?[[:space:]]*$')
  [ -z "$pend" ] || echo "ERROR  $base/plan.md  'Pendientes de decisión' no está vacío: el Gate 1 no se aprueba con decisiones abiertas ($(echo "$pend" | wc -l | tr -d ' ') línea(s))"

  # --- 6. Tareas [P] de una misma fase sobre el mismo archivo ---
  awk -v rel="$base/tareas.md" '
    /^## /  { delete vistos; fase = $0 }
    /^- \[[ x]\] T[0-9][0-9][0-9] \[P\] / {
      s = $0
      while (match(s, /`[^`]+`/)) {
        ruta = substr(s, RSTART + 1, RLENGTH - 2); s = substr(s, RSTART + RLENGTH)
        if (ruta in vistos) print "AVISO  " rel ":" NR "  dos tareas [P] de la misma fase tocan " ruta " (no pueden ir en paralelo)"
        vistos[ruta] = 1
      }
    }
  ' "$tareas"

  # --- 7. Checklist ---
  if [ -f "$check" ]; then
    local total pend_chk
    total=$(grep -cE '^- \[[ x]\] CHK-' "$check")
    pend_chk=$(grep -cE '^- \[ \] CHK-' "$check")
    [ "${pend_chk:-0}" -gt 0 ] && echo "AVISO  $base/checklist.md  $pend_chk de $total ítem(s) sin marcar: los marca el revisor en el Gate 1; si se aprueba con alguno pendiente, anotarlo en Notas"
  fi
}

salida=$(for d in "${dirs[@]}"; do analizar "$d"; done)
[ ${#dirs[@]} -eq 0 ] && salida="AVISO  docs/cambios  no hay ninguna carpeta de cambio que analizar"
[ -n "$salida" ] && echo "$salida"
n=$(echo "$salida" | grep -c '^ERROR')
if [ "$n" -gt 0 ]; then echo "--- $n error(es)"; exit 1; fi
echo "--- sin errores"
exit 0
