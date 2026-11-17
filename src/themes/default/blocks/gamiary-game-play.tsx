'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  RotateCcw, 
  Smartphone, 
  Share2, 
  Fullscreen as FullscreenIcon, 
  QrCode,
  Facebook,
  Twitter,
  Heart,
  X,
  Copy,
  Loader2
} from 'lucide-react';
import { Link } from '@/core/i18n/navigation';
import { cn } from '@/shared/lib/utils';
import { Ad } from './ad';
import { GamiaryGameCard } from './gamiary-game-card';
import { MarkdownContent } from '@/shared/blocks/common/markdown-content';
import '@/shared/blocks/common/markdown.css';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/shared/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Button } from '@/shared/components/ui/button';
import { toast } from 'sonner';
import { incrementGamePlays, incrementGameLikes, decrementGameLikes } from '@/app/[locale]/(landing)/actions';

interface GameDetail {
  id: string;
  title: string;
  plays: number | string;
  likes?: number;
  category?: string;
  categoryId?: string;
  categoryName?: string;
  categorySlug?: string;
  iframeUrl: string;
  description: string;
  content?: string;
  gameplay?: string;
  features?: string[];
  image?: string;
}

import { useAppContext } from '@/shared/contexts/app';

interface GamiaryGamePlayProps {
  game: GameDetail;
  recommendedGames?: any[];
}

import { useTranslations } from 'next-intl';

