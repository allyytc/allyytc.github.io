// Minimal Node types for the local layout writer and static portfolio generator.
declare module 'node:fs/promises' { export function readFile(path: string, encoding: 'utf8'): Promise<string>; export function writeFile(path: string, data: string): Promise<void>; export function readdir(path: string): Promise<string[]>; export function stat(path: string): Promise<{ size: number; isFile(): boolean }> }
declare module 'node:path' { export function resolve(...parts: string[]): string; export function join(...parts: string[]): string }
