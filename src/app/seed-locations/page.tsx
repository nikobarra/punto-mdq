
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
import { seedLocations } from '@/lib/location-seed-actions';
import { useState, useTransition } from 'react';
import { Loader2, AlertTriangle, ListPlus } from 'lucide-react';

export default function SeedLocationsPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSeed = () => {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await seedLocations();
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(result.message || 'Location data seeded successfully!');
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Seed Location Data</CardTitle>
          <CardDescription>
            Use this page to populate your Firestore database with countries, states, and cities from the external API.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Warning</AlertTitle>
            <AlertDescription>
              This action will fetch a large amount of data and perform many writes to your database. It may take a few minutes and will incur Firestore costs. Run this only once. It will delete any pre-existing location data.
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
                Seeding Locations...
              </>
            ) : (
              <>
               <ListPlus className="mr-2 h-4 w-4" />
               Populate Location Collections
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