export function GamiaryGamePlay({ game, recommendedGames = [] }: GamiaryGamePlayProps) {
  const t = useTranslations('gamiary');
  const { setActiveCategory } = useAppContext();
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(game.likes || 0);
  const [likePending, setLikePending] = useState(false);
  const [showMobileDialog, setShowMobileDialog] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const gameUrl = typeof window !== 'undefined' ? window.location.href : '';
  const coverImage = game.image || '';

  useEffect(() => {
    if (game?.categorySlug) {
      setActiveCategory(game.categorySlug);
    }
    return () => setActiveCategory(null);
  }, [game?.categorySlug, setActiveCategory]);

  const handlePlayNow = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    setIframeLoading(true);
    if (game?.id) {
      incrementGamePlays(game.id);
    }
  };

  useEffect(() => {
    const liked = localStorage.getItem(`liked_${game.id}`);
    if (liked) {
      setIsLiked(true);
    }
  }, [game.id]);

  const handleLike = async () => {
    if (likePending) return;

    const wasLiked = isLiked;
    const prevLikeCount = likeCount;
    const nextLiked = !wasLiked;

    // Optimistic UI update
    setLikePending(true);
    setIsLiked(nextLiked);
    setLikeCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));
    if (nextLiked) {
      localStorage.setItem(`liked_${game.id}`, 'true');
    } else {
      localStorage.removeItem(`liked_${game.id}`);
    }

    try {
      const result = nextLiked
        ? await incrementGameLikes(game.id)
        : await decrementGameLikes(game.id);

      if (!result?.success) {
        throw new Error('Failed to sync like state');
      }

      toast.success(
        nextLiked
          ? t('added_to_favorites')
          : t('removed_from_favorites')
      );
    } catch (error) {
      // Rollback optimistic update when request fails.
      setIsLiked(wasLiked);
      setLikeCount(prevLikeCount);
      if (wasLiked) {
        localStorage.setItem(`liked_${game.id}`, 'true');
      } else {
        localStorage.removeItem(`liked_${game.id}`);
      }
      toast.error(t('failed_update_favorites'));
    } finally {
      setLikePending(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        const orientation = (screen as any).orientation;
        if (orientation && orientation.unlock) {
          orientation.unlock();
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleFullscreen = async () => {
    if (playerContainerRef.current) {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        try {
          await playerContainerRef.current.requestFullscreen();
          // Try to lock orientation to landscape on mobile
          const orientation = (screen as any).orientation;
          if (window.innerWidth < 768 && orientation && orientation.lock) {
            await orientation.lock('landscape');
          }
        } catch (err: any) {
          // Don't show error if orientation lock fails as it's often not supported
          if (!err.message?.includes('orientation')) {
            toast.error(t('fullscreen_error', { message: err.message }));
          }
        }
      }
    }
  };

  const handleRestart = () => {
    if (!isPlaying) {
      handlePlayNow();
      return;
    }
    if (iframeRef.current) {
      setIframeLoading(true);
      const currentSrc = iframeRef.current.src;
      iframeRef.current.src = '';
      setTimeout(() => {
        iframeRef.current!.src = currentSrc;
      }, 50);
      toast.info(t('restarting'));
    }
  };

  const copyToClipboard = (text: string, message: string = t('copy_to_clipboard')) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(message);
    });
  };

  return (
    <div className="pt-2 sm:pt-4 pb-6">
      {/* Breadcrumbs */}
      <nav className="mb-6">
        <ol className="flex items-center space-x-2 text-sm text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-primary hover:underline decoration-primary decoration-2 underline-offset-4 transition-all">{t('home')}</Link>
          </li>
          <li>/</li>
          {game.categorySlug && (
            <>
              <li>
                <Link href={`/category/${game.categorySlug}`} className="hover:text-primary hover:underline decoration-primary decoration-2 underline-offset-4 transition-all">
                  {game.categoryName || game.categorySlug}
                </Link>
              </li>
              <li>/</li>
            </>
          )}
          <li className="text-foreground font-medium truncate max-w-[150px] sm:max-w-none">{game.title}</li>
        </ol>
      </nav>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-4/5">
          {/* Game Player Corner */}
          <div ref={playerContainerRef} className="bg-muted dark:bg-[#15152F] rounded-xl overflow-hidden shadow-xl dark:shadow-[0_0_20px_rgba(124,58,237,0.15)] border border-transparent dark:border-[#4C1D95]/50">
            <div className="relative bg-muted/30 dark:bg-[#0F0F23] rounded-b-lg overflow-hidden flex justify-center items-center aspect-video sm:aspect-[16/9]">
              {!isPlaying ? (
                <div className="absolute inset-0 z-20 overflow-hidden">
                  {coverImage ? (
                    <div
                      aria-hidden
                      className="absolute inset-0 scale-110 bg-cover bg-center blur-2xl"
                      style={{ backgroundImage: `url(${coverImage})` }}
                    />
                  ) : (
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-br from-cyan-700 via-slate-800 to-violet-900"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/35" />
                  <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-4 px-4 sm:gap-5">
                    {coverImage ? (
                      <img
                        src={coverImage}
                        alt={game.title}
                        className="h-24 w-24 rounded-2xl object-cover shadow-[0_12px_40px_rgba(0,0,0,0.45)] sm:h-28 sm:w-28 md:h-32 md:w-32"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.45)] sm:h-28 sm:w-28 md:h-32 md:w-32">
                        <Play className="h-10 w-10 text-white" />
                      </div>
                    )}
                    <h2 className="max-w-[90%] text-center font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-white drop-shadow-md sm:text-3xl md:text-4xl">
                      {game.title}
                    </h2>
                    <button
                      type="button"
                      onClick={handlePlayNow}
                      className="mt-1 cursor-pointer rounded-full bg-gradient-to-b from-[#FFE566] to-[#F5B800] px-10 py-3 font-[family-name:var(--font-heading)] text-sm font-extrabold uppercase tracking-wide text-black shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition hover:brightness-105 active:scale-[0.98] sm:px-12 sm:py-3.5 sm:text-base"
                    >
                      {t('play_now')}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {iframeLoading && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 dark:bg-[#0B0F19]/80 backdrop-blur-sm transition-opacity duration-300">
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                        <Loader2 className="w-8 h-8 text-primary animate-pulse absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                      </div>
                      <p className="mt-4 text-sm font-medium text-foreground/60 animate-pulse tracking-widest uppercase">
                        {t('loading')}...
                      </p>
                    </div>
                  )}
                  <iframe
                    ref={iframeRef}
                    src={game.iframeUrl}
                    title={game.title}
                    className={cn(
                      'absolute inset-0 h-full w-full border-0 transition-opacity duration-500',
                      iframeLoading ? 'opacity-0' : 'opacity-100'
                    )}
                    onLoad={() => setIframeLoading(false)}
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  />
                </>
              )}
            </div>
            
            {/* Player Controls */}
            <div className="px-4 py-3 border-t border-border dark:border-[#4C1D95] flex items-center justify-between bg-background dark:bg-[#0F0F23]">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleLike}
                  disabled={likePending}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full transition-all disabled:cursor-not-allowed disabled:opacity-70",
                    isLiked ? "bg-[#F43F5E]/20 text-[#F43F5E]" : "bg-muted dark:bg-[#1E1E3F] hover:bg-muted/80 dark:hover:bg-[#4C1D95] text-muted-foreground dark:text-[#828DA0]"
                  )}
                >
                  <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
                  <span className="text-sm font-medium">{likeCount}</span>
                </button>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Play className="w-4 h-4" />
                  <span className="text-sm font-medium">{t('plays_count', { count: game.plays })}</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button 
                  onClick={handleFullscreen}
                  className="p-2 text-muted-foreground hover:text-primary dark:hover:text-[#A78BFA] transition-colors" 
                  aria-label={t('fullscreen')}
                >
                  <FullscreenIcon className="w-5 h-5" />
                </button>
                
                <button 
                  onClick={handleRestart}
                  className="p-2 text-muted-foreground hover:text-primary dark:hover:text-[#A78BFA] transition-colors" 
                  aria-label={t('restart_game')}
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                <button 
                  onClick={() => setShowMobileDialog(true)}
                  className="hidden sm:inline-flex p-2 text-muted-foreground hover:text-primary dark:hover:text-[#A78BFA] transition-colors" 
                  aria-label={t('play_on_mobile')}
                >
                  <div className="relative">
                    <Smartphone className="w-5 h-5" />
                    <QrCode className="w-2.5 h-2.5 absolute -top-1 -right-1 bg-background dark:bg-[#15152F] border border-border dark:border-[#4C1D95] rounded-sm" />
                  </div>
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button 
                      className="p-2 text-muted-foreground hover:text-primary dark:hover:text-[#A78BFA] transition-colors" 
                      aria-label={t('share_game')}
                    >
                      <Share2 className="w-5 h-5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[calc(100vw-2rem)] sm:w-80 max-w-sm p-3 border border-border dark:border-[#4C1D95] bg-background dark:bg-[#15152F] shadow-lg dark:shadow-[0_0_15px_rgba(124,58,237,0.2)]">
                    <div className="flex flex-col gap-2">
                      <textarea 
                        readOnly 
                        className="w-full h-28 rounded-md border border-border dark:border-[#4C1D95] bg-muted/30 dark:bg-[#0F0F23] p-2 text-xs text-foreground dark:text-[#E2E8F0] resize-none focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-[#7C3AED] font-mono leading-relaxed"
                        value={[
                          t('share_text', { title: game.title }),
                          game.description ? game.description.slice(0, 150) + (game.description.length > 150 ? '...' : '') : null,
                          gameUrl
                        ].filter(Boolean).join('\n\n')}
                      />
                      <button 
                        onClick={() => copyToClipboard([
                          t('share_text', { title: game.title }),
                          game.description ? game.description.slice(0, 150) + (game.description.length > 150 ? '...' : '') : null,
                          gameUrl
                        ].filter(Boolean).join('\n\n'), t('copy_to_clipboard'))}
                        className="w-full px-4 py-2 font-[family-name:var(--font-heading)] rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-sm transition-colors cursor-pointer"
                      >
                        {t('copy_to_clipboard')}
                      </button>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          {/* Game Description Section */}
          <div className="mt-8 bg-background dark:bg-[#15152F] rounded-xl p-6 border border-border dark:border-[#4C1D95]/30 shadow-sm dark:shadow-none">

            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8">
              <div className="text-left flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-[family-name:var(--font-heading)] font-bold text-foreground mb-2 leading-tight drop-shadow-[0_0_10px_rgba(124,58,237,0.3)]">
                  {game.title}
                </h1>
                <p className="text-lg text-muted-foreground mb-3">{t('play_free_online', { title: game.title })}</p>
                <div className="flex items-center text-left gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Play className="w-4 h-4" /> {t('play_no_download')}</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full" /> {t('instant_play')}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-left sm:text-right items-start sm:items-end w-full sm:w-auto">
                <div className="text-sm text-muted-foreground">
                  <div className="font-medium text-foreground">{t('game_id')}: {game.title.replace(/\s+/g, '_')}</div>
                  <div>{t('category')}: <span className="capitalize">{game.categoryName || t('default_category_name')}</span></div>
                  <div>{t('platform')}: {t('web_browser')}</div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <button 
                    onClick={() => copyToClipboard(gameUrl, t('link_copied'))}
                    className="p-2 bg-muted/50 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => copyToClipboard(gameUrl, t('link_copied'))}
                    className="p-2 bg-muted/50 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Twitter className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="prose prose-invert max-w-none">
              <div className="text-muted-foreground space-y-6">
                <MarkdownContent content={game.content || game.description} />
              </div>
            </div>
            
            <div className="mt-8">
              <section className="bg-muted/30 rounded-lg">
                <h2 className="text-xl font-bold text-foreground mb-3">{t('legal_copyright')}</h2>
                <div className="text-sm text-muted-foreground space-y-3">
                  <p>{t('legal_text_1')}</p>
                  <p>{t('legal_text_2')}</p>
                </div>
              </section>
            </div>
          </div>

          {/* Recommended Games under content */}
          {recommendedGames.length > 0 && (
            <div className="mt-8 bg-background dark:bg-[#15152F] rounded-xl p-4 md:p-6 border border-border dark:border-[#4C1D95]/30 shadow-sm dark:shadow-none">
              <h3 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-bold text-foreground md:text-xl">
                {t('recommended_games')}
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4 md:gap-3 lg:grid-cols-5">
                {recommendedGames.map((g, idx) => (
                  <GamiaryGameCard
                    key={g.id || idx}
                    title={g.title}
                    plays={g.plays}
                    image={g.image}
                    href={`/game/${g.slug}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Ad slot (hidden for Monthly / Yearly subscribers) */}
        <Ad className="rounded-xl border border-border bg-background p-4 shadow-sm dark:border-[#4C1D95]/30 dark:bg-[#15152F] dark:shadow-none lg:sticky lg:top-24 lg:w-1/5" />
      </div>

      {/* Mobile Play Dialog */}
      <Dialog open={showMobileDialog} onOpenChange={setShowMobileDialog}>
        <DialogContent className="sm:max-w-[400px] p-0 bg-background dark:bg-[#15152F] border-border dark:border-[#4C1D95] shadow-xl dark:shadow-[0_0_30px_rgba(124,58,237,0.3)] overflow-hidden">
          <div className="p-6 pb-0">
            <DialogHeader className="pt-0">
              <DialogTitle className="text-lg font-[family-name:var(--font-heading)] font-bold text-foreground dark:text-[#E2E8F0] drop-shadow-sm dark:drop-shadow-[0_0_5px_rgba(124,58,237,0.5)]">{t('play_on_mobile')}</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center py-4 gap-4">
              <div className="bg-white p-3 rounded-xl shadow-inner border border-gray-100 dark:border-white/10">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(gameUrl)}`} 
                  alt={t('qr_code_alt')} 
                  className="w-40 h-40"
                />
              </div>
              <p className="text-center text-xs text-muted-foreground dark:text-[#828DA0] max-w-[260px] leading-relaxed">
                {t('scan_qr', { title: game.title })}
              </p>
            </div>
          </div>
          <DialogFooter className="flex flex-col gap-2 p-6 pt-2 sm:flex-col">
            <Button 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 text-sm font-[family-name:var(--font-heading)] font-semibold rounded-md transition-colors min-h-[44px]"
              onClick={() => copyToClipboard(gameUrl, t('copy_link'))}
            >
              {t('copy_link')}
            </Button>
            <Button 
              variant="outline" 
              className="w-full h-11 bg-muted hover:bg-muted/80 text-foreground dark:bg-[#1E1E3F] dark:hover:bg-[#4C1D95] dark:text-[#E2E8F0] text-sm font-[family-name:var(--font-heading)] font-medium rounded-md border-border dark:border-[#4C1D95] transition-colors min-h-[44px]"
              onClick={() => setShowMobileDialog(false)}
            >
              {t('close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
