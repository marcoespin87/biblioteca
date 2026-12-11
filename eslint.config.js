// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

// Reglas de la constitución: P2 (Angular moderno), P3 (sin any), P4 (localStorage), P6 (fechas vía Reloj)
const restringidos = [
  {
    selector: "Decorator[expression.callee.name='Component']:not(:has(Property[key.name='changeDetection']))",
    message: 'P2: todo componente declara changeDetection: ChangeDetectionStrategy.OnPush.',
  },
  {
    selector: "NewExpression[callee.name='Date'][arguments.length=0]",
    message: 'P6: usa el servicio Reloj en lugar de new Date() sin argumentos.',
  },
  {
    selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
    message: 'P6: usa el servicio Reloj en lugar de Date.now().',
  },
  {
    selector: "MemberExpression[property.name='localStorage']",
    message: 'P4: localStorage solo se usa en src/app/core/repositorio/.',
  },
];

module.exports = defineConfig([
  { ignores: ['coverage/**', 'dist/**', '.angular/**'] },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'app', style: 'camelCase' }],
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'app', style: 'kebab-case' }],
      '@angular-eslint/prefer-standalone': 'error',
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-inject': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-definitions': 'off',
      'no-restricted-globals': ['error', { name: 'localStorage', message: 'P4: localStorage solo se usa en src/app/core/repositorio/.' }],
      'no-restricted-syntax': ['error', ...restringidos],
    },
  },
  {
    // Única implementación autorizada a usar localStorage (P4)
    files: ['src/app/core/repositorio/**/*.ts'],
    rules: { 'no-restricted-globals': 'off', 'no-restricted-syntax': ['error', ...restringidos.filter((r) => !r.message.startsWith('P4'))] },
  },
  {
    // Única implementación autorizada a leer la fecha del sistema (P6)
    files: ['src/app/core/reloj.ts'],
    rules: { 'no-restricted-syntax': ['error', ...restringidos.filter((r) => !r.message.startsWith('P6'))] },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
