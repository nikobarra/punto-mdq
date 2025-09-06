'use client';
import Image from 'next/image';
import type { Experience } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, DollarSign } from 'lucide-react';
import { useI18n } from '@/hooks/use-i18n';

interface ActivityCardProps {
  activity: Experience;
}

export default function ActivityCard({ activity }: ActivityCardProps) {
  const { t, language } = useI18n();

  const getLocalized = (obj: any, key: string) => {
    const value = obj[key];
    if (typeof value === 'object' && value !== null && (value.hasOwnProperty('en') || value.hasOwnProperty('es'))) {
       return value[language] || value['en'] || 'N/A';
    }
    return value || 'N/A';
  }
  
  const tempActivity = {
      id: activity.id,
      title: getLocalized(activity, 'nombre'),
      longDescription: getLocalized(activity, 'descripcion'),
      image: activity.imagenes[0],
      imageHint: activity.imageHints[0],
      location: `${activity.ubicacion.latitude.toFixed(4)}, ${activity.ubicacion.longitude.toFixed(4)}`,
      price: (activity as any).price || 0,
      schedule: getLocalized(activity, 'schedule') || "Varies",
      provider: activity.providerName,
      category: activity.categoria[0],
  }
  
  const shortDescription = tempActivity.longDescription.substring(0, 100) + '...';


  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 duration-300 ease-in-out">
      <Accordion type="single" collapsible>
        <AccordionItem value={tempActivity.id} className="border-b-0">
          <CardHeader className="p-0">
            <div className="relative">
              <Image
                src={tempActivity.image}
                alt={tempActivity.title}
                width={600}
                height={400}
                data-ai-hint={tempActivity.imageHint}
                className="w-full h-48 object-cover"
              />
              <Badge className="absolute top-2 left-2 bg-primary/80 backdrop-blur-sm">
                {t(`categories.${tempActivity.category.toLowerCase()}`)}
              </Badge>
            </div>
            <div className="p-4">
              <CardTitle className="font-headline text-xl mb-1">{tempActivity.title}</CardTitle>
              <CardDescription>{shortDescription}</CardDescription>
            </div>
          </CardHeader>
          <AccordionTrigger className="px-4 py-2 text-sm text-primary hover:no-underline">
            {t('activityCard.showDetails')}
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="p-4 pt-0">
              <p className="mb-4 text-muted-foreground">{tempActivity.longDescription}</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-primary" />
                  <span>{tempActivity.location}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-primary" />
                  <span>{tempActivity.schedule}</span>
                </div>
                <div className="flex items-center">
                  <DollarSign className="h-4 w-4 mr-2 text-primary" />
                  <span>{tempActivity.price.toFixed(2)} USD {t('activityCard.perPerson')}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4">{t('activityCard.providedBy')}: {tempActivity.provider}</p>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
