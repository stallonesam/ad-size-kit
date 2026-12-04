import { defineConfig } from 'vitest/config';
import { cspPlugin } from './src/csp.ts';
import { sourcesPlugin } from './src/sources.ts';

export default defineConfig({
  plugins: [cspPlugin(), sourcesPlugin()],
  // Paths are relative to the project root, where npm scripts run.
  build: { rolldownOptions: { input: { main: 'index.html', privacy: 'privacy.html', terms: 'terms.html' } } },
  test: { include: ['tests/**/*.test.ts'] },
});
