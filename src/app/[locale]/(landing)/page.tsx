import { getTranslations, setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { JsonLd } from '@/shared/blocks/common/json-ld';
import { buildHomePageJsonLd } from '@/shared/lib/json-ld';
import { getMetadata } from '@/shared/lib/seo';
import { DynamicPage } from '@/shared/types/blocks/landing';
import { getGames, getGamesCount, GameStatus } from '@/shared/models/game';
import { findGameCategory } from '@/shared/models/game-category';

export const revalidate = 3600;
export const generateMetadata = getMetadata({
  canonicalUrl: '/',
});

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('pages.index');
  const metadata = await getTranslations('common.metadata');

  // get page data
  const page: DynamicPage = t.raw('page');

  const NEW_ARRIVALS_PAGE_SIZE = 36;
  const totalCount = await getGamesCount({ status: GameStatus.PUBLISHED });
  const initialGames = await getGames({
    status: GameStatus.PUBLISHED,
    limit: NEW_ARRIVALS_PAGE_SIZE,
    page: 1,
    orderBy: 'newest',
  });

  const popularCategory = await findGameCategory({ slug: 'popular' });
  const popularGames = popularCategory
    ? await getGames({
        categoryId: popularCategory.id,
        status: GameStatus.PUBLISHED,
        limit: 12,
        page: 1,
      })
    : [];

  const jsonLd = buildHomePageJsonLd({
    locale,
    title: metadata('title'),
    description: metadata('description'),
    games: popularGames,
  });

  // load page component
  const Page = await getThemePage('dynamic-page');

  return (
    <>
      <JsonLd data={jsonLd} />
      <Page
        locale={locale}
        page={page}
        data={{
          initialGames,
          popularGames,
          totalCount,
          pageSize: NEW_ARRIVALS_PAGE_SIZE,
        }}
      />
    </>
  );
}
