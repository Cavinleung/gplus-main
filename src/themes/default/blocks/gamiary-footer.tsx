'use client';

import { useTranslations } from 'next-intl';

import { Link } from '@/core/i18n/navigation';

export function GamiaryFooter() {
  const t = useTranslations('gamiary');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/40 py-8">
      <div className="mx-auto w-full max-w-[96vw] px-4 md:px-0 2xl:max-w-[80vw]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="text-sm font-medium text-muted-foreground">
            {t('footer.copyright', { year })}
          </p>
          <nav
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground md:justify-end"
            aria-label="Legal"
          >
            <Link
              href="/contact"
              className="text-sm underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {t('footer.contact_us')}
            </Link>
            <Link
              href="/privacy-policy"
              className="text-sm underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {t('footer.privacy_policy')}
            </Link>
            <Link
              href="/terms-of-service"
              className="text-sm underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {t('footer.terms_of_service')}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
