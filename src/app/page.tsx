'use client';
import { activities } from '@/lib/data';
import ActivityCard from '@/components/activity-card';
import { RecommendationEngine } from '@/components/recommendation-engine';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useI18n } from '@/hooks/use-i18n';

export default function Home() {
  const { t } = useI18n();
  return (
    <div className="container mx-auto px-4 py-8">
      <section className="text-center py-16 md:py-24">
        <h1 className="font-headline text-4xl md:text-6xl font-bold text-primary">
          {t('home.title')}
        </h1>
        <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          {t('home.subtitle')}
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
            <Link href="#activities">{t('home.exploreButton')}</Link>
          </Button>
        </div>
      </section>

      <RecommendationEngine />

      <section id="activities" className="py-16">
        <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
          {t('home.experiencesTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      </section>
    </div>
  );
}
