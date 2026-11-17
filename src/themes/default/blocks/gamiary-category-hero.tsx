'use client';

// import { ChevronRight } from 'lucide-react';

import { useTranslations } from 'next-intl';
import { Link } from '@/core/i18n/navigation';

interface GamiaryCategoryHeroProps {
  title?: string;
  subtitle?: string;
  description?: string;
  games_count?: number | string;
}

export function GamiaryCategoryHero({
  title,
  subtitle,
  games_count = 20,
}: GamiaryCategoryHeroProps) {
  const t = useTranslations('gamiary');
  const resolvedTitle = title || t('default_category_title');
  const resolvedSubtitle = subtitle || t('category_default_subtitle');

  return (
    <section className="mb-8 pt-2 sm:pt-4">
      {/* Breadcrumbs */}
      <nav className="mb-6 border-b border-border/30 pb-4">
        <ol className="flex items-center space-x-2 text-sm text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-primary hover:underline decoration-primary decoration-2 underline-offset-4 transition-all">{t('home')}</Link>
          </li>
          <li>/</li>
          <li className="text-foreground">{t('category_games', { category: resolvedTitle })}</li>
        </ol>
      </nav>

      {/* Hero Content */}
      <div className="relative">
        <h1 className="text-4xl font-[family-name:var(--font-heading)] font-bold text-foreground mb-4 drop-shadow-[0_0_10px_rgba(124,58,237,0.3)]">
          {t('best_free_online', { title: resolvedTitle })}
        </h1>
        
        <p className="text-muted-foreground text-lg mb-2">
          {resolvedSubtitle}
        </p>

        <p className="text-sm text-muted-foreground mb-6" dangerouslySetInnerHTML={{ __html: (t.raw('also_looking_for') as string).replace(/{lowerTitle}/g, resolvedTitle.toLowerCase()) }} />

        <p className="text-sm text-muted-foreground mb-6">
          {t('discover_free', { lowerTitle: resolvedTitle.toLowerCase() })}
        </p>

        {/* Info Bars */}
        <div className="mt-8 pt-6 border-t border-border dark:border-[#4C1D95]/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_5px_var(--primary)]"></div>
              <span>{t('explore_more', { lowerTitle: resolvedTitle.toLowerCase() })}</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <div className="w-1.5 h-1.5 bg-secondary rounded-full"></div>
                <span>{t('available', { count: String(games_count) })}</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <div className="w-1.5 h-1.5 bg-destructive rounded-full"></div>
                <span>{t('free_to_play')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
