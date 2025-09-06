
'use client';

import { seedDatabase } from '@/lib/seed-actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useState, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SeedDbPage() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const { toast } = useToast();

  const handleSeed = () => {
    // This check is a safeguard. The actual credentials are used on the server-side action.
    if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
      toast({
        variant: 'destructive',
        title: 'Missing Project ID',
        description: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID environment variable is not set.',
      });
      return;
    }
    
    startTransition(async () => {
      setResult(null);
      const res = await seedDatabase();
      setResult(res);
      toast({
        title: res.success ? 'Success!' : 'Error',
        description: res.message,
        variant: res.success ? 'default' : 'destructive',
        duration: res.success ? 5000 : 10000,
      });
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Seed Firestore Database</CardTitle>
          <CardDescription>
            Populate Firestore with initial users (tourists & providers) and experiences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
             <Alert variant="destructive">
              <AlertTitle>Warning!</AlertTitle>
              <AlertDescription>
                This action is for development purposes only. It requires admin credentials to be set as server-side environment variables and will create/update multiple documents in your Firestore and users in Firebase Auth. This page should be removed after use.
              </AlertDescription>
            </Alert>
            
            <Button onClick={handleSeed} disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? 'Seeding in progress... This may take a moment.' : 'Populate Database'}
            </Button>
            
            {result && (
              <Alert variant={result.success ? 'default' : 'destructive'}>
                <AlertTitle>{result.success ? 'Complete' : 'Failed'}</AlertTitle>
                <AlertDescription className="whitespace-pre-wrap">{result.message}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
