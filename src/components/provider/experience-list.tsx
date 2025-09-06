
'use client';
import { useState, useTransition } from 'react';
import type { Experience } from '@/lib/types';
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
import { Edit, Trash2, MoreVertical } from 'lucide-react';
import { useI18n } from '@/hooks/use-i18n';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { deleteExperience } from '@/lib/actions';
import { Skeleton } from '../ui/skeleton';

interface ExperienceListProps {
  experiences: Experience[];
  isLoading: boolean;
  onDataChange: () => void;
}

export function ExperienceList({ experiences, isLoading, onDataChange }: ExperienceListProps) {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null);

  const getLocalized = (obj: any, key: string) => {
    const value = obj?.[key];
    if (typeof value === 'object' && value !== null && (value.hasOwnProperty('en') || value.hasOwnProperty('es'))) {
       return value[language] || value['en'] || '';
    }
    return value || '';
  }

  const handleDeleteClick = (experience: Experience) => {
      setSelectedExperience(experience);
      setDialogOpen(true);
  }

  const handleDeleteConfirm = () => {
    if (!selectedExperience) return;

    startDeleteTransition(async () => {
        const result = await deleteExperience(selectedExperience.id);
        if (result.success) {
            toast({ title: t('providerPage.experienceTable.deleteSuccess') });
            onDataChange(); // Refresh data
        } else {
             toast({ 
                variant: 'destructive', 
                title: t('providerPage.experienceTable.deleteError'),
                description: result.error?.includes('active bookings') ? t('providerPage.experienceTable.deleteErrorWithBookings') : result.error
             });
        }
        setDialogOpen(false);
        setSelectedExperience(null);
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

  if (experiences.length === 0) {
      return <p className="text-sm text-muted-foreground">{t('general.noData')}</p>
  }


  return (
    <>
        <div className="rounded-md border">
        <Table>
            <TableHeader>
                <TableRow>
                <TableHead>{t('providerPage.experienceTable.name')}</TableHead>
                <TableHead>{t('providerPage.experienceTable.category')}</TableHead>
                <TableHead className="text-right">{t('providerPage.experienceTable.price')}</TableHead>
                <TableHead className="text-center">{t('providerPage.experienceTable.rating')}</TableHead>
                <TableHead className="text-right">{t('providerPage.experienceTable.actions')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {experiences.map((exp) => (
                <TableRow key={exp.id}>
                    <TableCell className="font-medium">{getLocalized(exp, 'nombre')}</TableCell>
                    <TableCell>
                        <Badge variant="outline">{t(`categories.${exp.categoria[0].toLowerCase()}`)}</Badge>
                    </TableCell>
                    <TableCell className="text-right">${exp.price.toFixed(2)}</TableCell>
                    <TableCell className="text-center">{exp.calificacion_promedio.toFixed(1)}</TableCell>
                    <TableCell className="text-right">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={`/provider/edit/${exp.id}`} className="flex items-center cursor-pointer">
                                    <Edit className="mr-2 h-4 w-4" />
                                    <span>{t('providerPage.experienceTable.edit')}</span>
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteClick(exp)} className="text-destructive focus:text-destructive cursor-pointer">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>{t('providerPage.experienceTable.delete')}</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
        </Table>
        </div>
        <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>{t('providerPage.experienceTable.deleteConfirmTitle')}</AlertDialogTitle>
                <AlertDialogDescription>
                    {t('providerPage.experienceTable.deleteConfirmDescription')}
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>{t('general.cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
                    {isDeleting ? t('general.loading') : t('providerPage.experienceTable.deleteConfirmAction')}
                </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
       </AlertDialog>
    </>
  );
}
