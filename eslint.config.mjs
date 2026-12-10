import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'public/**',
      'src/data/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-nocheck': true, 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Untouched legacy files keep existing React Compiler / hook-deps rules as warnings
    // so we avoid mass edits outside Phase 7 scope.
    files: [
      'src/pages/CoachPage.tsx',
      'src/pages/LearnPage.tsx',
      'src/pages/MentorDetailPage.tsx',
      'src/pages/MyClassPage.tsx',
      'src/pages/MyLearningPage.tsx',
      'src/pages/PlannerPage.tsx',
      'src/pages/SarthiTutorPage.tsx',
      'src/pages/HomePage.tsx',
      'src/components/AskSarthiFab.tsx',
      'src/components/Layout.tsx',
      'src/components/SarthiChalkboard.tsx',
      'src/components/VoiceGuideBar.tsx',
    ],
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
    },
  }
);
