'use client';

import { useEffect, useRef, useState } from 'react';
import { searchGamesAction } from '@/app/[locale]/(landing)/actions';
import { PanelLeft, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link } from '@/core/i18n/navigation';
import { GamiaryNavigation } from '@/themes/default/blocks/gamiary-navigation';
import { LocaleSelector, SignUser } from '@/shared/blocks/common';
import { Sheet, SheetContent, SheetTrigger } from '@/shared/components/ui/sheet';
import { useAppContext } from '@/shared/contexts/app';
import { getAppBranding } from '@/shared/lib/branding';
import { cn } from '@/shared/lib/utils';
import type { Header as HeaderType } from '@/shared/types/blocks/landing';

export function GamiaryHeader() {
  const t = useTranslations('gamiary');
  const tLanding = useTranslations('landing');
  const header = tLanding.raw('header') as HeaderType;
  const { configs } = useAppContext();
  const branding = getAppBranding(configs);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout>(null);
  const searchRequestIdRef = useRef(0);

  useEffect(() => {
    // Handle clicking outside to close
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSearchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery.length > 0) {
      setIsSearching(true);
      const currentRequestId = ++searchRequestIdRef.current;

      searchTimeoutRef.current = setTimeout(async () => {
        try {
          const results = await searchGamesAction(trimmedQuery);
          if (currentRequestId !== searchRequestIdRef.current) {
            return;
          }
          setSearchResults(results);
          setShowSearchDropdown(true);
        } catch (error) {
          if (currentRequestId !== searchRequestIdRef.current) {
            return;
          }
          console.error('Search failed:', error);
        } finally {
          if (currentRequestId === searchRequestIdRef.current) {
            setIsSearching(false);
          }
        }
      }, 300);
    } else {
      searchRequestIdRef.current += 1;
      setSearchResults([]);
      setShowSearchDropdown(false);
      setIsSearching(false);
    }

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  return (
    <header className="bg-background border-border sticky top-0 z-50 border-b">
      <div className="mx-auto w-full max-w-[96vw] px-2 py-2 md:px-0 md:py-4 2xl:max-w-[80vw]">
        <div className="flex w-full items-center gap-2 md:gap-4">
          <Sheet open={showMobileNav} onOpenChange={setShowMobileNav}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground rounded-lg p-2 transition-colors duration-200 lg:hidden"
              >
                <PanelLeft className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[240px] p-0 sm:max-w-[240px]">
              <GamiaryNavigation
                className="w-full border-r-0"
                onNavigate={() => setShowMobileNav(false)}
              />
            </SheetContent>
          </Sheet>

          <Link
            className="flex min-w-0 shrink-0 items-center gap-2 md:gap-3"
            href="/"
          >
            <img
              src={branding.logo}
              alt={branding.name}
              width={48}
              height={48}
              className="h-10 w-10 shrink-0 object-cover md:h-12 md:w-12"
            />
            <span className="text-foreground font-[family-name:var(--font-heading)] text-base font-bold tracking-tight md:text-xl">
              {t('header_brand_name')}
            </span>
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2 md:gap-3">
            {/* Desktop Search — fixed width, right-aligned with controls */}
            <div
              className="relative hidden shrink-0 md:block md:w-72 lg:w-96"
              ref={searchRef}
            >
              <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
                <input
                  type="text"
                  placeholder={t('search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() =>
                    searchQuery.trim().length > 0 && setShowSearchDropdown(true)
                  }
                  className="bg-muted border-border text-foreground placeholder-muted-foreground focus:ring-primary w-full rounded-lg border py-2 pr-4 pl-10 text-sm transition-all duration-200 focus:ring-2 focus:outline-none"
                />

                {showSearchDropdown && (
                  <div className="bg-background border-border animate-in fade-in slide-in-from-top-2 absolute top-full right-0 left-0 z-[100] mt-2 overflow-hidden rounded-xl border shadow-2xl duration-200">
                    {searchResults.length > 0 ? (
                      <>
                        <div className="border-border bg-muted/30 border-b p-3">
                          <span className="text-muted-foreground text-xs font-medium">
                            {t('found_games', { count: searchResults.length })}
                          </span>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto py-2">
                          {searchResults.map((game) => (
                            <Link
                              key={game.id}
                              href={`/game/${game.slug}`}
                              onClick={() => setShowSearchDropdown(false)}
                              className="hover:bg-muted group flex items-center gap-3 px-4 py-2 transition-colors"
                            >
                              <img
                                src={game.image}
                                alt={game.title}
                                className="h-8 w-12 rounded object-cover shadow-sm transition-transform group-hover:scale-105"
                              />
                              <div className="flex min-w-0 flex-col">
                                <span className="text-foreground truncate text-sm font-bold">
                                  {game.title}
                                </span>
                                <span className="text-muted-foreground truncate text-xs">
                                  {game.categoryName}
                                </span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : !isSearching && searchQuery.trim().length > 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground text-sm">
                          {t('no_matches', { query: searchQuery })}
                        </p>
                      </div>
                    ) : isSearching ? (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground text-sm">
                          {t('searching')}
                        </p>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
            <div className="search-container md:hidden">
              <button
                onClick={() => {
                  setShowMobileSearch(!showMobileSearch);
                }}
                className={cn(
                  'rounded-lg p-2 transition-colors duration-200',
                  showMobileSearch
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground'
                )}
              >
                <Search className="h-5 w-5" />
              </button>
            </div>

            {header.show_locale !== false && (
              <LocaleSelector className="bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground h-auto w-auto shrink-0 rounded-lg p-2 transition-colors duration-200 [&>svg]:h-5 [&>svg]:w-5" />
            )}
            {header.show_sign && (
              <SignUser userNav={header.user_nav} signButtonSize="sm" />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Overlay */}
      {showMobileSearch && (
        <div className="bg-background border-border absolute top-full right-0 left-0 z-50 max-h-80 overflow-y-auto rounded-lg border shadow-xl md:hidden">
          <div className="p-2">
            <div className="mb-3">
              <input
                autoFocus
                type="text"
                placeholder={t('search_placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-muted border-border text-foreground placeholder-muted-foreground focus:ring-primary w-full rounded-lg border px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:outline-none"
              />
            </div>

            {searchQuery.trim().length === 0 ? (
              <div className="text-muted-foreground py-4 text-center text-sm">
                {t('start_typing')}
              </div>
            ) : isSearching ? (
              <div className="text-muted-foreground py-4 text-center text-sm">
                {t('searching')}
              </div>
            ) : searchResults.length > 0 ? (
              <>
                <div className="text-muted-foreground mb-2 px-2 text-xs">
                  {t('found_games', { count: searchResults.length })}
                </div>
                {searchResults.map((game) => (
                  <Link
                    key={game.id}
                    href={`/game/${game.slug}`}
                    onClick={() => {
                      setShowMobileSearch(false);
                      setSearchQuery('');
                    }}
                    className="hover:bg-muted group flex items-center gap-3 rounded-lg p-2 transition-colors duration-200"
                  >
                    <img
                      src={game.image}
                      alt={game.title}
                      width="96"
                      height="64"
                      loading="lazy"
                      decoding="async"
                      className="h-8 w-12 rounded object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-foreground group-hover:text-primary text-sm font-medium transition-colors">
                        {game.title}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {game.categoryName}
                      </div>
                    </div>
                  </Link>
                ))}
              </>
            ) : (
              <div className="text-muted-foreground py-4 text-center text-sm">
                {t('no_matches', { query: searchQuery })}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
