export interface ViteEnvFinding {
  file: string;
  line: number;
  match: string;
}

export interface DistFinding {
  file: string;
  match: string;
}

export interface SecurityBuildCheckResult {
  ok: boolean;
  missingDist: boolean;
  viteFindings: ViteEnvFinding[];
  distExists: boolean;
  distFindings: DistFinding[];
}

export function scanForExposedViteEnvVars(rootDir?: string): ViteEnvFinding[];
export function scanDistForForbiddenSecrets(distDir?: string): {
  exists: boolean;
  findings: DistFinding[];
};
export function runSecurityBuildCheck(options?: {
  rootDir?: string;
  distDir?: string;
  requireDist?: boolean;
}): SecurityBuildCheckResult;
