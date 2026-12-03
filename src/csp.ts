import type { HtmlTagDescriptor, Plugin } from 'vite';

// The browser refuses every request to another site. 'self' is needed for the
// page's own files and for Vercel Web Analytics, which is served from this site.
export const CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "connect-src 'self'",
  "img-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

/** Adds the policy to the built page only, so the Vite dev server keeps working. */
export function cspPlugin(): Plugin {
  return {
    name: 'ad-size-kit-csp',
    apply: 'build',
    transformIndexHtml(): HtmlTagDescriptor[] {
      return [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP_POLICY }, injectTo: 'head-prepend' },
      ];
    },
  };
}
