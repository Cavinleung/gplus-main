'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { GamiaryGameCard } from './gamiary-game-card';
import { Button } from '@/shared/components/ui/button';
import { fetchMoreGames } from '@/app/[locale]/(landing)/actions';

const DEFAULT_PAGE_SIZE = 36;

export function GamiaryHomeGrid({
  initialGames = [],
  totalCount = 0,
  pageSize = DEFAULT_PAGE_SIZE,
}: {
  initialGames?: any[];
  totalCount?: number;
  pageSize?: number;
}) {
  const t = useTranslations('gamiary');
  const [games, setGames] = useState(initialGames);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialGames.length < totalCount);

  const handleLoadMore = async () => {
    if (loading) return;

    if (!hasMore) {
      toast.info(t('no_more_games'));
      return;
    }

    setLoading(true);
    try {
      const nextPage = page + 1;
      const newGames = await fetchMoreGames({
        page: nextPage,
        limit: pageSize,
        orderBy: 'newest',
      });

      if (newGames.length > 0) {
        setGames((prev) => {
          const existingIds = new Set(prev.map((game) => game.id));
          const appended = newGames.filter((game) => !existingIds.has(game.id));
          const updatedGames = [...prev, ...appended];
          if (updatedGames.length >= totalCount || newGames.length < pageSize) {
            setHasMore(false);
          }
          return updatedGames;
        });
        setPage(nextPage);
      } else {
        setHasMore(false);
        toast.info(t('no_more_games'));
      }
    } catch (error) {
      console.error('Failed to load more games:', error);
      toast.error(t('failed_load_more_games'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-2 md:py-4">
      <h1 className="sr-only">{t('home_sr_title')}</h1>
      <section className="mb-12">
        <h2 className="mb-3 font-[family-name:var(--font-heading)] text-xl font-bold text-foreground md:text-2xl">
          New Arrivals!!!
        </h2>
        <div className="rounded-xl bg-zinc-100/80 p-3 dark:bg-zinc-950/90 md:p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4 md:gap-3 lg:grid-cols-6">
            {games.map((game, idx) => (
              <GamiaryGameCard
                key={`${game.id}-${idx}`}
                title={game.title}
                plays={game.plays}
                image={game.image}
                href={`/game/${game.slug}`}
              />
            ))}
          </div>
        </div>

        {games.length > 0 && hasMore && (
          <div className="mt-8 flex flex-col items-center">
            <Button
              onClick={handleLoadMore}
              disabled={loading}
              variant="outline"
              size="lg"
              className="min-h-[44px] min-w-[44px] rounded-md border border-border bg-primary px-8 py-4 font-[family-name:var(--font-heading)] text-base font-semibold text-primary-foreground shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-colors duration-200 hover:border-transparent hover:bg-secondary hover:text-secondary-foreground disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#4C1D95]"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('loading')}
                </>
              ) : (
                t('load_more')
              )}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
