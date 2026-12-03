import { useState } from 'react';

const EDITORIAL_FALLBACK = '/images/fallback-editorial.svg';
const AVATAR_FALLBACK = '/images/fallback-avatar.svg';

/**
 * Responsive editorial image with automatic branded fallback,
 * lazy loading for below-the-fold images, and CLS-safe sizing.
 */
export default function EditorialImage({
  src,
  alt,
  className = '',
  priority = false,
  variant = 'editorial',
  width,
  height,
}) {
  const fallbackSrc = variant === 'avatar' ? AVATAR_FALLBACK : EDITORIAL_FALLBACK;
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    if (!failed) {
      setFailed(true);
      setImgSrc(fallbackSrc);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}
