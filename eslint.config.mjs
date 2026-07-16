// ESLint 9 flat config — replaces the legacy .eslintrc.json.
//
// `eslint-config-next` still ships an eslintrc-style config, so we use
// @eslint/eslintrc's FlatCompat to load it into the flat-config format.
// This makes `npx eslint .` (the command the CI workflow runs) work on
// ESLint v9, which otherwise errors with "couldn't find an eslint.config".
//
// The `compat.extends('next/core-web-vitals')` call loads the Next.js
// ESLint plugin (@next/eslint-plugin-next) and its rules automatically.
// The "Next.js plugin was not detected" warning from `next build` is
// cosmetic — all @next/next/* rules are active and enforced (verified by
// the no-html-link-for-pages rule catching <a> tags during lint).

import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // Start from Next.js core-web-vitals rules. This pulls in
  // @next/eslint-plugin-next, eslint-plugin-react, and
  // eslint-plugin-react-hooks via the shared config.
  ...compat.extends('next/core-web-vitals'),

  // Project globals.
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType:  'module',
    },
  },

  // Rule overrides that match the previous .eslintrc.json intent.
  {
    rules: {
      // Apostrophes in JSX text are common in marketing copy; let React handle escaping.
      'react/no-unescaped-entities': 'off',
    },
  },

  // Only lint TS/TSX source files; skip config, builds, deps, and dotfiles.
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'public/**',
      '*.config.js',
      '*.config.mjs',
      'next-env.d.ts',
    ],
  },
];

export default eslintConfig;
