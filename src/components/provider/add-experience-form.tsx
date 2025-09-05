'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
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
} from '../ui/select';
import { useAuth } from '@/hooks/use-auth';
import { collection, addDoc, GeoPoint } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useI18n } from '@/hooks/use-i18n';

const formSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }),
  longDescription: z.string().min(20, { message: "Description must be at least 20 characters." }),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  price: z.coerce.number().min(0),
  category: z.enum(['Adventure', 'Culture', 'Nature', 'Food']),
});

export default function AddExperienceForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t, language } = useI18n();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      longDescription: '',
      latitude: -38.0055, // Default to Mar del Plata
      longitude: -57.5426,
      price: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || user.type !== 'provider') {
      toast({
        variant: 'destructive',
        title: t('providerPage.form.auth_error'),
        description: t('providerPage.form.auth_error_description'),
      });
      return;
    }

    try {
      // Create multilingual objects based on current language
      const titleObject = {
        [language]: values.title,
        [language === 'es' ? 'en' : 'es']: `[${values.title} - translation pending]`,
      };
      
      const descriptionObject = {
        [language]: values.longDescription,
        [language === 'es' ? 'en' : 'es']: `[${values.longDescription} - translation pending]`,
      };


      await addDoc(collection(db, 'experiences'), {
        nombre: titleObject,
        descripcion: descriptionObject,
        imagenes: ['https://picsum.photos/600/400'],
        imageHints: ['new experience'],
        categoria: [values.category],
        ubicacion: new GeoPoint(values.latitude, values.longitude),
        calificacion_promedio: 0,
        providerId: user.uid,
        providerName: user.name,
        price: values.price,
        schedule: { en: "Daily", es: "Diario" },
      });

      toast({
        title: t('providerPage.form.success'),
        description: t('providerPage.form.success_description'),
      });
      form.reset();
    } catch (error) {
      console.error('Error adding document: ', error);
      toast({
        variant: 'destructive',
        title: t('providerPage.form.error'),
        description: t('providerPage.form.error_description'),
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('providerPage.form.title')}</FormLabel>
              <FormControl>
                <Input placeholder={t('providerPage.form.title_placeholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="longDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('providerPage.form.description')}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t('providerPage.form.description_placeholder')}
                  className="min-h-[120px]"
                  {...field}
                />
              </FormControl>
               <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('providerPage.form.latitude')}</FormLabel>
                <FormControl>
                  <Input type="number" step="any" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('providerPage.form.longitude')}</FormLabel>
                <FormControl>
                  <Input type="number" step="any" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('providerPage.form.price')}</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('providerPage.form.category')}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('providerPage.form.category_placeholder')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Adventure">{t('providerPage.form.adventure')}</SelectItem>
                    <SelectItem value="Culture">{t('providerPage.form.culture')}</SelectItem>
                    <SelectItem value="Nature">{t('providerPage.form.nature')}</SelectItem>
                    <SelectItem value="Food">{t('providerPage.form.food')}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>


        <Button type="submit" className="bg-accent hover:bg-accent/90">
          {t('providerPage.addExperienceButton')}
        </Button>
      </form>
    </Form>
  );
}
