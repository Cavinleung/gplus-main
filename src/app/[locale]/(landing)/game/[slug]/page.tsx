import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { envConfigs } from '@/config';
import { JsonLd } from '@/shared/blocks/common/json-ld';
import { buildGamePageJsonLd } from '@/shared/lib/json-ld';
import {
  buildCanonicalUrl,
  getLanguageAlternates,
  getOpenGraphLocale,
} from '@/shared/lib/seo';
import { findGame, GameStatus, getGames } from '@/shared/models/game';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const canonicalPath = `/game/${slug}`;
  const canonicalUrl = buildCanonicalUrl(canonicalPath, locale);
  const languageAlternates = getLanguageAlternates(canonicalPath);
  const result = await findGame({ slug, status: GameStatus.PUBLISHED });

  if (!result) {
    return {
      title: 'Game Not Found',
      alternates: {
        canonical: canonicalUrl,
        languages: languageAlternates,
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `${result.title} | Play Free Online at G+ Games`;
  const gameTitle = result.title;
  const description =
    result.description?.trim() ||
    `Play ${gameTitle} free online at G+ Games. Instant browser play — no download required.`;
  const imageUrl = result.image || envConfigs.app_preview_image;
  const keywords = `${gameTitle}, ${gameTitle} game, play ${gameTitle} online, free ${gameTitle} game`;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: languageAlternates,
    },
    openGraph: {
      type: 'website',
      locale: getOpenGraphLocale(locale),
      alternateLocale: Object.keys(languageAlternates)
        .filter((key) => key !== locale && key !== 'x-default')
        .map(getOpenGraphLocale),
      url: canonicalUrl,
      title,
      description,
      siteName: envConfigs.app_name,
      images: [imageUrl],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const result = await findGame({ slug, status: GameStatus.PUBLISHED });

  if (!result) {
    notFound();
  }

  const gameData = result;

  // Fetch recommended games from same category
  const recommendedGames = await getGames({
    categoryId: gameData.categoryId,
    status: GameStatus.PUBLISHED,
    limit: 10,
  });

  const GamePlayPage = await getThemePage('game-play');
  const jsonLd = buildGamePageJsonLd({
    locale,
    id: gameData.id,
    slug: gameData.slug,
    title: gameData.title,
    description: gameData.description,
    image: gameData.image,
    categoryName: gameData.categoryName,
    categorySlug: gameData.categorySlug,
    createdAt: gameData.createdAt,
    updatedAt: gameData.updatedAt,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <GamePlayPage
        game={gameData}
        recommendedGames={recommendedGames.filter((g) => g.id !== gameData.id)}
      />
    </>
  );
}
