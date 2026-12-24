import js from '@eslint/js';

const node = { process: 'readonly', URL: 'readonly', console: 'readonly', setTimeout: 'readonly' };
const browser = Object.fromEntries(['document', 'window', 'navigator', 'innerWidth', 'innerHeight', 'scrollX', 'scrollY', 'matchMedia', 'performance',
  'getComputedStyle', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'addEventListener', 'removeEventListener',
  'IntersectionObserver', 'ResizeObserver', 'Image', 'HTMLImageElement', 'CSS', 'FormData', 'setInterval'].map((name) => [name, 'readonly']));

export default [
  js.configs.recommended,
  {
    files: ['**/*.mjs'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...node, ...browser } },
  },
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: browser },
  },
];
