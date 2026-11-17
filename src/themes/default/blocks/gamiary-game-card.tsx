'use client';

import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';
import { useTranslations } from 'next-intl';

interface GameCardProps {
  title: string;
  plays: string | number;
  image: string;
  href: string;
}

export function GamiaryGameCard({ title, plays, image, href }: GameCardProps) {
  const t = useTranslations('gamiary');
  const formattedPlays =
    typeof plays === 'number'
      ? plays >= 1000
        ? `${(plays / 1000).toFixed(1)}k`
        : plays.toString()
      : plays;

  return (
    <Link
      href={href}
      className={cn(
        'group block w-full overflow-hidden rounded-xl',
        'border-2 border-transparent bg-zinc-900',
        'transition-colors duration-200 ease-out',
        'hover:border-red-500',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background'
      )}
    >
      <div className="relative aspect-video overflow-hidden bg-muted dark:bg-zinc-800">
        <img
          src={image}
          alt={`Play ${title} - Free Game Online`}
          loading="lazy"
          decoding="async"
          className="h-full w-full select-none object-cover object-center"
        />
        {Number(plays) > 0 && (
          <span className="absolute right-1.5 top-1.5 rounded-md bg-black/85 px-1.5 py-0.5 text-[10px] font-medium leading-none text-white sm:right-2 sm:top-2 sm:text-xs sm:leading-none">
            {t('plays_count', { count: formattedPlays })}
          </span>
        )}
      </div>
      <div className="bg-zinc-900 px-2 py-2 text-center transition-colors duration-200 ease-out group-hover:bg-red-600 sm:py-2.5">
        <h3 className="truncate font-[family-name:var(--font-heading)] text-sm font-semibold text-white sm:text-base">
          {title}
        </h3>
      </div>
    </Link>
  );
}
