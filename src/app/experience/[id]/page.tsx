
'use client';

import { useEffect, useState, useRef, useTransition } from 'react';
import { doc, getDoc, GeoPoint } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Experience, ScheduleEntry } from '@/lib/types';
import { useParams } from 'next/navigation';
import { useI18n } from '@/hooks/use-i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, DollarSign, Star, CalendarIcon, Users, Loader2 } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import Autoplay from 'embla-carousel-autoplay';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { createBooking } from '@/lib/actions';

const dayNameToIndex: { [key: string]: number } = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export default function ExperienceDetailPage() {
  const { id } = useParams();
  const { t, language } = useI18n();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  const [experience, setExperience] = useState<Experience | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Booking state
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [availableSlots, setAvailableSlots] = useState<ScheduleEntry[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [pax, setPax] = useState<number>(1);
  
  const plugin = useRef(
    Autoplay({ delay: 2000, stopOnInteraction: true })
  );

  useEffect(() => {
    if (!id) return;

    const fetchExperience = async () => {
      try {
        const docRef = doc(db, 'experiences', id as string);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const ubicacion = data.ubicacion as GeoPoint;
          setExperience({ 
            id: docSnap.id, 
            ...data,
            ubicacion: {
              latitude: ubicacion.latitude,
              longitude: ubicacion.longitude,
            },
            schedule: Array.isArray(data.schedule) ? data.schedule : []
          } as Experience);
        } else {
          console.log('No such document!');
        }
      } catch (error) {
        console.error('Error fetching experience:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchExperience();
  }, [id]);
  
  // Update available slots when date changes
  useEffect(() => {
    if (selectedDate && experience) {
      const dayOfWeek = selectedDate.getDay();
      const dayName = Object.keys(dayNameToIndex).find(key => dayNameToIndex[key] === dayOfWeek);

      const slotsForDay = experience.schedule.filter(slot => slot.days.includes(dayName as any));
      setAvailableSlots(slotsForDay);
      setSelectedSlot(''); // Reset selected slot
    } else {
      setAvailableSlots([]);
    }
  }, [selectedDate, experience]);

  const getLocalized = (obj: any, key: string) => {
    const value = obj?.[key];
     if (typeof value === 'object' && value !== null && (value.hasOwnProperty('en') || value.hasOwnProperty('es'))) {
       return value[language] || value['en'] || '';
    }
    return value || '';
  }

  const handleBooking = async () => {
    if (!experience || !selectedDate || !selectedSlot) return;

    const formData = new FormData();
    formData.append('experienceId', experience.id);
    formData.append('experienceName', getLocalized(experience, 'nombre'));
    formData.append('providerId', experience.providerId);
    formData.append('bookingDate', selectedDate.toISOString());
    formData.append('sessionTime', selectedSlot);
    formData.append('pax', String(pax));
    formData.append('totalPrice', String(pax * experience.price));

    startTransition(async () => {
        const result = await createBooking(formData);
        if (result.success) {
            toast({
                title: t('experienceDetail.bookingSuccessTitle'),
                description: t('experienceDetail.bookingSuccessDescription'),
            });
            // Reset form
            setSelectedDate(undefined);
            setSelectedSlot('');
            setPax(1);
        } else {
            toast({
                variant: 'destructive',
                title: t('experienceDetail.bookingErrorTitle'),
                description: result.error || t('experienceDetail.bookingErrorDescription'),
            });
        }
    });
  }


  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col space-y-4">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-[400px] w-full rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!experience) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold">{t('experienceDetail.notFound')}</h1>
      </div>
    );
  }
  
  const title = getLocalized(experience, 'nombre');
  const description = getLocalized(experience, 'descripcion');
  
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${experience.ubicacion.longitude - 0.01},${experience.ubicacion.latitude - 0.01},${experience.ubicacion.longitude + 0.01},${experience.ubicacion.latitude + 0.01}&layer=mapnik&marker=${experience.ubicacion.latitude},${experience.ubicacion.longitude}`;
  
  const isDayDisabled = (day: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of today
    if (day < today) return true; // Disable past dates

    const dayOfWeek = day.getDay();
    const dayName = Object.keys(dayNameToIndex).find(key => dayNameToIndex[key] === dayOfWeek);

    const hasSlots = experience.schedule.some(slot => slot.days.includes(dayName as any));
    return !hasSlots;
  }

  const totalPrice = experience.price * pax;


  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="font-headline text-4xl font-bold">{title}</h1>
        <div className="flex items-center gap-4 mt-2 text-muted-foreground">
           <Badge className="bg-primary/80 backdrop-blur-sm">
            {t(`categories.${experience.categoria[0].toLowerCase()}`)}
          </Badge>
          <div className="flex items-center gap-1">
            <Star className="h-5 w-5 text-amber-400" />
            <span>{experience.calificacion_promedio.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <Carousel 
        plugins={[plugin.current]}
        className="w-full mb-8"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          {experience.imagenes.map((img, index) => (
            <CarouselItem key={index}>
              <Image
                src={img}
                alt={`${title} - image ${index + 1}`}
                width={1200}
                height={600}
                className="w-full h-96 object-cover rounded-lg"
                data-ai-hint={experience.imageHints[index]}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2" />
      </Carousel>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold font-headline mb-4">{t('experienceDetail.about')}</h2>
          <p className="text-muted-foreground whitespace-pre-wrap">{description}</p>
        </div>
        <div className="md:col-span-1">
          <div className="bg-card p-6 rounded-lg border sticky top-24 space-y-6">
             {/* Booking Section */}
            <div>
              <h3 className="text-xl font-bold font-headline mb-4">{t('experienceDetail.bookTitle')}</h3>
              <div className="space-y-4">
                {/* Date Picker */}
                 <div>
                  <label className="text-sm font-medium block mb-2">{t('experienceDetail.selectDate')}</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !selectedDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP", { locale: language === 'es' ? es : undefined }) : <span>{t('experienceDetail.pickADate')}</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        disabled={isDayDisabled}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                 </div>

                {/* Time Slot Selector */}
                {selectedDate && (
                  <div>
                    <label className="text-sm font-medium block mb-2">{t('experienceDetail.selectTime')}</label>
                    {availableSlots.length > 0 ? (
                      <Select value={selectedSlot} onValueChange={setSelectedSlot}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('experienceDetail.selectTime')} />
                        </SelectTrigger>
                        <SelectContent>
                          {availableSlots.map((slot, index) => (
                            <SelectItem key={index} value={`${slot.startTime} - ${slot.endTime}`}>
                              {slot.startTime} - {slot.endTime}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="text-sm text-muted-foreground">{t('experienceDetail.noSlots')}</p>
                    )}
                  </div>
                )}
                
                {/* Pax Selector */}
                {selectedSlot && (
                  <div>
                    <label htmlFor="pax-select" className="text-sm font-medium block mb-2">{t('experienceDetail.selectPax')}</label>
                     <Select value={String(pax)} onValueChange={(val) => setPax(Number(val))}>
                        <SelectTrigger id="pax-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[...Array(10)].map((_, i) => (
                            <SelectItem key={i+1} value={String(i+1)}>
                              {i+1} {t(i+1 > 1 ? 'experienceDetail.pax' : 'activityCard.perPerson')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                  </div>
                )}

                {/* Total Price & Book Button */}
                 {selectedSlot && (
                  <div className="pt-4 border-t">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-semibold">{t('experienceDetail.totalPrice')}:</span>
                        <span className="text-2xl font-bold">${totalPrice.toFixed(2)}</span>
                      </div>
                      {isAuthenticated ? (
                          <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleBooking} disabled={isPending}>
                            {isPending ? <Loader2 className="animate-spin" /> : t('experienceDetail.bookButton')}
                          </Button>
                      ) : (
                          <Button className="w-full" asChild>
                            <Link href="/login">{t('experienceDetail.loginToBook')}</Link>
                          </Button>
                      )}
                  </div>
                 )}

              </div>
            </div>

            <div className="pt-6 border-t">
              <h3 className="text-xl font-bold font-headline mb-4">{t('experienceDetail.details')}</h3>
              <div className="space-y-4">
                <div className="flex items-center text-sm">
                  <DollarSign className="h-4 w-4 mr-3 text-primary" />
                  <span className="font-bold text-base">{experience.price.toFixed(2)} USD</span>
                  <span className="text-muted-foreground ml-1.5">{t('activityCard.perPerson')}</span>
                </div>
                <div>
                  <iframe
                    width="100%"
                    height="250"
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src={mapUrl}
                    className="rounded-lg border"
                    title={`Map of ${title}`}
                  ></iframe>
                </div>
                <p className="text-xs text-muted-foreground pt-4">{t('activityCard.providedBy')}: {experience.providerName}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
