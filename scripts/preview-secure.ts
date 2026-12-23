// Serves dist/ on this computer only, with the real headers. Run the build first.
import { createSecureServer } from './lib/secure-server.ts';

const port = Number(process.env['PORT'] ?? 4330);
createSecureServer({ forWebKit: process.argv.includes('--for-webkit') }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
