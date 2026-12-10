// Reads files from the repository root (the Next app lives in web/), so pages show the same files the engine uses.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Newlines normalised like Python's read_text: a Windows checkout has CRLF and the clause pattern expects LF.
export const repoFile = async (...parts: string[]) =>
  (await readFile(path.join(process.cwd(), '..', ...parts), 'utf8')).replace(/\r\n?/g, '\n');
