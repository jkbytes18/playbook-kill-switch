import astro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const banned = 'Forbidden by CLAUDE.md: use textContent or DOM methods.';
const noLeak = 'REP-7: the alert tool never sends, stores, logs or navigates with what the user types.';
const leaks = [
  'fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'WebTransport', 'EventSource', 'RTCPeerConnection', 'Worker', 'SharedWorker', 'BroadcastChannel',
  'MessageChannel', 'Notification', 'Image', 'Audio', 'FontFace', 'CSSStyleSheet', 'location', 'history', 'navigation', 'open', 'postMessage', 'name', 'caches',
  'localStorage', 'sessionStorage', 'indexedDB', 'cookieStore', 'globalThis', 'self', 'top', 'parent', 'opener', 'alert', 'prompt', 'reportError',
];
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
  // Tests need script addresses to attack with.
  { files: ['tests/**'], rules: { 'no-script-url': 'off' } },
  {
    files: ['src/tools/reportar/**'],
    rules: {
      'no-restricted-globals': ['error', ...leaks.map((name) => ({ name, message: noLeak }))],
      'no-restricted-properties': ['error',
        ...['sendBeacon', 'serviceWorker', 'credentials', 'storage', 'cookie', 'defaultView', 'write', 'writeln', 'action', 'formAction', 'src', 'srcset', 'ping', 'open', 'referrer']
          .map((property) => ({ property, message: noLeak })),
        // Through window and document too. Only timers are used from window.
        ...leaks.flatMap((property) => ['window', 'document'].map((object) => ({ object, property, message: noLeak }))),
      ],
      'no-restricted-syntax': ['error',
        { selector: 'MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML|setHTMLUnsafe|createContextualFragment|srcdoc)$/]', message: banned },
        { selector: 'MemberExpression[object.name=/^(window|navigator|document)$/][computed=true]', message: noLeak },
        { selector: 'ImportExpression', message: noLeak },
        // The one address ever set is the image in memory.
        { selector: 'AssignmentExpression[left.property.name="href"]:not([right.callee.property.name="createObjectURL"])', message: noLeak },
      ],
    },
  },
);
