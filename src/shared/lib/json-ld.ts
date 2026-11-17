import { envConfigs } from '@/config';
import { buildCanonicalUrl } from '@/shared/lib/seo';

export type HomeJsonLdGame = {
  title: string;
  slug: string;
  plays?: number | string | null;
};

export type GamePageJsonLdInput = {
  locale: string;
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  image?: string | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
};

function absoluteUrl(pathOrUrl: string) {
  if (!pathOrUrl) return envConfigs.app_url;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const base = envConfigs.app_url.replace(/\/$/, '');
  return `${base}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

function stripInvisible(text: string) {
  return text.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
}

function toIsoDate(value?: Date | string | null) {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

export function buildHomePageJsonLd({
  locale,
  title,
  description,
  games = [],
}: {
  locale: string;
  title: string;
  description: string;
  games?: HomeJsonLdGame[];
}) {
  const siteUrl = absoluteUrl('/');
  const pageUrl = buildCanonicalUrl('/', locale);
  const siteName = stripInvisible(envConfigs.app_name || 'G+ Games');
  const pageTitle = stripInvisible(title) || siteName;
  const pageDescription =
    stripInvisible(description) ||
    stripInvisible(envConfigs.app_description) ||
    `Play free unblocked games online at ${siteName}.`;
  const logoUrl = absoluteUrl(envConfigs.app_logo || '/logo.png');
  const imageUrl = absoluteUrl(
    envConfigs.app_preview_image || '/preview.png'
  );

  const sortedGames = [...games]
    .filter((game) => game?.slug && game?.title)
    .sort((a, b) => Number(b.plays || 0) - Number(a.plays || 0))
    .slice(0, 12);

  const itemListElement = sortedGames.map((game, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: stripInvisible(game.title),
    url: buildCanonicalUrl(`/game/${game.slug}`, locale),
  }));

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}#organization`,
      name: siteName,
      alternateName: ['G Plus Games', 'Unblocked Games G Plus'],
      url: siteUrl,
      description: pageDescription,
      logo: {
        '@type': 'ImageObject',
        url: logoUrl,
      },
      image: imageUrl,
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}#website`,
      name: siteName,
      alternateName: ['G Plus Games', 'Unblocked Games G Plus'],
      url: siteUrl,
      description: pageDescription,
      inLanguage: locale || 'en',
      publisher: {
        '@id': `${siteUrl}#organization`,
      },
    },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: pageTitle,
      description: pageDescription,
      inLanguage: locale || 'en',
      isPartOf: {
        '@id': `${siteUrl}#website`,
      },
      about: {
        '@id': `${siteUrl}#organization`,
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: imageUrl,
      },
      ...(itemListElement.length
        ? {
            mainEntity: {
              '@type': 'ItemList',
              name: 'Must Try Games',
              itemListOrder: 'https://schema.org/ItemListOrderAscending',
              numberOfItems: itemListElement.length,
              itemListElement,
            },
          }
        : {}),
    },
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildGamePageJsonLd(game: GamePageJsonLdInput) {
  const siteUrl = absoluteUrl('/');
  const siteName = stripInvisible(envConfigs.app_name || 'G+ Games');
  const pageUrl = buildCanonicalUrl(`/game/${game.slug}`, game.locale);
  const gameName = stripInvisible(game.title);
  const gameDescription =
    stripInvisible(game.description || '') ||
    `Play ${gameName} free online at ${siteName}. Instant browser play — no download required.`;
  const imageUrl = absoluteUrl(
    game.image || envConfigs.app_preview_image || '/preview.png'
  );
  const datePublished = toIsoDate(game.createdAt);
  const dateModified = toIsoDate(game.updatedAt) || datePublished;
  const categoryName = stripInvisible(game.categoryName || '');
  const categorySlug = game.categorySlug || '';
  const categoryUrl = categorySlug
    ? buildCanonicalUrl(`/category/${categorySlug}`, game.locale)
    : undefined;

  const breadcrumbItems: Record<string, unknown>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: buildCanonicalUrl('/', game.locale),
    },
  ];

  if (categoryUrl && categoryName) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: categoryName,
      item: categoryUrl,
    });
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: gameName,
      item: pageUrl,
    });
  } else {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: gameName,
      item: pageUrl,
    });
  }

  const gameId = `${pageUrl}#game-${game.id}`;

  const videoGame: Record<string, unknown> = {
    '@type': ['VideoGame', 'WebApplication'],
    '@id': gameId,
    name: gameName,
    description: gameDescription,
    url: pageUrl,
    image: imageUrl,
    applicationCategory: 'GameApplication',
    ...(categoryName ? { applicationSubCategory: categoryName } : {}),
    genre: categoryName || 'Browser Game',
    gamePlatform: [
      'https://schema.org/DesktopWebPlatform',
      'https://schema.org/MobileWebPlatform',
    ],
    operatingSystem: [
      'Windows',
      'Chrome OS',
      'Linux',
      'macOS',
      'Android',
      'iOS',
    ],
    browserRequirements: 'Requires an HTML5-compatible web browser',
    playMode: 'https://schema.org/SinglePlayer',
    offers: {
      '@type': 'Offer',
      price: 0,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    provider: {
      '@id': `${siteUrl}#organization`,
    },
    publisher: {
      '@id': `${siteUrl}#organization`,
    },
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}#organization`,
        name: siteName,
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: absoluteUrl(envConfigs.app_logo || '/logo.png'),
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}#website`,
        name: siteName,
        url: siteUrl,
        publisher: {
          '@id': `${siteUrl}#organization`,
        },
      },
      {
        '@type': 'ItemPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${gameName} | Play Free Online at ${siteName}`,
        description: gameDescription,
        inLanguage: game.locale || 'en',
        isPartOf: {
          '@id': `${siteUrl}#website`,
        },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: imageUrl,
        },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems,
        },
        mainEntity: {
          '@id': gameId,
        },
      },
      videoGame,
    ],
  };
}
