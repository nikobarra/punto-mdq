'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Image from 'next/image';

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
import { db, storage } from '@/lib/firebase';
import { useI18n } from '@/hooks/use-i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { User as UserIcon } from 'lucide-react';


const profileFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.').optional(),
  address: z.string().optional(),
  age: z.coerce.number().int().positive('Age must be a positive number.').optional().or(z.literal('')),
  maritalStatus: z.enum(['single', 'married', 'other', '']).optional(),
  preferences: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { user, isLoading, isAuthenticated, firebaseUser, setUser } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: user?.fullName || user?.name || '',
      address: user?.address || '',
      age: user?.age || '',
      maritalStatus: user?.maritalStatus || '',
      preferences: user?.preferences || '',
    },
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
        });
        if (user.photoURL) {
            setAvatarPreview(user.photoURL);
        }
    }
  }, [user, form]);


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

    setAvatarPreview(URL.createObjectURL(file));
    setIsUploading(true);

    try {
        const storageRef = ref(storage, `avatars/${user.uid}`);
        const uploadResult = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(uploadResult.ref);

        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, { photoURL: downloadURL });
        
        setUser(prevUser => {
          if (!prevUser) return null;
          const updatedUser = { ...prevUser, photoURL: downloadURL };
          return updatedUser;
        });

        toast({
            title: t('profile.uploadSuccessTitle'),
            description: t('profile.uploadSuccessDescription'),
        });

    } catch(error) {
        console.error("Error uploading avatar:", error);
        toast({
            variant: 'destructive',
            title: t('profile.uploadErrorTitle'),
            description: (error as Error).message,
        });
        // Revert preview if upload fails
        setAvatarPreview(user.photoURL || null);
    } finally {
        setIsUploading(false);
    }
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
      }

      // Remove undefined keys to avoid issues with Firestore
      Object.keys(updatedData).forEach(key => updatedData[key as keyof typeof updatedData] === undefined && delete updatedData[key as keyof typeof updatedData]);

      await updateDoc(userRef, updatedData);
      
      setUser(prevUser => prevUser ? { ...prevUser, ...updatedData } : null);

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
              <div className="flex items-center gap-4">
                   <Avatar className="h-20 w-20">
                     {avatarPreview ? (
                       <img src={avatarPreview} alt="Avatar Preview" className="object-cover h-full w-full rounded-full" />
                     ) : (
                       <AvatarFallback>
                         <UserIcon className="h-10 w-10" />
                       </AvatarFallback>
                     )}
                   </Avatar>
                  <div className="flex flex-col gap-2">
                    <Button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                    >
                        {isUploading ? t('profile.uploading') : t('profile.uploadButton')}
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
                        <Select onValueChange={field.onChange} value={field.value ?? ''}>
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
              <Button type="submit" disabled={form.formState.isSubmitting || isUploading}>
                {form.formState.isSubmitting ? t('profile.saving') : t('profile.saveButton')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
