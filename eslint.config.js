import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['dist/'] },
  { linterOptions: { reportUnusedDisableDirectives: 'error' } }, // niente commenti "eslint-disable" inutili
  js.configs.recommended,
  reactHooks.configs.flat.recommended, // regole degli hook: dipendenze degli effetti, niente ref scritti durante il render...
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['tests/**/*.{js,jsx}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
];
