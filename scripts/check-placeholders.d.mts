export interface PlaceholderFinding {
  file: string;
  line: number;
  match: string;
}

export interface LegalCheckEvaluation {
  placeholders: PlaceholderFinding[];
  emptyOwnerFields: string[];
  isProdEnv: boolean;
  hasFindings: boolean;
  shouldFail: boolean;
  exitCode: number;
}

export const PLACEHOLDER_RE: RegExp;
export const SCAN_DIRS: string[];
export const REQUIRED_OWNER_FIELDS: string[];
export const REPO_ROOT_DIR: string;

export function findPlaceholdersInText(text: string, relPath: string): PlaceholderFinding[];
export function findPlaceholders(
  rootDir?: string,
  options?: { dirs?: string[] }
): PlaceholderFinding[];
export function parseOwnerConfigFromText(source: string): Record<string, string>;
export function loadOwnerConfig(rootDir?: string): Record<string, string>;
export function findEmptyOwnerFields(rootDir?: string): string[];
export function evaluateLegalCheck(options?: {
  rootDir?: string;
  strict?: boolean;
  ifProduction?: boolean;
  env?: Record<string, string | undefined>;
}): LegalCheckEvaluation;
