import { getThemeBlock } from '@/core/theme';

export default async function GamePlayPage({
  game,
  recommendedGames
}: {
  game: any;
  recommendedGames: any[];
}) {
  const GamiaryGamePlay = await getThemeBlock('gamiary-game-play');
  const GamiaryHeader = await getThemeBlock('gamiary-header');
  const GamiaryFooter = await getThemeBlock('gamiary-footer');

  return (
    <>
      <GamiaryGamePlay game={game} recommendedGames={recommendedGames} />
    </>
  );
}

