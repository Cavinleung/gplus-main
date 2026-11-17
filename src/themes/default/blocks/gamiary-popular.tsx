'use client';

import { GamiaryGameCard } from './gamiary-game-card';

export function GamiaryPopular({
  popularGames = [],
}: {
  popularGames?: any[];
}) {
  if (!popularGames.length) return null;

  const sortedGames = [...popularGames].sort(
    (a, b) => Number(b.plays) - Number(a.plays)
  );

  return (
    <section className="mb-8">
      <h2 className="mb-3 font-[family-name:var(--font-heading)] text-xl font-bold text-foreground md:text-2xl">
        Must Try Games!
      </h2>
      <div className="rounded-xl bg-zinc-100/80 p-3 dark:bg-zinc-950/90 md:p-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4 md:gap-3 lg:grid-cols-6">
          {sortedGames.map((game, idx) => (
            <GamiaryGameCard
              key={`popular-${game.id}-${idx}`}
              title={game.title}
              plays={game.plays}
              image={game.image}
              href={`/game/${game.slug}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
