
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';
import { useAuth } from '@/hooks/use-auth';
import { UserNav } from '@/components/auth/user-nav';
import { Skeleton } from '../ui/skeleton';
import { useI18n } from '@/hooks/use-i18n';
import { useTheme } from 'next-themes';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Header() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const { t, setLanguage, language } = useI18n();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);


  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-md">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Logo className="h-6 w-6 text-primary" />
          <span className="font-bold inline-block font-headline">
            {t('header.title')}
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          {isAuthenticated && (
            <Link
              href="/#activities"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              {t('header.activities')}
            </Link>
          )}
          {isAuthenticated && user?.type === 'provider' && (
             <Link
             href="/provider"
             className="transition-colors hover:text-foreground/80 text-foreground/60"
           >
             {t('header.providerDashboard')}
           </Link>
          )}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
           {mounted && (
            <>
              <div className="flex items-center space-x-2">
                <Label htmlFor="language-switch" className="text-xs">EN</Label>
                <Switch
                  id="language-switch"
                  checked={language === 'es'}
                  onCheckedChange={(checked) => setLanguage(checked ? 'es' : 'en')}
                  aria-label={`Switch to ${language === 'es' ? 'English' : 'Spanish'}`}
                />
                <Label htmlFor="language-switch" className="text-xs">ES</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Sun className="h-4 w-4" />
                <Switch
                  id="theme-switch"
                  checked={theme === 'dark'}
                  onCheckedChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                />
                <Moon className="h-4 w-4" />
              </div>
            </>
           )}


          {!mounted || isLoading ? (
            <Skeleton className="h-8 w-20" />
          ) : isAuthenticated ? (
            <UserNav />
          ) : (
            <div className="space-x-2">
              <Button variant="ghost" asChild>
                <Link href="/login">{t('header.login')}</Link>
              </Button>
              <Button asChild className="bg-accent hover:bg-accent/90">
                <Link href="/signup">{t('header.signup')}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
