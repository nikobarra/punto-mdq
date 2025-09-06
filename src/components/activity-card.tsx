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
import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, DollarSign, Star } from 'lucide-react';
import { useI18n } from '@/hooks/use-i18n';
import Link from 'next/link';

interface ActivityCardProps {
  activity: Experience;
}

export default function ActivityCard({ activity }: ActivityCardProps) {
  const { t, language } = useI18n();

  const getLocalized = (obj: any, key: string) => {
    const value = obj?.[key];
    if (typeof value === 'object' && value !== null && (value.hasOwnProperty('en') || value.hasOwnProperty('es'))) {
       return value[language] || value['en'] || 'N/A';
    }
    return value || 'N/A';
  }
  
  const title = getLocalized(activity, 'nombre');
  const longDescription = getLocalized(activity, 'descripcion');
  const shortDescription = longDescription.substring(0, 100) + (longDescription.length > 100 ? '...' : '');

  return (
     <Link href={`/experience/${activity.id}`} className="group">
      <Card className="overflow-hidden transition-all duration-300 ease-in-out h-full flex flex-col group-hover:shadow-xl group-hover:-translate-y-1">
        <div className="relative">
          <Image
            src={activity.imagenes[0]}
            alt={title}
            width={600}
            height={400}
            data-ai-hint={activity.imageHints[0]}
            className="w-full h-48 object-cover"
          />
           <Badge className="absolute top-2 left-2 bg-primary/80 backdrop-blur-sm">
            {t(`categories.${activity.categoria[0].toLowerCase()}`)}
          </Badge>
        </div>
        <CardHeader className="flex-grow">
          <CardTitle className="font-headline text-xl mb-1">{title}</CardTitle>
          <CardDescription>{shortDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <div className="flex items-center">
              <Star className="w-4 h-4 mr-1 text-amber-400" />
              <span className="font-bold text-foreground">{activity.calificacion_promedio.toFixed(1)}</span>
            </div>
            <div className="flex items-center">
              <span className="font-bold text-lg text-foreground">${activity.price.toFixed(2)}</span>
              <span className="ml-1.5">{t('activityCard.perPerson')}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
