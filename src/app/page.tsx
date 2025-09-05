'use client';
import { useState, useEffect } from 'react';
import { collection, getDocs, GeoPoint } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Experience } from '@/lib/types';
import ActivityCard from '@/components/activity-card';
import { RecommendationEngine } from '@/components/recommendation-engine';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useI18n } from '@/hooks/use-i18n';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { t } = useI18n();
  const [activities, setActivities] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'experiences'));
        const activitiesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Experience));
        setActivities(activitiesData);
      } catch (error) {
        console.error("Error fetching experiences:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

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
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
               <div key={i} className="flex flex-col space-y-3">
                <Skeleton className="h-[200px] w-full rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
