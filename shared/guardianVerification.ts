declare const process: { env: Record<string, string | undefined> };

export interface GuardianVerificationResult {
  verified: boolean;
  method: string;
  awaitingConfirmation?: boolean;
}

export interface GuardianVerifier {
  readonly method: string;
  readonly isRealProductionVerifier: boolean;
  start(params: { userId: string; guardianEmail: string }): Promise<GuardianVerificationResult>;
  complete(params: { token: string; guardianName?: string }): Promise<GuardianVerificationResult>;
}

export class GuardianVerifierError extends Error {
  readonly code: 'PRODUCTION_REFUSED' | 'NOT_IMPLEMENTED' | 'VERIFICATION_FAILED';
  readonly status: number;

  constructor(
    code: 'PRODUCTION_REFUSED' | 'NOT_IMPLEMENTED' | 'VERIFICATION_FAILED',
    message: string,
    status = 503
  ) {
    super(message);
    this.name = 'GuardianVerifierError';
    this.code = code;
    this.status = status;
  }
}

export const emailLinkDevVerifier: GuardianVerifier = {
  method: 'email_link_dev',
  isRealProductionVerifier: false,

  async start(): Promise<GuardianVerificationResult> {
    if (process.env.VERCEL_ENV === 'production') {
      throw new GuardianVerifierError(
        'PRODUCTION_REFUSED',
        'email_link_dev verifier cannot be used in production.'
      );
    }
    return {
      verified: false,
      method: 'email_link_dev',
      awaitingConfirmation: true,
    };
  },

  async complete(): Promise<GuardianVerificationResult> {
    if (process.env.VERCEL_ENV === 'production') {
      throw new GuardianVerifierError(
        'PRODUCTION_REFUSED',
        'email_link_dev verifier cannot activate minor accounts in production.'
      );
    }
    return {
      verified: true,
      method: 'email_link_dev',
    };
  },
};

export const digiLockerStubVerifier: GuardianVerifier = {
  method: 'digilocker_stub',
  isRealProductionVerifier: false,

  async start(): Promise<GuardianVerificationResult> {
    throw new GuardianVerifierError(
      'NOT_IMPLEMENTED',
      'Guardian identity verification is not yet configured. {{OWNER: choose and integrate a verification method that meets DPDP Rule 10 before enabling under-18 sign-up in production}}'
    );
  },

  async complete(): Promise<GuardianVerificationResult> {
    throw new GuardianVerifierError(
      'NOT_IMPLEMENTED',
      'Guardian identity verification is not yet configured. {{OWNER: choose and integrate a verification method that meets DPDP Rule 10 before enabling under-18 sign-up in production}}'
    );
  },
};

const REGISTERED_VERIFIERS: Record<string, GuardianVerifier> = {
  email_link_dev: emailLinkDevVerifier,
  digilocker_stub: digiLockerStubVerifier,
};

/**
 * Resolves the configured guardian verification implementation and refuses any
 * non-real verifier in production so under-18 accounts cannot become active there.
 */
export function resolveGuardianVerifier(
  verifierName: string | undefined = process.env.GUARDIAN_VERIFIER,
  vercelEnv: string | undefined = process.env.VERCEL_ENV
): GuardianVerifier {
  const key = verifierName?.trim() || 'digilocker_stub';
  const verifier = REGISTERED_VERIFIERS[key];

  if (!verifier) {
    throw new GuardianVerifierError(
      'NOT_IMPLEMENTED',
      'Unknown guardian verifier configured. {{OWNER: choose and integrate a verification method that meets DPDP Rule 10 before enabling under-18 sign-up in production}}'
    );
  }

  if (vercelEnv === 'production' && !verifier.isRealProductionVerifier) {
    throw new GuardianVerifierError(
      'PRODUCTION_REFUSED',
      'Under-18 guardian verification is disabled in production until a verified DPDP Rule 10 method is plugged in.'
    );
  }

  return verifier;
}
