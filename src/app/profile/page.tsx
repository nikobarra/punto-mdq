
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
import { useEffect, useState, useRef, useCallback } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { User as UserIcon, Loader2 } from 'lucide-react';
import type { User, Country, State, City } from '@/lib/types';
import { uploadAvatar } from '@/lib/cloudinary';
import { getCountries, getStates, getCities } from '@/lib/location-actions';

const profileFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.').optional(),
  street: z.string().optional(),
  streetNumber: z.string().optional(),
  department: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  phone: z.string().optional(),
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: '',
      street: '',
      streetNumber: '',
      department: '',
      city: '',
      province: '',
      postalCode: '',
      country: '',
      phone: '',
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

  const resetFormWithUserData = useCallback((userData: User, countryList: Country[], stateList: State[], cityList: City[]) => {
    const selectedCountryId = countryList.find(c => c.name === userData.country)?.id.toString() || '';
    const selectedProvinceId = stateList.find(s => s.name === userData.province)?.id.toString() || '';
    const selectedCityId = cityList.find(c => c.name === userData.city)?.id.toString() || '';
    form.reset({
      fullName: userData.fullName || userData.name || '',
      street: userData.street || '',
      streetNumber: userData.streetNumber || '',
      department: userData.department || '',
      postalCode: userData.postalCode || '',
      phone: userData.phone || '',
      age: userData.age || '',
      maritalStatus: userData.maritalStatus || '',
      preferences: userData.preferences || '',
      photoURL: userData.photoURL || '',
      country: selectedCountryId,
      province: selectedProvinceId,
      city: selectedCityId,
    });
  }, []);

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!user) return;
      
      let userCountry: Country | undefined;
      let userState: State | undefined;
      let userCity: City | undefined;
      
      setIsLoadingCountries(true);
      const countriesResult = await getCountries();
      let currentCountries: Country[] = [];
      if (countriesResult.success && countriesResult.data) {
        currentCountries = countriesResult.data;
        setCountries(currentCountries);
        userCountry = currentCountries.find(c => c.name === user.country);
        if (userCountry) {
          form.setValue('country', userCountry.id.toString());
        }
      } else {
        toast({ variant: 'destructive', title: 'Error', description: countriesResult.error || 'Could not load countries.' });
        setIsLoadingCountries(false);
        return;
      }
      setIsLoadingCountries(false);

      if (!userCountry) {
        resetFormWithUserData(user, currentCountries, [], []);
        return;
      }

      setIsLoadingStates(true);
      const statesResult = await getStates(userCountry.id.toString());
      let currentStates: State[] = [];
      if (statesResult.success && statesResult.data) {
        currentStates = statesResult.data;
        setStates(currentStates);
        userState = currentStates.find(s => s.name === user.province);
        if (userState) {
          form.setValue('province', userState.id.toString());
        }
      } else {
        toast({ variant: 'destructive', title: 'Error', description: statesResult.error || 'Could not load states.' });
        setIsLoadingStates(false);
        resetFormWithUserData(user, currentCountries, [], []);
        return;
      }
      setIsLoadingStates(false);

      if (!userState) {
        resetFormWithUserData(user, currentCountries, currentStates, []);
        return;
      }
      
      setIsLoadingCities(true);
      const citiesResult = await getCities(userState.id.toString());
      let currentCities: City[] = [];
      if (citiesResult.success && citiesResult.data) {
        currentCities = citiesResult.data;
        setCities(currentCities);
        userCity = currentCities.find(c => c.name === user.city);
        if (userCity) {
          form.setValue('city', userCity.id.toString());
        }
      } else {
        toast({ variant: 'destructive', title: 'Error', description: citiesResult.error || 'Could not load cities.' });
      }
      setIsLoadingCities(false);
      resetFormWithUserData(user, currentCountries, currentStates, currentCities);
    };

    fetchInitialData();
  }, [user, resetFormWithUserData]);

  const watchedCountryId = form.watch('country');
  const watchedStateId = form.watch('province');

  useEffect(() => {
    const fetchStates = async () => {
      if (watchedCountryId) {
        setIsLoadingStates(true);
        setStates([]);
        setCities([]);
        form.setValue('province', '');
        form.setValue('city', '');
        const result = await getStates(watchedCountryId);
        if (result.success && result.data) {
          console.log("States data received:", result.data);
          setStates(result.data);
        } else {
          toast({ variant: 'destructive', title: 'Error', description: result.error || 'Could not load states.' });
        }
        setIsLoadingStates(false);
      }
    };
    fetchStates();
  }, [watchedCountryId]);

  useEffect(() => {
    const fetchCities = async () => {
      if (watchedStateId) {
        setIsLoadingCities(true);
        setCities([]);
        form.setValue('city', '');
        const result = await getCities(watchedStateId);
        if (result.success && result.data) {
          setCities(result.data);
        } else {
          toast({ variant: 'destructive', title: 'Error', description: result.error || 'Could not load cities.' });
        }
        setIsLoadingCities(false);
      }
    };
    fetchCities();
  }, [watchedStateId]);

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (file.size > 2 * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: t('profile.uploadErrorTitle'),
        description: t('profile.fileSizeError'),
      });
      return;
    }
    
    setIsUploading(true);
    try {
      const base64data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
      });
      
      const result = await uploadAvatar(user.uid, base64data);

      if (result.success && result.url) {
        form.setValue('photoURL', result.url, { shouldDirty: true, shouldValidate: true });
        toast({
          title: t('profile.uploadSuccessTitle'),
          description: t('profile.uploadSuccessDescription'),
        });
      } else {
        toast({
          variant: 'destructive',
          title: t('profile.uploadErrorTitle'),
          description: result.error,
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: t('profile.uploadErrorTitle'),
        description: 'An unknown error occurred during upload.',
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  async function onSubmit(data: ProfileFormValues) {
    if (!user) {
      toast({ variant: 'destructive', title: t('profile.notAuthenticated') });
      return;
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      
      const selectedCountry = countries.find(c => String(c.id) === data.country);
      const selectedState = states.find(s => String(s.id) === data.province);
      const selectedCity = cities.find(c => String(c.id) === data.city);
      
      const updatedData: Partial<User> = {
        fullName: data.fullName,
        street: data.street,
        streetNumber: data.streetNumber,
        department: data.department,
        city: selectedCity?.name,
        province: selectedState?.name,
        postalCode: data.postalCode,
        country: selectedCountry?.name,
        phone: data.phone,
        age: data.age ? Number(data.age) : undefined,
        maritalStatus: data.maritalStatus || undefined,
        preferences: data.preferences,
        name: data.fullName || user.name,
        photoURL: data.photoURL,
      };

      Object.keys(updatedData).forEach(key => {
        const typedKey = key as keyof typeof updatedData;
        if (updatedData[typedKey] === undefined || updatedData[typedKey] === null || updatedData[typedKey] === '') {
          delete updatedData[typedKey];
        }
      });

      await updateDoc(userRef, { ...updatedData });
      
      setUser(prevUser => prevUser ? { ...prevUser, ...updatedData } : null);

      toast({
        title: t('profile.updateSuccessTitle'),
        description: t('profile.updateSuccessDescription'),
      });
      form.reset(form.getValues());
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        variant: 'destructive',
        title: t('profile.updateErrorTitle'),
        description: (error as Error).message,
      });
    }
  }
  
  if (isLoading) {
    return <div className="container mx-auto px-4 py-8 flex items-center justify-center"><p>{t('profile.loading')}</p></div>;
  }
  
  const watchedPhotoUrl = form.watch('photoURL');

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">{t('profile.title')}</CardTitle>
          <CardDescription>{t('profile.description')}</CardDescription>
        </CardHeader>
        <CardContent>
           <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={watchedPhotoUrl || undefined} alt={user?.name || ''} key={watchedPhotoUrl} />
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
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <FormField
                  control={form.control}
                  name="street"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>{t('profile.streetLabel')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('profile.streetPlaceholder')} {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="streetNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.streetNumberLabel')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('profile.streetNumberPlaceholder')} {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.departmentLabel')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('profile.departmentPlaceholder')} {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.countryLabel')}</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={isLoadingCountries}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingCountries ? 'Loading...' : t('profile.countryPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {countries.map((country) => (
                            <SelectItem key={country.id} value={String(country.id)}>
                              {country.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="province"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.provinceLabel')}</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={!watchedCountryId || isLoadingStates}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingStates ? 'Loading...' : t('profile.provincePlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {states.map((state) => (
                            <SelectItem key={state.id} value={String(state.id)}>
                              {state.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.cityLabel')}</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value} 
                        disabled={!watchedStateId || isLoadingCities}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingCities ? 'Loading...' : t('profile.cityPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {cities.map((city) => (
                            <SelectItem key={city.id} value={String(city.id)}>
                              {city.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FormField
                  control={form.control}
                  name="postalCode"
                  render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.postalCodeLabel')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('profile.postalCodePlaceholder')} {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.phoneLabel')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('profile.phonePlaceholder')} {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                  )}
                />
              </div>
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
