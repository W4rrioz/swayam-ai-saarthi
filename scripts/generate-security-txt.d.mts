import type { OwnerConfig } from '../src/config/owner';

export function buildSecurityTxtContent(
  ownerConfig: Partial<OwnerConfig> | Record<string, string | undefined>
): string | null;
export function buildSecurityMarkdown(
  ownerConfig: Partial<OwnerConfig> | Record<string, string | undefined>
): string;
export function runGenerateSecurityFiles(rootDir?: string): {
  written: boolean;
  targetPath: string;
  warning: string | null;
};
