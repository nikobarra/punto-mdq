'use client';
import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Experience } from '@/lib/types';
import ActivityCard from '@/components/activity-card';
import { useI18n } from '@/hooks/use-i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, ListFilter, Star, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RecommendationEngine } from '@/components/recommendation-engine';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import Link from 'next/link';


export default function Home() {
  const { t, language } = useI18n();
  const { isAuthenticated, isLoading } = useAuth();

  const [activities, setActivities] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');

  const fetchActivities = async () => {
    setLoading(true);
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


  useEffect(() => {
    if (isAuthenticated) {
        fetchActivities();
    }
  }, [isAuthenticated]);

  const getLocalized = (obj: any, key: string) => {
    const value = obj?.[key];
     if (typeof value === 'object' && value !== null && (value.hasOwnProperty('en') || value.hasOwnProperty('es'))) {
       return value[language] || value['en'] || '';
    }
    return value || '';
  }

  const filteredActivities = useMemo(() => {
    if (!isAuthenticated) return [];
    return activities.filter(activity => {
      const title = getLocalized(activity, 'nombre').toLowerCase();
      const category = activity.categoria[0].toLowerCase();
      const rating = activity.calificacion_promedio;

      const matchesSearch = title.includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || category === categoryFilter;
      const matchesRating = ratingFilter === 'all' || rating >= Number(ratingFilter);
      
      return matchesSearch && matchesCategory && matchesRating;
    });
  }, [activities, searchTerm, categoryFilter, ratingFilter, language, isAuthenticated]);


  return (
    <div className="container mx-auto px-4 py-8">
      <section className="text-center py-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
          {t('home.exploreTitle')}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('home.exploreSubtitle')}
        </p>
      </section>

      {isLoading ? (
         <div className="text-center py-16">
            <p className="text-muted-foreground">{t('general.loading')}</p>
         </div>
      ) : isAuthenticated ? (
        <>
            <RecommendationEngine />

            <div className="bg-card p-4 md:p-6 rounded-lg border mb-8 sticky top-[70px] z-10 backdrop-blur-md bg-card/80">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                <div className="lg:col-span-2">
                    <label htmlFor="search" className="block text-sm font-medium mb-1 text-muted-foreground">{t('filters.searchLabel')}</label>
                    <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        id="search"
                        type="text"
                        placeholder={t('filters.searchPlaceholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                    </div>
                </div>
                <div>
                    <label htmlFor="category" className="block text-sm font-medium mb-1 text-muted-foreground">{t('filters.categoryLabel')}</label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger id="category">
                        <ListFilter className="h-4 w-4 mr-2 text-muted-foreground" />
                        <SelectValue placeholder={t('filters.categoryPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('filters.allCategories')}</SelectItem>
                        <SelectItem value="adventure">{t('categories.adventure')}</SelectItem>
                        <SelectItem value="culture">{t('categories.culture')}</SelectItem>
                        <SelectItem value="nature">{t('categories.nature')}</SelectItem>
                        <SelectItem value="food">{t('categories.food')}</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                <div>
                    <label htmlFor="rating" className="block text-sm font-medium mb-1 text-muted-foreground">{t('filters.ratingLabel')}</label>
                    <Select value={ratingFilter} onValueChange={setRatingFilter}>
                    <SelectTrigger id="rating">
                        <Star className="h-4 w-4 mr-2 text-muted-foreground" />
                        <SelectValue placeholder={t('filters.ratingPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('filters.anyRating')}</SelectItem>
                        <SelectItem value="4">{t('filters.rating4plus')}</SelectItem>
                        <SelectItem value="3">{t('filters.rating3plus')}</SelectItem>
                        <SelectItem value="2">{t('filters.rating2plus')}</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
                </div>
            </div>

            <section id="activities" className="py-8">
                {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[...Array(6)].map((_, i) => (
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
                <>
                    {filteredActivities.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredActivities.map((activity) => (
                        <ActivityCard key={activity.id} activity={activity} />
                        ))}
                    </div>
                    ) : (
                    <div className="text-center py-16">
                        <p className="text-muted-foreground">{t('filters.noResults')}</p>
                    </div>
                    )}
                </>
                )}
            </section>
        </>
      ) : (
        <section className="bg-card py-16 my-8 rounded-lg shadow-sm border text-center">
            <Sparkles className="mx-auto h-12 w-12 text-primary" />
            <h2 className="font-headline text-3xl font-bold mt-4">
                {t('home.signupHook.title')}
            </h2>
            <p className="mt-2 text-muted-foreground max-w-xl mx-auto">
                {t('home.signupHook.subtitle')}
            </p>
             <p className="mt-4 text-sm font-bold text-accent">
                {t('home.signupHook.free')}
            </p>
            <div className="mt-6 flex justify-center gap-4">
                <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
                    <Link href="/signup">{t('header.signup')}</Link>
                </Button>
                 <Button size="lg" variant="outline" asChild>
                    <Link href="/login">{t('header.login')}</Link>
                </Button>
            </div>
        </section>
      )}
    </div>
  );
}
