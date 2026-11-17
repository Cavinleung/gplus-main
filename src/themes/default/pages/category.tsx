import { getThemeBlock } from '@/core/theme';
import { getTranslations } from 'next-intl/server';
import { MarkdownContent } from '@/shared/blocks/common/markdown-content';

export default async function CategoryPage({
  category,
  initialGames,
  totalCount,
  currentPage = 1,
  pageSize = 24,
}: {
  category: any;
  initialGames: any[];
  totalCount: number;
  currentPage?: number;
  pageSize?: number;
}) {
  const t = await getTranslations('gamiary');
  const GamiaryCategoryHero = await getThemeBlock('gamiary-category-hero');
  const GamiaryCategoryGrid = await getThemeBlock('gamiary-category-grid');

  return (
    <>
      <GamiaryCategoryHero 
        title={category.name}
        subtitle={category.subtitle || t('category_default_subtitle')}
        games_count={totalCount}
      />
      
      <GamiaryCategoryGrid 
        initialGames={initialGames} 
        totalCount={totalCount}
        currentPage={currentPage}
        pageSize={pageSize}
      />

      {category.description && (
        <section>
          <div className="bg-gradient-to-br from-muted/30 to-muted/10 rounded-2xl border border-border/50">
            <div className="max-w-none">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-3">
                  <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                  {t('about_category_games', { category: category.name })}
                </h2>
                <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mb-6"></div>
              </div>
              <div className="text-muted-foreground leading-relaxed text-base prose prose-slate dark:prose-invert max-w-none">
                <MarkdownContent content={category.description} />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}


