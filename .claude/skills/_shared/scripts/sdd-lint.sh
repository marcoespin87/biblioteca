#!/usr/bin/env bash
# sdd-lint.sh — comprobaciones deterministas del formato de la constitución, specs, índice, carpetas de cambio
# (plan, tareas, checklist) y planes del formato anterior.
# Uso: bash sdd-lint.sh [raíz-del-proyecto]      (por defecto: directorio actual)
# Salida: una línea por hallazgo:  ERROR|AVISO  archivo[:línea]  mensaje
# Código de salida: 1 si hay algún ERROR, 0 si no. Los AVISO no bloquean.
# Mide solo lo que las plantillas (`plantilla-spec.md`, `plantilla-plan.md`, `plantilla-tareas.md`,
# `plantilla-checklist.md`, `plantilla-constitution.md`), `convenciones.md` y `verificacion-division.md`
# piden y se puede comprobar sin criterio humano. Lo que requiere juicio (¿este invariante es correcto?) no se mide aquí.
# Los cruces entre archivos (criterio ↔ tarea ↔ requisito) los hace `sdd-analizar.sh`.

# `sdd-lint.sh analizar [carpeta ...]` delega en sdd-analizar.sh (análisis spec ↔ plan ↔ tareas, solo lectura)
if [ "${1:-}" = "analizar" ]; then shift; exec bash "$(cd "$(dirname "$0")" && pwd)/sdd-analizar.sh" "$@"; fi

ROOT="${1:-.}"
SPECS="$ROOT/docs/specs"
CONST="$ROOT/docs/constitution.md"
CAMBIOS="$ROOT/docs/cambios"

# ---------------------------------------------------------------------------------------------------------
# Constitución
# ---------------------------------------------------------------------------------------------------------
lint_constitucion() {
  if [ ! -f "$CONST" ]; then
    [ -f "$ROOT/docs/arquitectura.md" ] && echo "AVISO  docs/arquitectura.md  nombre anterior: migrar a docs/constitution.md con /sdd-arquitectura (plantilla-constitution.md: bloques Principios y Arquitectura)"
    return
  fi
  local rel="docs/constitution.md"
  grep -Eq '^\*\*Versión:\*\* [0-9]+\.[0-9]+\.[0-9]+ · \*\*Ratificada:\*\* [0-9]{4}-[0-9]{2}-[0-9]{2} · \*\*Última enmienda:\*\* [0-9]{4}-[0-9]{2}-[0-9]{2}' "$CONST" \
    || echo "ERROR  $rel  falta o no cumple la línea '**Versión:** X.Y.Z · **Ratificada:** AAAA-MM-DD · **Última enmienda:** AAAA-MM-DD'"
  grep -q '^## Principios' "$CONST"    || echo "ERROR  $rel  falta la sección '## Principios' (bloque normativo)"
  grep -q '^## Arquitectura' "$CONST"  || echo "ERROR  $rel  falta la sección '## Arquitectura' (bloque descriptivo)"
  grep -q '^### Gobernanza' "$CONST"   || echo "AVISO  $rel  falta '### Gobernanza' dentro de Principios (quién enmienda, versionado)"

  # Cada principio (### P<N> · nombre) en la sección Principios lleva Regla, Porqué y Cómo se comprueba; ids únicos
  awk -v rel="$rel" '
    function cierra() {
      if (h == "") return
      if (b !~ /\*\*Regla:\*\*/)             print "ERROR  " rel ":" ln "  el principio " id " no tiene \"**Regla:**\""
      if (b !~ /\*\*Porqué:\*\*/)            print "ERROR  " rel ":" ln "  el principio " id " no tiene \"**Porqué:**\" (sin porqué es una regla que se va a romper)"
      if (b !~ /\*\*Cómo se comprueba:\*\*/) print "ERROR  " rel ":" ln "  el principio " id " no tiene \"**Cómo se comprueba:**\" (un principio que no se puede auditar no sirve)"
      h = ""
    }
    /^## Principios/ { en = 1; next }
    /^## /           { cierra(); en = 0 }
    en && /^### /    {
      cierra()
      if ($0 ~ /^### P[0-9]+ · ./) {
        h = $0; ln = NR; b = ""; id = $2
        if (id in visto) print "ERROR  " rel ":" NR "  principio duplicado: " id
        visto[id] = 1; n++
      }
      next
    }
    en && h != "" { b = b "\n" $0 }
    END { cierra(); if (n == 0) print "AVISO  " rel "  la sección Principios no tiene ningún principio (### P1 · Nombre)" }
  ' "$CONST"
}

