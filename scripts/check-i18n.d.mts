export interface LangAuditStats {
  totalKeys: number;
  missing: string[];
  empty: string[];
  identicalToEnglish: string[];
  placeholderMismatch: Array<{
    key: string;
    expected: string[];
    actual: string[];
  }>;
}

export function auditUiStrings(): {
  totalKeys: number;
  perLang: Record<string, LangAuditStats>;
}
