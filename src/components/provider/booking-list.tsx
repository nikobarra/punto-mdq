
'use client';
import { useState, useTransition } from 'react';
import type { BookingWithExperience } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, X, MoreVertical } from 'lucide-react';
import { useI18n } from '@/hooks/use-i18n';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from '@/hooks/use-toast';
import { updateBookingStatus } from '@/lib/actions';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '../ui/skeleton';
import { cva } from 'class-variance-authority';

interface BookingListProps {
  bookings: BookingWithExperience[];
  isLoading: boolean;
  onDataChange: () => void;
}

const statusBadgeVariants = cva(
  "text-xs font-semibold",
  {
    variants: {
      status: {
        pending: "bg-amber-100 text-amber-800 border-amber-200",
        confirmed: "bg-green-100 text-green-800 border-green-200",
        cancelled: "bg-red-100 text-red-800 border-red-200",
      },
    },
  }
)

export function BookingList({ bookings, isLoading, onDataChange }: BookingListProps) {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const [isUpdating, startUpdateTransition] = useTransition();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  const handleUpdateStatus = (bookingId: string, status: 'confirmed' | 'cancelled') => {
    setUpdatingId(bookingId);
    startUpdateTransition(async () => {
        const result = await updateBookingStatus(bookingId, status);
        if (result.success) {
            toast({ title: status === 'confirmed' ? t('providerPage.bookingTable.approveSuccess') : t('providerPage.bookingTable.cancelSuccess') });
            onDataChange();
        } else {
             toast({ 
                variant: 'destructive', 
                title: status === 'confirmed' ? t('providerPage.bookingTable.approveError') : t('providerPage.bookingTable.cancelError'),
                description: result.error
             });
        }
        setUpdatingId(null);
    });
  }
  
  if (isLoading) {
    return (
        <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
    )
  }

  if (bookings.length === 0) {
      return <p className="text-sm text-muted-foreground">{t('general.noData')}</p>
  }


  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('providerPage.bookingTable.experience')}</TableHead>
            <TableHead>{t('providerPage.bookingTable.customer')}</TableHead>
            <TableHead>{t('providerPage.bookingTable.date')}</TableHead>
            <TableHead className="text-center">{t('providerPage.bookingTable.pax')}</TableHead>
            <TableHead>{t('providerPage.bookingTable.status')}</TableHead>
            <TableHead className="text-right">{t('providerPage.bookingTable.action')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking) => (
            <TableRow key={booking.id}>
              <TableCell className="font-medium">{booking.experienceName}</TableCell>
              <TableCell>{booking.userName}</TableCell>
              <TableCell>
                {format(new Date(booking.bookingDate), "PPP", { locale: language === 'es' ? es : undefined })}
                <span className="text-muted-foreground text-xs block">{booking.sessionTime}</span>
              </TableCell>
              <TableCell className="text-center">{booking.pax}</TableCell>
              <TableCell>
                <Badge variant="outline" className={statusBadgeVariants({ status: booking.status })}>
                    {t(`providerPage.bookingTable.status_${booking.status}`)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                {booking.status === 'pending' && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0" disabled={isUpdating && updatingId === booking.id}>
                        <span className="sr-only">Open menu</span>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleUpdateStatus(booking.id, 'confirmed')} className="text-green-600 focus:text-green-700 cursor-pointer">
                        <Check className="mr-2 h-4 w-4" />
                        <span>{t('providerPage.bookingTable.approve')}</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(booking.id, 'cancelled')} className="text-destructive focus:text-destructive cursor-pointer">
                        <X className="mr-2 h-4 w-4" />
                        <span>{t('providerPage.bookingTable.cancel')}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
