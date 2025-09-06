'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { seedDatabase } from '@/lib/seed-actions';
import { useState, useTransition } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function SeedDbPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSeed = () => {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await seedDatabase();
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(result.message || 'Database seeded successfully!');
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Seed Firestore Database</CardTitle>
          <CardDescription>
            Use this page to populate your Firestore database with initial
            seed data for users and experiences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Warning</AlertTitle>
            <AlertDescription>
              This action will DELETE ALL existing users and experiences from the
              database before inserting the new data. This cannot be undone.
              Use with caution.
            </AlertDescription>
          </Alert>

           {success && (
            <Alert variant="default" className="mt-4">
              <AlertTitle>Success!</AlertTitle>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Seeding Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

        </CardContent>
        <CardFooter>
          <Button
            onClick={handleSeed}
            disabled={isPending}
            className="w-full"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Seeding database...
              </>
            ) : (
              'Populate Database'
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
