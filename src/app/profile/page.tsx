'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/hooks/use-auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useI18n } from '@/hooks/use-i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const profileFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  address: z.string().optional(),
  age: z.coerce.number().int().positive('Age must be a positive number.').optional().or(z.literal('')),
  maritalStatus: z.enum(['single', 'married', 'other']).optional(),
  preferences: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: '',
      address: '',
      preferences: '',
    },
  });

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user) {
        form.reset({
          fullName: user.fullName || user.name || '',
          address: user.address || '',
          age: user.age || '',
          maritalStatus: user.maritalStatus || undefined,
          preferences: user.preferences || '',
        });
      }
    }
  }, [user, isLoading, isAuthenticated, router, form]);


  async function onSubmit(data: ProfileFormValues) {
    if (!user) {
        toast({ variant: 'destructive', title: t('profile.notAuthenticated') });
        return;
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        fullName: data.fullName,
        address: data.address,
        age: data.age ? Number(data.age) : null,
        maritalStatus: data.maritalStatus,
        preferences: data.preferences,
        name: data.fullName, // Also update the base name field
      });
      toast({
        title: t('profile.updateSuccessTitle'),
        description: t('profile.updateSuccessDescription'),
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        variant: 'destructive',
        title: t('profile.updateErrorTitle'),
        description: (error as Error).message,
      });
    }
  }
  
  if (isLoading || !user) {
    return <div className="container mx-auto px-4 py-8">{t('profile.loading')}</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">{t('profile.title')}</CardTitle>
          <CardDescription>{t('profile.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.fullNameLabel')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('profile.fullNamePlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.addressLabel')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('profile.addressPlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('profile.ageLabel')}</FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="e.g., 30" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="maritalStatus"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('profile.maritalStatusLabel')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder={t('profile.maritalStatusPlaceholder')} />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="single">{t('profile.single')}</SelectItem>
                            <SelectItem value="married">{t('profile.married')}</SelectItem>
                            <SelectItem value="other">{t('profile.other')}</SelectItem>
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>
              <FormField
                control={form.control}
                name="preferences"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.preferencesLabel')}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t('profile.preferencesPlaceholder')}
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? t('profile.saving') : t('profile.saveButton')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
