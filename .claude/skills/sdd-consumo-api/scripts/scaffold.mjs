#!/usr/bin/env node
/**
 * Automatización determinística del agente liviano «Consumo de API HTTP» (sdd-consumo-api).
 * Crea la carpeta del consumo y sus archivos base vacíos según el stack, sin sobrescribir nada.
 * Uso, desde la raíz del espacio del agente:  node .claude/skills/sdd-consumo-api/scripts/scaffold.mjs <nombre> [stack]
 * Si no se da el stack, se lee de insumos/<nombre>.json (campo "stack"). Sin dependencias: solo Node.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.cwd();
const [name = '', stackArg = ''] = process.argv.slice(2);

const fail = (msg) => {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
};

if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) fail('Proporcione un nombre válido en kebab-case.');

const insumoFile = path.join(root, 'insumos', `${name}.json`);
if (!fs.existsSync(insumoFile)) fail(`No existe el insumo: insumos/${name}.json`);

let insumo;
try {
  insumo = JSON.parse(fs.readFileSync(insumoFile, 'utf8'));
} catch (e) {
  fail(`El insumo no es JSON válido: ${e.message}`);
}

const stacks = JSON.parse(fs.readFileSync(path.join(here, '..', 'plantillas', 'stacks.json'), 'utf8'));
const stack = stackArg || insumo.stack || 'javascript';
const def = stacks[stack];
if (!def || stack.startsWith('$')) fail(`Stack desconocido: ${stack}. Opciones: ${Object.keys(stacks).filter((k) => !k.startsWith('$')).join(', ')}`);

const pascal = name.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
const snake = name.replace(/-/g, '_');
const resolve = (p) => p.replaceAll('{name}', name).replaceAll('{Pascal}', pascal).replaceAll('{snake}', snake);

const outDir = path.join(root, 'output', name);
let created = 0;
for (const f of def.files) {
  const rel = resolve(f.path);
  const target = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (fs.existsSync(target)) {
    console.log(`OMITIDO: ${rel}`);
  } else {
    fs.writeFileSync(target, '');
    created++;
    console.log(`CREADO: ${rel}`);
  }
}

console.log('');
console.log(`Scaffolding completado: ${name} (${def.label})`);
console.log(`Directorio: output/${name}`);
console.log(`Archivos base: ${def.files.length} (${created} nuevos)`);
if (def.testCommand) console.log(`Prueba: ${resolve(def.testCommand)}`);
