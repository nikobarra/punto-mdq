
'use client';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AddExperienceForm from '@/components/provider/add-experience-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/hooks/use-i18n';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { List, CalendarDays, PlusCircle } from 'lucide-react';
import { ExperienceList } from '@/components/provider/experience-list';
import { BookingList } from '@/components/provider/booking-list';
import type { Experience, BookingWithExperience } from '@/lib/types';
import { getExperiencesForProvider, getBookingsForProvider } from '@/lib/actions';

export default function ProviderPage() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();
  const { t } = useI18n();

  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [bookings, setBookings] = useState<BookingWithExperience[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.type !== 'provider')) {
      router.push('/login');
    }
  }, [isAuthenticated, user, isLoading, router]);

  const loadProviderData = async () => {
    if (user && user.type === 'provider') {
      setDataLoading(true);
      const [expResponse, bookResponse] = await Promise.all([
        getExperiencesForProvider(),
        getBookingsForProvider()
      ]);
      if (expResponse.success && expResponse.data) {
        setExperiences(expResponse.data);
      }
      if (bookResponse.success && bookResponse.data) {
        setBookings(bookResponse.data);
      }
      setDataLoading(false);
    }
  }

  useEffect(() => {
    if (user && user.type === 'provider') {
      loadProviderData();
    }
  }, [user]);

  if (isLoading || !isAuthenticated || user?.type !== 'provider') {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <p>{t('providerPage.loading')}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-headline text-3xl md:text-4xl font-bold mb-2">
          {t('providerPage.title')}
        </h1>
        <p className="text-muted-foreground">
          {t('providerPage.welcome')}, {user.name}. {t('providerPage.managePrompt')}
        </p>
      </div>

      <Tabs defaultValue="experiences" className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:w-[500px]">
          <TabsTrigger value="experiences">
            <List className="mr-2 h-4 w-4" />
            {t('providerPage.tabs.experiences')}
          </TabsTrigger>
          <TabsTrigger value="bookings">
             <CalendarDays className="mr-2 h-4 w-4" />
             {t('providerPage.tabs.bookings')}
          </TabsTrigger>
          <TabsTrigger value="add">
            <PlusCircle className="mr-2 h-4 w-4" />
            {t('providerPage.tabs.addNew')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="experiences">
          <Card>
            <CardHeader>
              <CardTitle>{t('providerPage.myExperiencesTitle')}</CardTitle>
              <CardDescription>{t('providerPage.myExperiencesDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <ExperienceList experiences={experiences} isLoading={dataLoading} onDataChange={loadProviderData} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="bookings">
           <Card>
            <CardHeader>
              <CardTitle>{t('providerPage.myBookingsTitle')}</CardTitle>
              <CardDescription>{t('providerPage.myBookingsDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
               <BookingList bookings={bookings} isLoading={dataLoading} onDataChange={loadProviderData} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="add">
          <Card>
            <CardHeader>
              <CardTitle>{t('providerPage.addExperienceTitle')}</CardTitle>
              <CardDescription>{t('providerPage.addExperienceDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <AddExperienceForm onExperienceAdded={loadProviderData} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
