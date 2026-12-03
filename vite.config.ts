import { defineConfig } from 'vitest/config';
import { cspPlugin } from './src/csp.ts';

export default defineConfig({
  plugins: [cspPlugin()],
  test: { include: ['tests/**/*.test.ts'] },
});
