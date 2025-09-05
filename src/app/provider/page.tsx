'use client';
import { useAuth } from '@/hooks/use-auth';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AddExperienceForm from '@/components/provider/add-experience-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/hooks/use-i18n';

export default function ProviderPage() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();
  const { t } = useI18n();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.type !== 'provider')) {
      router.push('/login');
    }
  }, [isAuthenticated, user, isLoading, router]);

  if (isLoading || !isAuthenticated || user?.type !== 'provider') {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <p>Loading and verifying access...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-headline text-3xl md:text-4xl font-bold mb-2">
        {t('providerPage.title')}
      </h1>
      <p className="text-muted-foreground mb-8">
        {t('providerPage.welcome')}, {user.name}. {t('providerPage.managePrompt')}
      </p>

      <Card>
        <CardHeader>
          <CardTitle>{t('providerPage.addExperienceTitle')}</CardTitle>
          <CardDescription>{t('providerPage.addExperienceDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <AddExperienceForm />
        </CardContent>
      </Card>
    </div>
  );
}
