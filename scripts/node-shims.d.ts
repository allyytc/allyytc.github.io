// Minimal Node types for the local layout writer and static portfolio generator.
declare module 'node:fs/promises' { export function readFile(path: string, encoding: 'utf8'): Promise<string>; export function writeFile(path: string, data: string): Promise<void> }
declare module 'node:path' { export function resolve(...parts: string[]): string }
