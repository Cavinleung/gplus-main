'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@/shared/lib/utils';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export function Ad({ className }: { className?: string } = {}) {
  const pushedRef = useRef(false);
  // null = checking; false = hide (ad-free); true = show ads
  const [shouldShow, setShouldShow] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const resp = await fetch('/api/user/has-ad-free', { method: 'POST' });
        if (!resp.ok) {
          if (!cancelled) setShouldShow(true);
          return;
        }
        const { code, data } = await resp.json();
        if (cancelled) return;
        // Hide ads for active Monthly / Yearly subscribers
        setShouldShow(!(code === 0 && data?.adFree === true));
      } catch {
        if (!cancelled) setShouldShow(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (shouldShow !== true || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch (error) {
      console.error('AdSense push failed:', error);
    }
  }, [shouldShow]);

  if (shouldShow !== true) {
    return null;
  }

  return (
    <div className={cn('w-full min-h-[250px]', className)}>
      {/* Gplus */}
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-7412833769252816"
        data-ad-slot="4222274397"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
