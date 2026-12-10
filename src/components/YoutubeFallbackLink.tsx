import { ExternalLink } from 'lucide-react';
import { t } from '../lib/i18n';
import { getYoutubeWatchUrl } from '../lib/youtube';
import type { LanguageCode } from '../types/app';

interface YoutubeFallbackLinkProps {
  videoId: string;
  language: LanguageCode;
  className?: string;
}

export default function YoutubeFallbackLink({
  videoId,
  language,
  className = '',
}: YoutubeFallbackLinkProps) {
  return (
    <div className={`flex items-center justify-end ${className}`}>
      <a
        href={getYoutubeWatchUrl(videoId)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-saffron-600)] hover:underline"
      >
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        <span>{t('video.openOnYoutube', language)}</span>
      </a>
    </div>
  );
}
