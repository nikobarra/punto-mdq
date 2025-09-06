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
import { useI18n } from '@/hooks/use-i18n';
import { Badge } from './ui/badge';
import type { Experience } from '@/lib/types';
import ActivityCard from './activity-card';

export function RecommendationEngine() {
  const [isPending, startTransition] = useTransition();
  const [summary, setSummary] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [recommendedActivities, setRecommendedActivities] = useState<Experience[]>([]);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { t } = useI18n();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await getRecommendations(formData);
      if (result.error) {
        toast({
          title: 'Error',
          description: result.error,
          variant: 'destructive',
        });
        setSummary('');
        setCategories([]);
        setRecommendedActivities([]);
      } else {
        setSummary(result.summary || '');
        setCategories(result.categories || []);
        setRecommendedActivities(result.activities || []);
      }
    });
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
        // Reset state when closing the dialog
        setSummary('');
        setCategories([]);
        setRecommendedActivities([]);
    }
    setOpen(isOpen);
  }

  return (
    <section className="bg-card py-12 my-16 rounded-lg shadow-sm border">
      <div className="container mx-auto text-center">
        <Wand2 className="mx-auto h-12 w-12 text-primary" />
        <h2 className="font-headline text-3xl font-bold mt-4">{t('recommendationEngine.cantDecide')}</h2>
        <p className="mt-2 text-muted-foreground max-w-xl mx-auto">
          {t('recommendationEngine.description')}
        </p>
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button size="lg" className="mt-6">
              <Wand2 className="mr-2 h-5 w-5" />
              {t('recommendationEngine.button')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] md:max-w-2xl max-h-[90vh] flex flex-col">
            <form action={handleSubmit}>
              <DialogHeader>
                <DialogTitle>{t('recommendationEngine.dialogTitle')}</DialogTitle>
                <DialogDescription>
                  {t('recommendationEngine.dialogDescription')}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Textarea
                  id="preferences"
                  name="preferences"
                  placeholder={t('recommendationEngine.placeholder')}
                  className="min-h-[100px]"
                  required
                />
              </div>
              <DialogFooter className="mt-4 sm:justify-start">
                <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t('recommendationEngine.generating')}
                    </>
                  ) : (
                    t('recommendationEngine.getRecommendations')
                  )}
                </Button>
              </DialogFooter>
            </form>
             {(summary || recommendedActivities.length > 0) && (
              <div className="mt-4 pt-4 border-t overflow-y-auto">
                <Alert className="mb-4">
                  <Wand2 className="h-4 w-4" />
                  <AlertTitle>{t('recommendationEngine.alertTitle')}</AlertTitle>
                  <AlertDescription className="whitespace-pre-wrap font-sans">
                    {summary}
                  </AlertDescription>
                  {categories.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {categories.map((category, index) => (
                         <Badge key={index} variant="secondary">
                           {t(`categories.${category.toLowerCase()}`)}
                         </Badge>
                      ))}
                    </div>
                  )}
                </Alert>

                <div className="grid grid-cols-1 gap-4">
                   {recommendedActivities.map(activity => (
                    <ActivityCard key={activity.id} activity={activity} />
                   ))}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
