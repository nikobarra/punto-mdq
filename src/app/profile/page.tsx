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
import { useEffect, useState, useRef } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { User as UserIcon, Loader2 } from 'lucide-react';
import type { User } from '@/lib/types';


const profileFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.').optional(),
  address: z.string().optional(),
  age: z.coerce.number().int().positive('Age must be a positive number.').optional().or(z.literal('')),
  maritalStatus: z.enum(['single', 'married', 'other', '']).optional(),
  preferences: z.string().optional(),
  photoURL: z.string().url().optional().or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { user, isLoading, isAuthenticated, setUser } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: '',
      address: '',
      age: '',
      maritalStatus: '',
      preferences: '',
      photoURL: '',
    },
    mode: 'onChange',
  });
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);
  
  useEffect(() => {
    if (user) {
        form.reset({
          fullName: user.fullName || user.name || '',
          address: user.address || '',
          age: user.age || '',
          maritalStatus: user.maritalStatus || '',
          preferences: user.preferences || '',
          photoURL: user.photoURL || '',
        });
    }
  }, [user, form.reset]);


  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
            variant: 'destructive',
            title: t('profile.uploadErrorTitle'),
            description: t('profile.fileSizeError'),
        });
        return;
    }
    
    // Create a local URL for preview
    const localPreviewUrl = URL.createObjectURL(file);
    setAvatarPreview(localPreviewUrl);
    setIsUploading(true);

    // Simulate upload to a third-party service like Cloudinary
    setTimeout(() => {
      // In a real app, you would upload to Cloudinary and get a URL.
      // Here, we'll just use a new placeholder image to simulate a new avatar.
      const randomImageId = Math.floor(Math.random() * 1000);
      const newPhotoUrl = `https://picsum.photos/id/${randomImageId}/200/200`;
      
      form.setValue('photoURL', newPhotoUrl, { shouldDirty: true, shouldValidate: true });
      
      setIsUploading(false);

      toast({
          title: t('profile.uploadSuccessTitle'),
          description: "Avatar preview updated. Click 'Save Changes' to apply.",
      });

    }, 1500); // Simulate network latency
  }


  async function onSubmit(data: ProfileFormValues) {
    if (!user) {
        toast({ variant: 'destructive', title: t('profile.notAuthenticated') });
        return;
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      const updatedData: Partial<User> = {
        fullName: data.fullName,
        address: data.address,
        age: data.age ? Number(data.age) : undefined,
        maritalStatus: data.maritalStatus || undefined,
        preferences: data.preferences,
        name: data.fullName, // Also update the base name field
        photoURL: data.photoURL,
      }

      // Remove undefined keys to avoid issues with Firestore
      Object.keys(updatedData).forEach(key => {
        const typedKey = key as keyof typeof updatedData;
        if (updatedData[typedKey] === undefined || updatedData[typedKey] === '') {
            delete updatedData[typedKey];
        }
      });


      await updateDoc(userRef, updatedData);
      
      setUser(prevUser => prevUser ? { ...prevUser, ...updatedData } : null);

      toast({
        title: t('profile.updateSuccessTitle'),
        description: t('profile.updateSuccessDescription'),
      });
      form.reset(form.getValues()); // Resync form with new saved data
      setAvatarPreview(null); // Clear preview after saving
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
    return <div className="container mx-auto px-4 py-8 flex items-center justify-center"><p>{t('profile.loading')}</p></div>
  }
  
  const watchedPhotoUrl = form.watch('photoURL');
  const displayUrl = avatarPreview || watchedPhotoUrl || user.photoURL;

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
              <div className="flex items-center gap-4">
                   <Avatar className="h-20 w-20">
                    <AvatarImage src={displayUrl || undefined} alt={user.name || ''} key={displayUrl} />
                    <AvatarFallback>
                        <UserIcon className="h-10 w-10" />
                    </AvatarFallback>
                   </Avatar>
                  <div className="flex flex-col gap-2">
                    <Button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                    >
                        {isUploading ? (
                          <>
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                           {t('profile.uploading')}
                          </>
                        ) : t('profile.uploadButton')}
                    </Button>
                    <p className="text-xs text-muted-foreground">{t('profile.uploadHint')}</p>
                    <Input 
                      type="file"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleAvatarChange}
                      accept="image/png, image/jpeg, image/gif"
                    />
                  </div>
              </div>
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.fullNameLabel')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('profile.fullNamePlaceholder')} {...field} value={field.value ?? ''} />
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
                      <Input placeholder={t('profile.addressPlaceholder')} {...field} value={field.value ?? ''} />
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
                        <Input type="number" placeholder="e.g., 30" {...field} value={field.value ?? ''} />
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
                        <Select onValueChange={field.onChange} value={field.value || ''}>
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
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting || isUploading || !form.formState.isDirty}>
                {form.formState.isSubmitting ? t('profile.saving') : t('profile.saveButton')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
