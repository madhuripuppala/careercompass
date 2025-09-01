
'use client';

import { useState, type ReactElement } from 'react';
import Image, { type ImageProps } from 'next/image';

interface ImageWithFallbackProps extends ImageProps {
  fallback: ReactElement;
}

export function ImageWithFallback({
  src,
  fallback,
  alt,
  ...props
}: ImageWithFallbackProps) {
  const [error, setError] = useState(false);

  if (error || !src) {
    return fallback;
  }

  return (
    <Image
      alt={alt}
      src={src}
      onError={() => setError(true)}
      {...props}
    />
  );
}
