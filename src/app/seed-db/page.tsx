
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
    // Check if environment variables are set
    if (
      !process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
      !process.env.FIREBASE_CLIENT_EMAIL ||
      !process.env.FIREBASE_PRIVATE_KEY
    ) {
      toast({
        variant: 'destructive',
        title: 'Missing Configuration',
        description: 'Admin credentials are not set. Cannot seed database.',
      });
      return;
    }
    
    startTransition(async () => {
      const res = await seedDatabase();
      setResult(res);
      toast({
        title: res.success ? 'Success!' : 'Error',
        description: res.message,
        variant: res.success ? 'default' : 'destructive',
      });
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Seed Database</CardTitle>
          <CardDescription>
            Click the button to populate the Firestore database with initial user data. This is for development purposes only.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
             <Alert variant="destructive">
              <AlertTitle>Warning!</AlertTitle>
              <AlertDescription>
                This action requires admin credentials to be set as environment variables (FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY). Ensure they are correctly configured before proceeding. This page should be deleted after use.
              </AlertDescription>
            </Alert>
            
            <Button onClick={handleSeed} disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? 'Seeding...' : 'Populate Database'}
            </Button>
            
            {result && (
              <Alert variant={result.success ? 'default' : 'destructive'}>
                <AlertTitle>{result.success ? 'Complete' : 'Failed'}</AlertTitle>
                <AlertDescription>{result.message}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
