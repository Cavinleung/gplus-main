import { ReactNode, Suspense } from 'react';

import { getThemeBlock } from '@/core/theme';
import {
  Footer as FooterType,
  Header as HeaderType,
} from '@/shared/types/blocks/landing';

export default async function LandingLayout({
  children,
  header,
  footer,
}: {
  children: ReactNode;
  header: HeaderType;
  footer: FooterType;
}) {
  const Header = await getThemeBlock('gamiary-header');
  const Navigation = await getThemeBlock('gamiary-navigation');
  const Footer = await getThemeBlock('gamiary-footer');

  return (
    <div className="min-h-screen bg-background">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[220px]">
        <Suspense
          fallback={
            <div
              className="h-full w-full border-r border-white/10 bg-[#0a0e1a] dark:bg-[#070a12]"
              aria-hidden
            />
          }
        >
          <Navigation />
        </Suspense>
      </div>

      <div className="flex min-h-screen flex-col lg:pl-[220px]">
        <Header />
        <main className="min-h-screen bg-gradient-to-b from-background to-muted px-3 py-6 md:px-4 md:py-8">
          <div className="mx-auto w-full max-w-[96vw] 2xl:max-w-[80vw]">
            {children}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}



