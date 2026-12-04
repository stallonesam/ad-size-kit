import type { Plugin } from 'vite';
import { LAST_CHECKED, SOURCES } from './formats.ts'; // with the extension: vite.config.ts loads this file

/** Where index.html wants the Meta source links and the date. */
export const SOURCES_MARKER = '<!-- sources -->';

export function sourcesHtml(): string {
  const items = SOURCES.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.label}</a></li>`).join('');
  return `<ul class="sources">${items}</ul><p class="last-checked">Sizes last checked: ${LAST_CHECKED}</p>`;
}

/** Writes the links into the page itself, so they show even before (or without) the script. */
export function sourcesPlugin(): Plugin {
  return {
    name: 'ad-size-kit-sources',
    transformIndexHtml: (html) => html.replace(SOURCES_MARKER, sourcesHtml()),
  };
}
