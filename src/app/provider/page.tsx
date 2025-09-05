'use client';
import { useAuth } from '@/hooks/use-auth';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AddExperienceForm from '@/components/provider/add-experience-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProviderPage() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();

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
        Provider Dashboard
      </h1>
      <p className="text-muted-foreground mb-8">
        Welcome, {user.name}. Manage your experiences here.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Add a New Experience</CardTitle>
          <CardDescription>Fill out the form below to list a new activity on the marketplace.</CardDescription>
        </CardHeader>
        <CardContent>
          <AddExperienceForm />
        </CardContent>
      </Card>
    </div>
  );
}
