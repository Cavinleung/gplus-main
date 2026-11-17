'use client';

import { useMemo, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { GamiaryGameCard } from './gamiary-game-card';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

function getVisiblePages(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);

  return pages;
}

export function GamiaryCategoryGrid({
  initialGames = [],
  totalCount = 0,
  currentPage = 1,
  pageSize = 24,
}: {
  initialGames?: any[];
  totalCount?: number;
  currentPage?: number;
  pageSize?: number;
}) {
  const t = useTranslations('gamiary');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const page = Math.min(Math.max(1, currentPage), totalPages);
  const visiblePages = useMemo(
    () => getVisiblePages(page, totalPages),
    [page, totalPages]
  );

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;

    const params = new URLSearchParams(searchParams.toString());
    if (nextPage === 1) {
      params.delete('page');
    } else {
      params.set('page', String(nextPage));
    }
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: true });
    });
  };

  return (
    <div>
      <div
        className={cn(
          'grid grid-cols-2 gap-2 rounded-xl bg-zinc-100/80 p-3 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4 md:gap-3 md:p-4 lg:grid-cols-6 dark:bg-zinc-950/90',
          isPending && 'opacity-60 pointer-events-none'
        )}
      >
        {initialGames.map((game, idx) => (
          <GamiaryGameCard
            key={`${game.id}-${idx}`}
            title={game.title}
            plays={game.plays}
            image={game.image}
            href={`/game/${game.slug}`}
          />
        ))}
      </div>

      {initialGames.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-muted-foreground">{t('no_games_category')}</p>
        </div>
      ) : totalPages > 1 ? (
        <div className="mt-10 flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isPending}
              onClick={() => goToPage(page - 1)}
              className="min-h-9 gap-1 px-2.5"
              aria-label={t('prev_page')}
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t('prev_page')}</span>
            </Button>

            {visiblePages.map((item, idx) =>
              item === 'ellipsis' ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-sm text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <Button
                  key={item}
                  type="button"
                  variant={item === page ? 'default' : 'outline'}
                  size="sm"
                  disabled={isPending}
                  onClick={() => goToPage(item)}
                  className={cn(
                    'min-h-9 min-w-9 px-0 font-[family-name:var(--font-heading)]',
                    item === page && 'pointer-events-none'
                  )}
                  aria-current={item === page ? 'page' : undefined}
                >
                  {item}
                </Button>
              )
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isPending}
              onClick={() => goToPage(page + 1)}
              className="min-h-9 gap-1 px-2.5"
              aria-label={t('next_page')}
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>{t('next_page')}</span>
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            {t('page_of', { page, total: totalPages })}
          </p>
        </div>
      ) : null}
    </div>
  );
}
