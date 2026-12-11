import {
  STORAGE_KEYS,
  clearSarthiChat,
  isSharedComputerMode,
} from './storage';

// Bump CONSENT_VERSION whenever the consent disclosure copy changes so learners are asked again.
export const CONSENT_VERSION = 2;

// OWNER: verifiable parental consent approach, lawyer to advise before 13 May 2027 (see docs/OWNER_ACTIONS.md)
const AI_CONSENT_DECLINED_SESSION_KEY = 'swayam-ai-consent-declined';

export interface AiConsentRecord {
  version: number;
  grantedAt: string;
}

export interface AiConsentStatus {
  granted: boolean;
  record: AiConsentRecord | null;
  requiredVersion: number;
  declinedOffline: boolean;
}

/**
 * Abstraction over AI consent state so a verifiable parental-consent mechanism
 * can replace the on-device self-attested gate cleanly later.
 */
export interface ConsentVerificationProvider {
  getStatus(): AiConsentStatus;
  hasValidConsent(): boolean;
  grantConsent(): AiConsentRecord;
  declineOfflineMode(): void;
  withdrawConsent(): void;
}

function getActiveStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return isSharedComputerMode() ? sessionStorage : localStorage;
  } catch {
    return null;
  }
}

function parseConsentRecord(raw: string | null): AiConsentRecord | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const obj = parsed as Record<string, unknown>;
    if (
      typeof obj.version !== 'number' ||
      !Number.isInteger(obj.version) ||
      obj.version !== CONSENT_VERSION ||
      typeof obj.grantedAt !== 'string' ||
      !Number.isFinite(Date.parse(obj.grantedAt))
    ) {
      return null;
    }
    return {
      version: obj.version,
      grantedAt: obj.grantedAt,
    };
  } catch {
    return null;
  }
}

function readStoredConsentRecord(): AiConsentRecord | null {
  try {
    if (typeof window === 'undefined') return null;
    if (isSharedComputerMode()) {
      return parseConsentRecord(sessionStorage.getItem(STORAGE_KEYS.AI_CONSENT));
    }
    return parseConsentRecord(localStorage.getItem(STORAGE_KEYS.AI_CONSENT));
  } catch {
    return null;
  }
}

function isDeclinedInSession(): boolean {
  try {
    if (typeof sessionStorage === 'undefined') return false;
    return sessionStorage.getItem(AI_CONSENT_DECLINED_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

const localOnDeviceConsentProvider: ConsentVerificationProvider = {
  getStatus(): AiConsentStatus {
    const record = readStoredConsentRecord();
    return {
      granted: record !== null,
      record,
      requiredVersion: CONSENT_VERSION,
      declinedOffline: record === null && isDeclinedInSession(),
    };
  },

  hasValidConsent(): boolean {
    return readStoredConsentRecord() !== null;
  },

  grantConsent(): AiConsentRecord {
    const record: AiConsentRecord = {
      version: CONSENT_VERSION,
      grantedAt: new Date().toISOString(),
    };
    try {
      const store = getActiveStorage();
      store?.setItem(STORAGE_KEYS.AI_CONSENT, JSON.stringify(record));
      if (isSharedComputerMode() && typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEYS.AI_CONSENT);
      }
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(AI_CONSENT_DECLINED_SESSION_KEY);
      }
      window.dispatchEvent(
        new CustomEvent('swayam:storage-updated', { detail: { key: STORAGE_KEYS.AI_CONSENT } })
      );
    } catch {
      // ignore storage errors gracefully
    }
    return record;
  },

  declineOfflineMode(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEYS.AI_CONSENT);
      }
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(STORAGE_KEYS.AI_CONSENT);
        sessionStorage.setItem(AI_CONSENT_DECLINED_SESSION_KEY, 'true');
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('swayam:storage-updated', { detail: { key: STORAGE_KEYS.AI_CONSENT } })
        );
      }
    } catch {
      // ignore storage errors
    }
  },

  withdrawConsent(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEYS.AI_CONSENT);
      }
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(STORAGE_KEYS.AI_CONSENT);
        sessionStorage.removeItem(AI_CONSENT_DECLINED_SESSION_KEY);
      }
      clearSarthiChat();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('swayam:storage-updated', { detail: { key: STORAGE_KEYS.AI_CONSENT } })
        );
      }
    } catch {
      // ignore storage errors
    }
  },
};

export const consentGate: ConsentVerificationProvider = localOnDeviceConsentProvider;

export function getAiConsentStatus(): AiConsentStatus {
  return consentGate.getStatus();
}

export function hasValidAiConsent(): boolean {
  return consentGate.hasValidConsent();
}

export function grantAiConsent(): AiConsentRecord {
  return consentGate.grantConsent();
}

export function declineAiConsentOffline(): void {
  consentGate.declineOfflineMode();
}

export function withdrawAiConsent(): void {
  consentGate.withdrawConsent();
}
