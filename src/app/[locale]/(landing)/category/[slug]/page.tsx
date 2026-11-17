import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { getThemePage } from '@/core/theme';
import { envConfigs } from '@/config';
import {
  buildCanonicalUrl,
  getLanguageAlternates,
  getOpenGraphLocale,
} from '@/shared/lib/seo';
import { GameStatus, getGames, getGamesCount } from '@/shared/models/game';
import {
  findGameCategory,
  GameCategoryStatus,
} from '@/shared/models/game-category';

export const revalidate = 3600;

function buildCategoryMetaDescription(
  rawDescription: string | null | undefined,
  categoryName: string
) {
  const fallback = `Browse and play ${categoryName} games online for free.`;
  if (!rawDescription) return fallback;

  const plainText = rawDescription
    // Remove fenced/inline code
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    // Convert markdown links/images
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove markdown heading/blockquote/list markers
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    // Remove HTML tags if present
    .replace(/<[^>]*>/g, ' ')
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim();

  if (!plainText) return fallback;
  return plainText.length > 180
    ? `${plainText.slice(0, 177).trimEnd()}...`
    : plainText;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const canonicalPath = `/category/${slug}`;
  const canonicalUrl = buildCanonicalUrl(canonicalPath, locale);
  const languageAlternates = getLanguageAlternates(canonicalPath);
  const category = await findGameCategory({
    slug,
    status: GameCategoryStatus.PUBLISHED,
  });

  if (!category) {
    return {
      title: 'Category Not Found',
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

  const categoryName = category.name;
  const title = `${categoryName} Games | Play Free Online at G+ Games`;
  const description = buildCategoryMetaDescription(
    category.description,
    categoryName
  );
  const imageUrl = category.image || envConfigs.app_preview_image;
  const keywords = `${categoryName} games, ${categoryName} online games, free ${categoryName} games, play ${categoryName} games`;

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

const CATEGORY_PAGE_SIZE = 24;

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale, slug } = await params;
  const { page: pageParam } = await searchParams;
  setRequestLocale(locale);

  const category = await findGameCategory({
    slug,
    status: GameCategoryStatus.PUBLISHED,
  });

  if (!category) {
    notFound();
  }

  const totalCount = await getGamesCount({
    categoryId: category.id,
    status: GameStatus.PUBLISHED,
  });

  const totalPages = Math.max(1, Math.ceil(totalCount / CATEGORY_PAGE_SIZE));
  const requestedPage = Number(pageParam) || 1;
  const currentPage = Math.min(
    Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1),
    totalPages
  );

  const initialGames = await getGames({
    categoryId: category.id,
    status: GameStatus.PUBLISHED,
    limit: CATEGORY_PAGE_SIZE,
    page: currentPage,
  });

  const CategoryPageView = await getThemePage('category');

  return (
    <CategoryPageView
      category={category}
      initialGames={initialGames}
      totalCount={totalCount}
      currentPage={currentPage}
      pageSize={CATEGORY_PAGE_SIZE}
    />
  );
}
