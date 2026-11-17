import { MetadataRoute } from 'next';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { GameStatus, getGames } from '@/shared/models/game';
import {
  GameCategoryStatus,
  getGameCategories,
} from '@/shared/models/game-category';
import {
  getLocalPostsAndCategories,
  getPosts,
  PostStatus,
  PostType,
} from '@/shared/models/post';
import {
  getTaxonomies,
  TaxonomyStatus,
  TaxonomyType,
} from '@/shared/models/taxonomy';

const PAGE_SIZE = 500;

function withLocale(pathname: string, locale: string) {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (locale === defaultLocale) {
    return normalizedPath;
  }
  return normalizedPath === '/'
    ? `/${locale}`
    : `/${locale}${normalizedPath}`;
}

function toAbsoluteUrl(pathname: string) {
  return `${envConfigs.app_url}${pathname === '/' ? '' : pathname}`;
}

async function fetchAllGames() {
  const games: Array<{ slug: string; updatedAt?: Date | null }> = [];
  let page = 1;

  while (true) {
    const rows = await getGames({
      status: GameStatus.PUBLISHED,
      page,
      limit: PAGE_SIZE,
      fields: 'full',
    });
    if (!rows.length) break;

    games.push(...rows.map((item) => ({ slug: item.slug, updatedAt: item.updatedAt })));
    if (rows.length < PAGE_SIZE) break;
    page += 1;
  }

  return games;
}

async function fetchAllGameCategories() {
  const categories: Array<{ slug: string; updatedAt?: Date | null }> = [];
  let page = 1;

  while (true) {
    const rows = await getGameCategories({
      status: GameCategoryStatus.PUBLISHED,
      page,
      limit: PAGE_SIZE,
    });
    if (!rows.length) break;

    categories.push(
      ...rows.map((item) => ({ slug: item.slug, updatedAt: item.updatedAt }))
    );
    if (rows.length < PAGE_SIZE) break;
    page += 1;
  }

  return categories;
}

async function fetchAllBlogPosts() {
  const posts: Array<{ slug: string; updatedAt?: Date | null }> = [];
  let page = 1;

  while (true) {
    const rows = await getPosts({
      type: PostType.ARTICLE,
      status: PostStatus.PUBLISHED,
      page,
      limit: PAGE_SIZE,
    });
    if (!rows.length) break;

    posts.push(...rows.map((item) => ({ slug: item.slug, updatedAt: item.updatedAt })));
    if (rows.length < PAGE_SIZE) break;
    page += 1;
  }

  return posts;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const dedupe = new Set<string>();
  const now = new Date();

  const addEntry = ({
    pathname,
    lastModified,
    changeFrequency = 'weekly',
    priority = 0.7,
  }: {
    pathname: string;
    lastModified?: Date;
    changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority?: number;
  }) => {
    const url = toAbsoluteUrl(pathname);
    if (dedupe.has(url)) return;
    dedupe.add(url);
    entries.push({
      url,
      lastModified: lastModified || now,
      changeFrequency,
      priority,
    });
  };

  const publicStaticPaths = ['/', '/blog', '/showcases', '/updates', '/pricing'];

  locales.forEach((locale) => {
    publicStaticPaths.forEach((path) => {
      addEntry({
        pathname: withLocale(path, locale),
        changeFrequency: path === '/' ? 'daily' : 'weekly',
        priority: path === '/' ? 1 : 0.8,
      });
    });
  });

  try {
    const [games, categories, blogPosts, blogCategories] = await Promise.all([
      fetchAllGames(),
      fetchAllGameCategories(),
      fetchAllBlogPosts(),
      getTaxonomies({
        type: TaxonomyType.CATEGORY,
        status: TaxonomyStatus.PUBLISHED,
        limit: PAGE_SIZE,
      }),
    ]);

    locales.forEach((locale) => {
      games.forEach((game) => {
        addEntry({
          pathname: withLocale(`/game/${game.slug}`, locale),
          lastModified: game.updatedAt || now,
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      });

      categories.forEach((category) => {
        addEntry({
          pathname: withLocale(`/category/${category.slug}`, locale),
          lastModified: category.updatedAt || now,
          changeFrequency: 'weekly',
          priority: 0.75,
        });
      });

      blogPosts.forEach((post) => {
        addEntry({
          pathname: withLocale(`/blog/${post.slug}`, locale),
          lastModified: post.updatedAt || now,
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      });

      blogCategories.forEach((category) => {
        addEntry({
          pathname: withLocale(`/blog/category/${category.slug}`, locale),
          lastModified: category.updatedAt || now,
          changeFrequency: 'weekly',
          priority: 0.65,
        });
      });
    });
  } catch (error) {
    console.error('Failed to build dynamic sitemap entries:', error);
  }

  // Add locale-specific local markdown posts/logs that may not exist in database.
  await Promise.all(
    locales.map(async (locale) => {
      try {
        const [localBlog, localUpdates] = await Promise.all([
          getLocalPostsAndCategories({
            locale,
            type: PostType.ARTICLE,
            postPrefix: '/blog/',
          }),
          getLocalPostsAndCategories({
            locale,
            type: PostType.LOG,
            postPrefix: '/updates/',
          }),
        ]);

        localBlog.posts.forEach((post) => {
          if (!post.slug) return;
          addEntry({
            pathname: withLocale(`/blog/${post.slug}`, locale),
            changeFrequency: 'weekly',
            priority: 0.7,
          });
        });

        localUpdates.posts.forEach((post) => {
          if (!post.slug) return;
          addEntry({
            pathname: withLocale(`/updates/${post.slug}`, locale),
            changeFrequency: 'monthly',
            priority: 0.6,
          });
        });
      } catch (error) {
        console.error(`Failed to build local sitemap entries for ${locale}:`, error);
      }
    })
  );

  return entries;
}
