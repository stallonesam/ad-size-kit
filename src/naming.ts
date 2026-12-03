import type { FormatSpec } from './formats';

const MAX_NAME_LENGTH = 80;
// Characters that are unsafe in file names on common systems, plus whitespace.
const UNSAFE_RUN = /[\\/:*?"<>|\u0000-\u001f\s]+/g;
const EDGE_JUNK = /^[-.]+|[-.]+$/g;

export function baseName(fileName: string): string {
  const name = fileName
    .replace(/\.[^.]*$/, '')
    .replace(UNSAFE_RUN, '-')
    .replace(EDGE_JUNK, '')
    .slice(0, MAX_NAME_LENGTH)
    .replace(EDGE_JUNK, '');
  return name || 'photo';
}

export function fileNameFor(base: string, format: FormatSpec): string {
  return `${base}_${format.fileSuffix}.jpg`;
}

export function zipName(base: string): string {
  return `${base}_ad-sizes.zip`;
}
