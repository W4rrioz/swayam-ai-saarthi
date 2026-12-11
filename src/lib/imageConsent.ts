const IMAGE_CONSENT_KEYS = ['swayam-marksheet-ocr-consent', 'swayam-image-upload-consent'] as const;

export function hasImageUploadConsent(): boolean {
  try {
    if (typeof sessionStorage === 'undefined') return false;
    return IMAGE_CONSENT_KEYS.some((key) => sessionStorage.getItem(key) === 'granted');
  } catch {
    return false;
  }
}

export function recordImageUploadConsent(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('swayam-marksheet-ocr-consent', 'granted');
      sessionStorage.setItem('swayam-image-upload-consent', 'granted');
    }
  } catch {
    // Ignore storage errors gracefully
  }
}
