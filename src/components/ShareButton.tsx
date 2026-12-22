import { useEffect, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import type { Language } from '../types';

interface ShareButtonProps {
  title: string;
  text: string;
  url?: string;
  language: Language;
  variant?: 'outline' | 'subtle' | 'icon';
  className?: string;
}

const LABELS = {
  share: {
    id: 'Bagikan',
    en: 'Share',
    de: 'Teilen',
    ja: '共有',
  },
  copied: {
    id: 'Tersalin',
    en: 'Copied',
    de: 'Kopiert',
    ja: 'コピー済',
  },
};

export function ShareButton({
  title,
  text,
  url,
  language,
  variant = 'outline',
  className = '',
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const markCopied = () => {
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const shareUrl = url || window.location.href;
    const shareText = `${title} — ${text}\n${shareUrl}`;

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title,
          text,
          url: shareUrl,
        });
        return;
      }
    } catch (err) {
      // User cancelled native share sheet — don't treat as error
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      markCopied();
    } catch {
      // Fallback textarea copy for restricted iframe contexts
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        if (document.execCommand('copy')) {
          markCopied();
        }
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const label = copied ? LABELS.copied[language] : LABELS.share[language];

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleShare}
        title={label}
        aria-label={`${label}: ${title}`}
        className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-[#c3d9d5] bg-white text-[#062844] transition-colors hover:bg-[#edf5f4] ${className || 'h-9 w-9'}`}
      >
        {copied ? (
          <Check className="h-4 w-4 text-[#14845b]" aria-hidden="true" />
        ) : (
          <Share2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={`${label}: ${title}`}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
        variant === 'subtle'
          ? 'text-[#365160] hover:bg-[#edf5f4] hover:text-[#062844]'
          : 'border border-[#c3d9d5] bg-white text-[#062844] hover:bg-[#edf5f4]'
      } ${className}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#14845b]" aria-hidden="true" />
      ) : (
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}
