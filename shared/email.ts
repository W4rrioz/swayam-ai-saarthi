declare const process: { env: Record<string, string | undefined> };

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface EmailSender {
  readonly id: string;
  sendEmail(message: EmailMessage): Promise<void>;
}

export class EmailDeliveryError extends Error {
  readonly code: 'EMAIL_NOT_CONFIGURED' | 'EMAIL_SEND_FAILED';
  readonly status: number;

  constructor(code: 'EMAIL_NOT_CONFIGURED' | 'EMAIL_SEND_FAILED', message: string, status = 503) {
    super(message);
    this.name = 'EmailDeliveryError';
    this.code = code;
    this.status = status;
  }
}

export function createResendEmailSender(config?: {
  apiKey?: string;
  from?: string;
}): EmailSender {
  const apiKey = (config?.apiKey ?? process.env.RESEND_API_KEY ?? '').trim();
  const from = (config?.from ?? process.env.EMAIL_FROM ?? '').trim();

  return {
    id: 'resend',
    async sendEmail(message: EmailMessage): Promise<void> {
      if (!apiKey || !from) {
        throw new EmailDeliveryError(
          'EMAIL_NOT_CONFIGURED',
          'Guardian email delivery is not configured on the server.',
          503
        );
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
          ...(message.html ? { html: message.html } : {}),
        }),
      });

      if (!res.ok) {
        throw new EmailDeliveryError(
          'EMAIL_SEND_FAILED',
          'Could not send confirmation email right now.',
          502
        );
      }
    },
  };
}

export function resolveEmailSender(providerName = process.env.EMAIL_PROVIDER): EmailSender {
  const normalized = providerName?.trim().toLowerCase() ?? '';
  if (normalized === 'resend') {
    return createResendEmailSender();
  }
  throw new EmailDeliveryError(
    'EMAIL_NOT_CONFIGURED',
    'Guardian email provider is not configured on the server.',
    503
  );
}
