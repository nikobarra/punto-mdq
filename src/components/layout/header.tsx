'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';
import { useAuth } from '@/hooks/use-auth';
import { UserNav } from '@/components/auth/user-nav';
import { Skeleton } from '../ui/skeleton';

export function Header() {
  const { isAuthenticated, user, isLoading } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-md">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Logo className="h-6 w-6 text-primary" />
          <span className="font-bold inline-block font-headline">
            Mar del Plata Explorer
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link
            href="/#activities"
            className="transition-colors hover:text-foreground/80 text-foreground/60"
          >
            Activities
          </Link>
          {isAuthenticated && user?.type === 'provider' && (
             <Link
             href="/provider"
             className="transition-colors hover:text-foreground/80 text-foreground/60"
           >
             Provider Dashboard
           </Link>
          )}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
          {isLoading ? (
            <Skeleton className="h-8 w-20" />
          ) : isAuthenticated ? (
            <UserNav />
          ) : (
            <div className="space-x-2">
              <Button variant="ghost" asChild>
                <Link href="/login">Log In</Link>
              </Button>
              <Button asChild className="bg-accent hover:bg-accent/90">
                <Link href="/signup">Sign Up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
