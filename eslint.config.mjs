import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['.next/**', 'dist/**', 'build/**', 'node_modules/**'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'e2e/**/*.ts', 'scripts/**/*.mjs', '*.config.*'],
    ignores: ['src/**/data/**', 'src/**/__tests__/**'],
    rules: {
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    // Bounded second cap for the paths exempt from the 300-line rule:
    // generated-style data files, test files, and the server quiz bank.
    // masterQuizBank.ts is intentionally NOT split: another team owns its
    // evaluate function, so it lives under this higher cap instead (see
    // docs/DECISIONS.md §5). The 600 cap keeps growth bounded instead of
    // leaving these paths uncapped.
    files: [
      'src/**/data/**/*.{ts,tsx}',
      'src/**/__tests__/**/*.{ts,tsx}',
      'src/lib/server/masterQuizBank.ts',
    ],
    rules: {
      'max-lines': ['error', { max: 600, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      'prefer-const': 'warn',
    },
  },
  {
    files: ['src/features/**/*', 'src/shell/**/*', 'src/shared/**/*', 'src/components/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/lib/server', '@/lib/server/*', '**/lib/server/**'],
              message: 'Client layers must not import server-only modules from @/lib/server.',
            },
          ],
        },
      ],
    },
  },
);
