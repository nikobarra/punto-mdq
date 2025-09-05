'use client';
import Image from 'next/image';
import type { Activity } from '@/lib/types';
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
  activity: Activity;
}

export default function ActivityCard({ activity }: ActivityCardProps) {
  const { t, language } = useI18n();

  const getLocalized = (obj: any, key: string) => {
    return obj[key][language] || obj[key]['en'];
  }

  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 duration-300 ease-in-out">
      <Accordion type="single" collapsible>
        <AccordionItem value={activity.id} className="border-b-0">
          <CardHeader className="p-0">
            <div className="relative">
              <Image
                src={activity.image}
                alt={getLocalized(activity, 'title')}
                width={600}
                height={400}
                data-ai-hint={activity.imageHint}
                className="w-full h-48 object-cover"
              />
              <Badge className="absolute top-2 left-2 bg-primary/80 backdrop-blur-sm">
                {t(`categories.${activity.category.toLowerCase()}`)}
              </Badge>
            </div>
            <div className="p-4">
              <CardTitle className="font-headline text-xl mb-1">{getLocalized(activity, 'title')}</CardTitle>
              <CardDescription>{getLocalized(activity, 'shortDescription')}</CardDescription>
            </div>
          </CardHeader>
          <AccordionTrigger className="px-4 py-2 text-sm text-primary hover:no-underline">
            {t('activityCard.showDetails')}
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="p-4 pt-0">
              <p className="mb-4 text-muted-foreground">{getLocalized(activity, 'longDescription')}</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-primary" />
                  <span>{activity.location}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-primary" />
                  <span>{getLocalized(activity, 'schedule')}</span>
                </div>
                <div className="flex items-center">
                  <DollarSign className="h-4 w-4 mr-2 text-primary" />
                  <span>{activity.price.toFixed(2)} USD {t('activityCard.perPerson')}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4">{t('activityCard.providedBy')}: {activity.provider}</p>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
