import { expect, test } from 'vitest';
import type { HtmlTagDescriptor } from 'vite';
import { CSP_POLICY, cspPlugin } from '../src/csp';

test('policy allows only this site, plus blob/data images', () => {
  expect(CSP_POLICY).toBe(
    "default-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'none'",
  );
});

test('plugin runs only on build and prepends the meta tag', () => {
  const plugin = cspPlugin();
  expect(plugin.apply).toBe('build');
  const transform = plugin.transformIndexHtml as () => HtmlTagDescriptor[];
  expect(transform()).toEqual([
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP_POLICY }, injectTo: 'head-prepend' },
  ]);
});
