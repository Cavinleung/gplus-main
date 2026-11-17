import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';
import { Zap, Globe, ShieldCheck, Trophy, Search as SearchIcon, MousePointer2 } from 'lucide-react';

import { useTranslations } from 'next-intl';

export function GamiarySeoContent() {
  const t = useTranslations('gamiary');
  
  return (
    <section className="mt-12 md:mt-16">
      <div className="bg-muted/50 rounded-2xl md:rounded-[2rem] p-6 md:p-12 mb-12 border border-border/50 shadow-inner">
        <div className="max-w-4xl">
          <h2 className="text-2xl md:text-4xl font-black text-foreground mb-6 tracking-tight leading-tight">
            {t('welcome_title')}
          </h2>
          <div className="text-muted-foreground space-y-6 mb-10">
            <h3 className="text-xl md:text-2xl font-bold text-foreground/90">{t('welcome_subtitle')}</h3>
            <div className="space-y-4 text-base md:text-lg leading-relaxed">
              <p dangerouslySetInnerHTML={{ __html: t.raw('welcome_desc_1') as string }} />
              <p>{t('welcome_desc_2')}</p>
            </div>
          </div>
        </div>

        <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-heading)] font-bold text-foreground mb-8 flex items-center gap-3 drop-shadow-[0_0_8px_rgba(124,58,237,0.3)]">
          <div className="w-1.5 h-8 bg-primary rounded-full shadow-[0_0_8px_var(--primary)]"></div>
          {t('why_choose_title')}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-12">
          <FeatureCard 
            icon={<Trophy className="w-6 h-6 text-[#F59E0B]" />}
            title={t('track_journey_title')}
            description={t('track_journey_desc')}
            gradient="from-[#F59E0B]/10 to-transparent"
          />
          <FeatureCard 
            icon={<SearchIcon className="w-6 h-6 text-primary" />}
            title={t('discover_games_title')}
            description={t('discover_games_desc')}
            gradient="from-primary/10 to-transparent"
          />
          <FeatureCard 
            icon={<Zap className="w-6 h-6 text-purple-500" />}
            title={t('instant_play_title')}
            description={t('instant_play_desc')}
            gradient="from-purple-500/10 to-transparent"
          />
          <FeatureCard 
            icon={<Globe className="w-6 h-6 text-green-500" />}
            title={t('cross_platform_title')}
            description={t('cross_platform_desc')}
            gradient="from-green-500/10 to-transparent"
          />
          <FeatureCard 
            icon={<ShieldCheck className="w-6 h-6 text-indigo-500" />}
            title={t('always_free_title')}
            description={t('always_free_desc')}
            gradient="from-indigo-500/10 to-transparent"
          />
          <FeatureCard 
            icon={<MousePointer2 className="w-6 h-6 text-pink-500" />}
            title={t('daily_gaming_title')}
            description={t('daily_gaming_desc')}
            gradient="from-pink-500/10 to-transparent"
          />
        </div>

        <div className="pt-8 border-t border-border/50">
          <p className="text-xs text-muted-foreground italic mb-6">
            {t('quick_start_picks')}
          </p>

          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4">{t('about_title')}</h2>
          <div className="text-muted-foreground text-sm leading-relaxed">
            <p dangerouslySetInnerHTML={{ __html: t.raw('about_desc') as string }} />
            <div
              className="[&_strong]:text-foreground"
              dangerouslySetInnerHTML={{
                __html: t.raw('about_top_10_games_html') as string,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ title, description, icon, gradient }: { title: string; description: string; icon: React.ReactNode; gradient: string }) {
  return (
    <div className={cn(
      "relative group bg-background/50 backdrop-blur-sm rounded-xl p-6 border border-border/50",
      "hover:border-primary/50 hover:shadow-[0_0_20px_rgba(124,58,237,0.15)] transition-all duration-300",
      "overflow-hidden"
    )}>
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity", gradient)}></div>
      <div className="relative z-10">
        <div className="mb-4 bg-muted/50 w-12 h-12 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <h3 className="font-bold text-foreground mb-2 text-lg">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed italic">{description}</p>
      </div>
    </div>
  );
}

function CategoryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="px-1.5 py-0.5 rounded-md bg-muted text-primary hover:text-primary/80 hover:bg-primary/10 transition-colors font-medium" href={href}>
      {children}
    </Link>
  );
}