# Ids de los principios de la constitución (uno por línea): P1, P2…
ids_principios() {
  [ -f "$CONST" ] || return
  awk '/^## Principios/ {en=1; next} /^## / {en=0} en && /^### P[0-9]+ · / {print $2}' "$CONST"
}

# ---------------------------------------------------------------------------------------------------------
# Specs e índice
# ---------------------------------------------------------------------------------------------------------
lint_specs() {
  if [ ! -d "$SPECS" ]; then
    echo "AVISO  docs/specs  no existe (Caso 1 o Caso 5: todavía no hay specs que medir)"
    return
  fi

  # ---------- Índice ----------
  local indice="$SPECS/README.md" f b rel
  if [ ! -f "$indice" ]; then
    echo "ERROR  docs/specs/README.md  falta el índice Capacidad → Spec → Spec padre"
  else
    for f in "$SPECS"/spec-*.md; do
      [ -e "$f" ] || continue
      b=$(basename "$f")
      grep -q "$b" "$indice" || echo "ERROR  docs/specs/README.md  el spec $b no figura en el índice"
    done
    for ref in $(grep -o 'spec-[A-Za-z0-9_-]*\.md' "$indice" | sort -u); do
      [ -f "$SPECS/$ref" ] || echo "ERROR  docs/specs/README.md  el índice nombra $ref pero el archivo no existe"
    done
    # Paquetes de diseño por historia: cada HU con paquete debe figurar en el índice (columna Historias)
    if [ -d "$ROOT/docs/design" ] || [ -d "$ROOT/docs/contexto/diseno/blueprints" ]; then
      local d hu
      for d in "$ROOT"/docs/design/HU-*/ "$ROOT"/docs/contexto/diseno/blueprints/*/; do
        [ -d "$d" ] || continue
        hu=$(basename "$d")
        grep -q "$hu" "$indice" || echo "AVISO  docs/specs/README.md  la $hu tiene paquete de diseño pero no figura en la columna Historias del índice"
      done
    fi
  fi

  # ---------- Cada spec ----------
  for f in "$SPECS"/spec-*.md; do
    [ -e "$f" ] || continue
    b=$(basename "$f"); rel="docs/specs/$b"
    local lineas est real esperado subcaps
    lineas=$(wc -l < "$f" | tr -d ' ')

    est=$(grep -m1 -n '^\*\*Estado:\*\*' "$f")
    if [ -z "$est" ]; then
      echo "ERROR  $rel  falta la línea '**Estado:** ... · **Última revisión:** AAAA-MM-DD'"
    elif ! echo "$est" | grep -Eq '\*\*Estado:\*\* (desplegado|parcial|en desarrollo) · \*\*Última revisión:\*\* [0-9]{4}-[0-9]{2}-[0-9]{2}'; then
      echo "ERROR  $rel:${est%%:*}  la línea de Estado no cumple el formato (valores: desplegado | parcial | en desarrollo; separador '·'; fecha AAAA-MM-DD)"
    fi

    esperado="Propósito Comportamiento Invariantes Decisiones Fuera de alcance Referencias"
    real=$(grep -E '^## ' "$f" | sed 's/^## //; s/ (no negociables)//' | tr '\n' ' ' | sed 's/ $//')
    for sec in "Propósito" "Comportamiento" "Invariantes" "Decisiones" "Fuera de alcance" "Referencias"; do
      echo "$real" | grep -q "$sec" || echo "ERROR  $rel  falta la sección '## $sec'"
    done
    [ "$real" = "$esperado" ] || echo "AVISO  $rel  los encabezados de primer nivel difieren de la plantilla (orden o nombres): '$real'"

    # Invariantes: cada ítem lleva su porqué (un ítem puede ocupar varias líneas)
    awk -v rel="$rel" '
      function cierra() { if (item != "" && item !~ /Porqué/) print "ERROR  " rel ":" ln "  invariante sin \"Porqué\": " substr(item, 1, 70); item = "" }
      /^## Invariantes/ { en = 1; next }
      /^## /            { cierra(); en = 0 }
      en && /^- /       { cierra(); item = $0; ln = NR; next }
      en && /^[ ]+[^ ]/ && item != "" { item = item " " $0; next }
      END               { cierra() }
    ' "$f"

    # Decisiones: cada ítem lleva fecha
    awk -v rel="$rel" '
      /^## Decisiones/ { en = 1; next }
      /^## /           { en = 0 }
      en && /^- / && $0 !~ /^- [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]:/ { print "ERROR  " rel ":" NR "  decisión sin fecha AAAA-MM-DD: " substr($0, 1, 70) }
    ' "$f"

    # [NEEDS CLARIFICATION: …]: la ambigüedad se pregunta, no se supone. Ninguna puede quedar al presentar el Gate 1
    grep -n '\[NEEDS CLARIFICATION' "$f" | while IFS= read -r t; do
      echo "ERROR  $rel:${t%%:*}  [NEEDS CLARIFICATION] sin resolver (preguntarle al usuario y escribir la respuesta): $(echo "${t#*:}" | cut -c1-80)"
    done

    # Historias de usuario: título con prioridad, prueba independiente y al menos un escenario Dado/Cuando/Entonces
    awk -v rel="$rel" '
      function cierra() {
        if (h == "") return
        if (b !~ /Prueba independiente:/) print "ERROR  " rel ":" ln "  la historia sin \"**Prueba independiente:**\": " substr(h, 6, 50)
        if (b !~ /[Dd]ado/ || b !~ /[Cc]uando/ || b !~ /[Ee]ntonces/) print "ERROR  " rel ":" ln "  la historia sin un escenario Dado/Cuando/Entonces: " substr(h, 6, 50)
        h = ""
      }
      /^### Historias de usuario/ { en = 1; visto_sec = 1; next }
      /^## /                      { cierra(); en = 0 }
      /^### /                     { if (en) cierra(); en = 0 }
      en && /^#### /              {
        cierra(); h = $0; ln = NR; b = ""; n++
        if ($0 !~ /^#### US[0-9]+ · .+ — Prioridad: P[1-3]$/) print "ERROR  " rel ":" NR "  la historia debe titularse \"#### US<N> · <título> — Prioridad: P1|P2|P3\": " substr($0, 1, 70)
        else { id = $2; if (id in vistos) print "ERROR  " rel ":" NR "  historia duplicada: " id; vistos[id] = 1 }
        next
      }
      en && h != ""               { b = b "\n" $0 }
      END                         { cierra(); if (visto_sec && n == 0) print "ERROR  " rel "  la sección \"Historias de usuario\" no tiene ninguna historia (#### US1 · …)" }
    ' "$f"

    # Requisitos funcionales (FR-NNN) y criterios de éxito (SC-NNN): formato e ids únicos
    awk -v rel="$rel" '
      /^### Requisitos funcionales/    { en = 1; pre = "FR"; next }
      /^### Criterios de .*xito/       { en = 1; pre = "SC"; next }
      /^## / || /^### /                { en = 0 }
      en && /^- / {
        re = "^- \\*\\*" pre "-[0-9][0-9][0-9]:\\*\\* ."
        if ($0 !~ re) print "ERROR  " rel ":" NR "  cada ítem debe ser \"- **" pre "-NNN:** …\" (tres dígitos): " substr($0, 1, 60)
        else { id = substr($0, 5, 6); k = pre id; if (k in v) print "ERROR  " rel ":" NR "  id duplicado: " id; v[k] = 1 }
      }
    ' "$f"

    # Estados transitorios (no van en un spec)
    grep -n -i -E 'pendiente de deploy|a medias|todav(i|í)a (sin|no)|hoy el c(o|ó)digo no|arreglo pendiente' "$f" | while IFS= read -r t; do
      echo "AVISO  $rel:${t%%:*}  posible estado transitorio (va en el plan o en el mensaje del commit): $(echo "${t#*:}" | cut -c1-90)"
    done

    # Referencias al paquete de diseño: las rutas docs/design/... citadas deben existir
    grep -oE 'docs/(design|contexto)/[A-Za-z0-9_./-]+' "$f" | sed 's/[.,;]*$//' | sort -u | while IFS= read -r d; do
      [ -e "$ROOT/$d" ] || echo "ERROR  $rel  referencia $d pero la ruta no existe"
    done

    # Disparadores de división (verificacion-division.md). Las sub-secciones estándar de historias no cuentan como subcapacidades.
    if [ "$lineas" -ge 500 ]; then
      echo "AVISO  $rel  $lineas líneas (≥500): tamaño excedido, evaluar la división con prioridad"
    elif [ "$lineas" -ge 400 ]; then
      echo "AVISO  $rel  $lineas líneas (≥400): evaluar los cinco criterios de verificacion-division.md"
    fi
    subcaps=$(awk '
      /^## Comportamiento/ {en=1; next}
      /^## /               {en=0}
      en && /^### /        {
        if ($0 ~ /^### (Historias de usuario|Casos borde|Requisitos funcionales|Supuestos)/ || $0 ~ /^### Criterios de .*xito/) next
        n++
      }
      END {print n+0}' "$f")
    [ "$subcaps" -gt 6 ] && echo "AVISO  $rel  $subcaps subcapacidades en Comportamiento (>6): disparador de división"
  done
}

# ---------------------------------------------------------------------------------------------------------
# Carpetas de cambio: docs/cambios/<tema>-<fecha>/ {plan.md, tareas.md, checklist.md, [research.md], [quickstart.md]}
# ---------------------------------------------------------------------------------------------------------
lint_cambios() {
  [ -d "$CAMBIOS" ] || return
  local dir nombre base plan tareas check sec id line n_viola filas md ids
  ids=$(ids_principios)
  for dir in "$CAMBIOS"/*/; do
    [ -d "$dir" ] || continue
    nombre=$(basename "$dir"); base="docs/cambios/$nombre"
    plan="$dir/plan.md"; tareas="$dir/tareas.md"; check="$dir/checklist.md"

    echo "$nombre" | grep -Eq '^[a-z0-9]+(-[a-z0-9]+)*-[0-9]{4}-[0-9]{2}-[0-9]{2}$' \
      || echo "ERROR  $base  la carpeta debe llamarse <tema-en-kebab>-AAAA-MM-DD"
    for md in plan tareas checklist; do
      [ -f "$dir/$md.md" ] || echo "ERROR  $base  falta $md.md (plantilla-plan.md: la carpeta del cambio lleva plan, tareas y checklist)"
    done

    # Marcadores sin resolver en cualquier archivo de la carpeta
    for md in "$dir"*.md; do
      [ -e "$md" ] || continue
      grep -n '\[NEEDS CLARIFICATION' "$md" | while IFS= read -r t; do
        echo "ERROR  $base/$(basename "$md"):${t%%:*}  [NEEDS CLARIFICATION] sin resolver: $(echo "${t#*:}" | cut -c1-80)"
      done
    done

    # ---- plan.md ----
    if [ -f "$plan" ]; then
      for sec in "Contexto" "Delta" "Delta del spec escrito" "Contexto técnico" "Criterios de aceptación" "Trazabilidad" "Pendientes de decisión"; do
        grep -q "^## $sec\$" "$plan" || echo "ERROR  $base/plan.md  falta la sección '## $sec'"
      done
      grep -Eq '^\*\*Estado:\*\* (en desarrollo|destilado)' "$plan" || echo "ERROR  $base/plan.md  falta '**Estado:** en desarrollo | destilado'"
      grep -q 'CA-[0-9][0-9]' "$plan" || echo "AVISO  $base/plan.md  los criterios de aceptación no llevan identificador CA-NN (trazabilidad criterio → prueba)"

      # Chequeo de constitución: una fila por principio, con veredicto; toda violación justificada
      if [ -n "$ids" ]; then
        if ! grep -q '^## Chequeo de constituci' "$plan"; then
          echo "ERROR  $base/plan.md  falta la sección '## Chequeo de constitución' (la constitución tiene principios: $(echo $ids | tr '\n' ' '))"
        else
          sec=$(awk '/^## Chequeo de constituci/ {en=1; next} /^## / {en=0} en' "$plan")
          for id in $ids; do
            line=$(echo "$sec" | grep -E "(^|[^A-Za-z0-9])$id([^0-9]|\$)" | head -1)
            if [ -z "$line" ]; then
              echo "ERROR  $base/plan.md  el Chequeo de constitución no responde al principio $id"
            elif ! echo "$line" | grep -Eq '\|[[:space:]]*(cumple|viola|no aplica)[[:space:]]*\|'; then
              echo "ERROR  $base/plan.md  el principio $id no tiene veredicto (| cumple | viola | no aplica |)"
            fi
          done
          for id in $(echo "$sec" | grep -oE "^|[[:space:]]*P[0-9]+" | grep -oE "P[0-9]+" | sort -u); do
            echo "$ids" | grep -qx "$id" || echo "ERROR  $base/plan.md  el Chequeo de constitución cita el principio $id, que docs/constitution.md no tiene"
          done
          n_viola=$(echo "$sec" | grep -Ec '\|[[:space:]]*viola[[:space:]]*\|')
          if [ "$n_viola" -gt 0 ]; then
            filas=$(awk '/^## Complejidad aceptada/ {en=1; next} /^## / {en=0} en' "$plan" \
              | grep -E '^\|' | grep -vE '^\|[ :|-]*$' | tail -n +2 | grep -vE '^\| *(P[0-9]+ · )?… *\|' | wc -l | tr -d ' ')
            [ "${filas:-0}" -gt 0 ] || echo "ERROR  $base/plan.md  hay $n_viola principio(s) en 'viola' pero la tabla 'Complejidad aceptada' no tiene filas que lo justifiquen"
          fi
        fi
      fi
    fi

    # ---- tareas.md ----
    if [ -f "$tareas" ]; then
      awk -v rel="$base/tareas.md" '
        /^- \[[ x]\] / {
          if ($0 !~ /^- \[[ x]\] T[0-9][0-9][0-9] (\[P\] )?(\[US[0-9]+\] )?(\[CONV\] )?[^ \[]/) print "ERROR  " rel ":" NR "  tarea mal formada (esperado: - [ ] T001 [P] [US1] descripción): " substr($0, 1, 60)
          else { id = substr($0, 7, 4); if (id in v) print "ERROR  " rel ":" NR "  id de tarea duplicado: " id; v[id] = 1; n++ }
        }
        /^## Fase/ { fases++ }
        END {
          if (n == 0)     print "ERROR  " rel "  no tiene ninguna tarea (- [ ] T001 …)"
          if (fases == 0) print "ERROR  " rel "  no tiene fases (## Fase 1 — …)"
        }
      ' "$tareas"
    fi

    # ---- checklist.md ----
    if [ -f "$check" ]; then
      awk -v rel="$base/checklist.md" '
        /^- \[[ x]\] / {
          if ($0 !~ /^- \[[ x]\] CHK-[0-9][0-9][0-9] [^ ]/) print "ERROR  " rel ":" NR "  ítem mal formado (esperado: - [ ] CHK-001 pregunta): " substr($0, 1, 60)
          else { id = substr($0, 7, 7); if (id in v) print "ERROR  " rel ":" NR "  id de ítem duplicado: " id; v[id] = 1; n++ }
        }
        END { if (n == 0) print "ERROR  " rel "  no tiene ningún ítem (- [ ] CHK-001 …)" }
      ' "$check"
    fi
  done
}

# ---------------------------------------------------------------------------------------------------------
# Planes del formato anterior: docs/plan-<tema>-<fecha>.md (se siguen leyendo hasta que se migren)
# ---------------------------------------------------------------------------------------------------------
lint_planes_anteriores() {
  local p b sec
  for p in "$ROOT"/docs/plan-*.md; do
    [ -e "$p" ] || continue
    b=$(basename "$p")
    echo "$b" | grep -Eq '^plan-[a-z0-9-]+-[0-9]{4}-[0-9]{2}-[0-9]{2}\.md$' \
      || echo "ERROR  docs/$b  el nombre debe ser plan-<tema-en-kebab>-AAAA-MM-DD.md"
    for sec in "Contexto" "Delta" "Delta del spec escrito" "Tareas" "Criterios de aceptación" "Pendientes de decisión"; do
      grep -q "^## $sec" "$p" || echo "ERROR  docs/$b  falta la sección '## $sec'"
    done
    grep -Eq '^\*\*Estado:\*\* (en desarrollo|destilado)' "$p" || echo "ERROR  docs/$b  falta '**Estado:** en desarrollo | destilado'"
    grep -q 'CA-[0-9][0-9]' "$p" || echo "AVISO  docs/$b  los criterios de aceptación no llevan identificador CA-NN (trazabilidad criterio → prueba)"
    grep -n '\[NEEDS CLARIFICATION' "$p" | while IFS= read -r t; do
      echo "ERROR  docs/$b:${t%%:*}  [NEEDS CLARIFICATION] sin resolver: $(echo "${t#*:}" | cut -c1-80)"
    done
    echo "AVISO  docs/$b  plan en un solo archivo (formato anterior): los planes nuevos usan docs/cambios/<tema>-<fecha>/"
  done
}

chequear() {
  lint_constitucion
  lint_specs
  lint_cambios
  lint_planes_anteriores
}

salida=$(chequear)
[ -n "$salida" ] && echo "$salida"
n=$(echo "$salida" | grep -c '^ERROR')
if [ "$n" -gt 0 ]; then echo "--- $n error(es)"; exit 1; fi
echo "--- sin errores"
exit 0
