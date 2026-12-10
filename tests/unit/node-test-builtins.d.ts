declare module 'node:fs' {
  export function existsSync(p: string): boolean;
  export function mkdirSync(p: string, options?: { recursive?: boolean }): string | undefined;
  export function mkdtempSync(prefix: string): string;
  export function readFileSync(p: string, encoding: 'utf8'): string;
  export function writeFileSync(p: string, data: string, encoding: 'utf8'): void;
  export function rmSync(
    p: string,
    options?: { recursive?: boolean; force?: boolean }
  ): void;
}

declare module 'node:os' {
  export function tmpdir(): string;
}

declare module 'node:path' {
  export function join(...paths: string[]): string;
}
