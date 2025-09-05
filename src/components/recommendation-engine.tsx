'use client';

import { useState, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getRecommendations } from '@/lib/actions';
import { Wand2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { useToast } from '@/hooks/use-toast';

export function RecommendationEngine() {
  const [isPending, startTransition] = useTransition();
  const [recommendations, setRecommendations] = useState('');
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await getRecommendations(formData);
      if (result.error) {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        });
      } else {
        setRecommendations(result.recommendations || '');
      }
    });
  };

  return (
    <section className="bg-card py-12 my-16 rounded-lg shadow-sm border">
      <div className="container mx-auto text-center">
        <Wand2 className="mx-auto h-12 w-12 text-primary" />
        <h2 className="font-headline text-3xl font-bold mt-4">Can't Decide?</h2>
        <p className="mt-2 text-muted-foreground max-w-xl mx-auto">
          Let our AI guide help you find the perfect experience. Tell us what you're looking for!
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="mt-6">
              <Wand2 className="mr-2 h-5 w-5" />
              Find Activities for Me
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form action={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Personalized Recommendations</DialogTitle>
                <DialogDescription>
                  Describe your interests, mood, or anything that comes to mind. For example: "I want a relaxing day with beautiful views" or "Something adventurous for a family with kids".
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Textarea
                  id="preferences"
                  name="preferences"
                  placeholder="e.g., I'm looking for a fun activity for a couple who loves food and history..."
                  className="min-h-[100px]"
                  required
                />
              </div>
              {recommendations && (
                <Alert>
                  <Wand2 className="h-4 w-4" />
                  <AlertTitle>Our Suggestions For You!</AlertTitle>
                  <AlertDescription className="whitespace-pre-wrap font-sans">
                    {recommendations}
                  </AlertDescription>
                </Alert>
              )}
              <DialogFooter className="mt-4">
                <Button type="submit" disabled={isPending} className="w-full">
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Get Recommendations'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
