'use client';

import type { ComponentType } from 'react';
import {
  Car,
  ChevronRight,
  Compass,
  Crosshair,
  Diamond,
  DoorOpen,
  Flame,
  Gamepad2,
  Ghost,
  HelpCircle,
  Home,
  Joystick,
  MousePointer,
  Music,
  Puzzle,
  Rocket,
  Skull,
  Sparkles,
  Target,
  Trophy,
  Users,
  Volleyball,
  Zap,
  Bike,
  CircleDot,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';
import { usePathname } from 'next/navigation';

const iconMap: Record<string, ComponentType<{ className?: string }>> = {
  Home,
  Sparkles,
  Flame,
  Users,
  Zap,
  Puzzle,
  Car,
  Trophy,
  Target,
  MousePointer,
  Music,
  Gamepad2,
  Skull,
  Compass,
  Volleyball,
  Bike,
  Diamond,
  Joystick,
  Crosshair,
  Ghost,
  DoorOpen,
  CircleDot,
  HelpCircle,
  Rocket,
};

type NavLink = { key: string; href: string; icon: string };

function isLocaleHome(pathname: string) {
  const p = pathname.replace(/\/$/, '') || '/';
  return p === '/' || p === '/en' || p === '/zh';
}

function topLinkActive(item: NavLink, pathname: string): boolean {
  if (item.key === 'home') {
    return isLocaleHome(pathname) && !pathname.includes('/category/');
  }
  if (item.key === 'new') {
    return pathname.includes('/category/news');
  }
  if (item.key === 'popular') {
    return pathname.includes('/category/popular');
  }
  return false;
}

function categoryLinkActive(item: NavLink, pathname: string): boolean {
  const slug = item.key;
  return pathname.includes(`/category/${slug}`);
}

export function GamiaryNavigation({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
} = {}) {
  const t = useTranslations('pages.navigation');
  const pathname = usePathname();

  const topLinks = (t.raw('top') as NavLink[]) || [];
  const categoryLinks = (t.raw('categories') as NavLink[]) || [];
  const mutedSlugs = new Set(
    (t.raw('muted_slugs') as string[] | undefined) || []
  );
  const categoryNames =
    (t.raw('category_names') as Record<string, string>) || {};
  const upgrade = t.raw('upgrade') as
    | { label: string; href: string; icon?: string }
    | undefined;

  const topLabel = (key: string) =>
    ({
      home: t('top_home'),
      new: t('top_new'),
      popular: t('top_popular'),
    })[key] ?? key;

  const UpgradeIcon =
    (upgrade?.icon && iconMap[upgrade.icon]) || Rocket;

  return (
    <aside
      className={cn(
        'flex h-full w-[220px] flex-col border-r border-white/10',
        'bg-[#0a0e1a] text-zinc-100 dark:bg-[#070a12]',
        className
      )}
      aria-label="Game navigation"
    >
      <nav className="flex flex-1 flex-col overflow-y-auto px-2 py-4">
        <ul className="space-y-0.5">
          {topLinks.map((item) => {
            const Icon = iconMap[item.icon] || HelpCircle;
            const label = topLabel(item.key);
            const active = topLinkActive(item, pathname);
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    'flex items-center gap-3 rounded-r-md py-2.5 pl-3 pr-2 text-sm font-medium transition-colors',
                    'border-l-4',
                    active
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-transparent text-zinc-100 hover:bg-white/5'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      active ? 'text-primary' : 'text-violet-300/90'
                    )}
                  />
                  <span className="truncate">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div
          className="mx-2 my-4 h-px shrink-0 bg-zinc-600/60"
          role="separator"
        />

        <ul className="space-y-0.5">
          {categoryLinks.map((item) => {
            const Icon = iconMap[item.icon] || HelpCircle;
            const name = categoryNames[item.key] || item.key;
            const isActive = categoryLinkActive(item, pathname);
            const muted = mutedSlugs.has(item.key);

            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    'flex items-center gap-3 rounded-r-md py-2.5 pl-3 pr-2 text-sm font-medium transition-colors',
                    'border-l-4',
                    isActive
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-transparent text-zinc-100 hover:bg-white/5',
                    muted && 'opacity-40 text-zinc-400'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-primary' : 'text-violet-300/90'
                    )}
                  />
                  <span className="truncate">{name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {upgrade?.href && upgrade.label && (
        <div className="shrink-0 border-t border-white/10 p-3">
          <Link
            href={upgrade.href}
            onClick={onNavigate}
            className={cn(
              'flex w-full items-center gap-2 rounded-xl border border-zinc-400/60 bg-zinc-200 px-3 py-2.5',
              'text-sm font-medium text-zinc-900 shadow-sm transition-colors',
              'hover:bg-zinc-100'
            )}
          >
            <UpgradeIcon className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate text-left">{upgrade.label}</span>
            <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />
          </Link>
        </div>
      )}
    </aside>
  );
}
