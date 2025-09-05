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

interface ActivityCardProps {
  activity: Activity;
}

export default function ActivityCard({ activity }: ActivityCardProps) {
  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1 duration-300 ease-in-out">
      <Accordion type="single" collapsible>
        <AccordionItem value={activity.id} className="border-b-0">
          <CardHeader className="p-0">
            <div className="relative">
              <Image
                src={activity.image}
                alt={activity.title}
                width={600}
                height={400}
                data-ai-hint={activity.imageHint}
                className="w-full h-48 object-cover"
              />
              <Badge className="absolute top-2 left-2 bg-primary/80 backdrop-blur-sm">
                {activity.category}
              </Badge>
            </div>
            <div className="p-4">
              <CardTitle className="font-headline text-xl mb-1">{activity.title}</CardTitle>
              <CardDescription>{activity.shortDescription}</CardDescription>
            </div>
          </CardHeader>
          <AccordionTrigger className="px-4 py-2 text-sm text-primary hover:no-underline">
            Show Details
          </AccordionTrigger>
          <AccordionContent>
            <CardContent className="p-4 pt-0">
              <p className="mb-4 text-muted-foreground">{activity.longDescription}</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-primary" />
                  <span>{activity.location}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-primary" />
                  <span>{activity.schedule}</span>
                </div>
                <div className="flex items-center">
                  <DollarSign className="h-4 w-4 mr-2 text-primary" />
                  <span>{activity.price.toFixed(2)} USD per person</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4">Provided by: {activity.provider}</p>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
