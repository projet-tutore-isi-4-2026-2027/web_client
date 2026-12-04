// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const boundaries = require('eslint-plugin-boundaries');

/**
 * Layer and context rules of the admin platform (architecture 22.2 and 22.6), checked by the lint (CI blocking):
 * - presentation and infrastructure depend on application; presentation never calls the API directly;
 * - another context imports only <context>/api/index.ts;
 * - <context>.routes.ts binds each port to its adapter;
 * - core/ (cross-cutting code) knows no context.
 */
module.exports = tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    plugins: { boundaries },
    settings: {
      'import/resolver': { node: { extensions: ['.ts', '.js'] } },
      'boundaries/include': ['src/**/*.ts'],
      'boundaries/elements': [
        { type: 'environments', pattern: 'src/environments/*', mode: 'file' },
        { type: 'shell', pattern: ['src/main.ts', 'src/app/app*.ts'], mode: 'file' },
        { type: 'core', pattern: 'src/app/core' },
        { type: 'context-api', pattern: 'src/app/features/*/api', capture: ['context'] },
        {
          type: 'context-routes',
          pattern: 'src/app/features/*/*.routes.ts',
          mode: 'file',
          capture: ['context'],
        },
        { type: 'application', pattern: 'src/app/features/*/application', capture: ['context'] },
        {
          type: 'infrastructure',
          pattern: 'src/app/features/*/infrastructure',
          capture: ['context'],
        },
        { type: 'presentation', pattern: 'src/app/features/*/presentation', capture: ['context'] },
      ],
    },
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      'boundaries/no-unknown-files': 'error',
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            { from: 'environments', allow: [] },
            { from: 'core', allow: ['core', 'environments'] },
            { from: 'shell', allow: ['shell', 'core', 'context-routes'] },
            {
              from: 'application',
              allow: ['core', ['application', { context: '${from.context}' }], 'context-api'],
            },
            {
              from: 'infrastructure',
              allow: [
                'core',
                'environments',
                ['application', { context: '${from.context}' }],
                ['infrastructure', { context: '${from.context}' }],
              ],
            },
            {
              from: 'presentation',
              allow: [
                'core',
                ['application', { context: '${from.context}' }],
                ['presentation', { context: '${from.context}' }],
                'context-api',
              ],
            },
            { from: 'context-api', allow: [['application', { context: '${from.context}' }]] },
            {
              from: 'context-routes',
              allow: [
                'core',
                ['application', { context: '${from.context}' }],
                ['infrastructure', { context: '${from.context}' }],
                ['presentation', { context: '${from.context}' }],
              ],
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },
  { ignores: ['dist/', '.angular/', 'node_modules/', 'src/**/*.spec.ts'] },
);
