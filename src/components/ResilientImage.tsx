import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { isSafeUrl } from '../utils/booking';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = isSafeUrl(src) ? src : '';

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#062844] via-[#0a5268] to-[#14845b] text-white/90 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="h-9 w-9 opacity-80" strokeWidth={1.5} aria-hidden="true" />
        {fallbackLabel ? (
          <span className="mt-2 px-4 text-center text-xs font-medium tracking-wide text-white/90">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
