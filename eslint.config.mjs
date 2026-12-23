import astro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const banned = 'Forbidden by CLAUDE.md: use textContent or DOM methods.';
const noStorage = 'The site stores nothing in the browser.';

export default defineConfig(
  globalIgnores(['dist/', '.astro/', 'test-results/', 'playwright-report/']),
  tseslint.configs.strict,
  astro.configs.recommended,
  {
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-properties': ['error',
        { object: 'document', property: 'write', message: banned },
        { object: 'document', property: 'writeln', message: banned },
        { object: 'document', property: 'cookie', message: noStorage },
      ],
      'no-restricted-syntax': ['error',
        { selector: 'MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML|setHTMLUnsafe|createContextualFragment|srcdoc)$/]', message: banned },
        { selector: 'MemberExpression[property.value=/^(innerHTML|outerHTML|insertAdjacentHTML|setHTMLUnsafe|createContextualFragment|srcdoc)$/]', message: banned },
        { selector: 'JSXAttribute[name.name=/^(style|on[a-zA-Z]+)$/]', message: 'No style attributes or inline event handlers.' },
      ],
      'astro/no-set-html-directive': 'error',
      'astro/no-set-text-directive': 'error',
    },
  },
  {
    files: ['src/**'],
    rules: {
      'no-console': 'error',
      'no-restricted-globals': ['error', ...['localStorage', 'sessionStorage', 'indexedDB', 'cookieStore'].map((name) => ({ name, message: noStorage }))],
    },
  },
);
