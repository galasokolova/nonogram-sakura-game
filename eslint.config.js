import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default [
  // Ignore generated files and dependencies
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**'],
  },

  // Enable recommended ESLint rules
  js.configs.recommended,

  // Browser application configuration
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
  },

  // Node.js configuration and test files
  {
    files: [
      '*.config.js',
      'tests/**/*.js',
      'scripts/**/*.js',
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },

  // Project-specific rules
  {
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off',
    },
  },

  // Disable rules that conflict with Prettier
  prettier,
];
