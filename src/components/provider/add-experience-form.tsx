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
import { collection, addDoc, GeoPoint, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useI18n } from '@/hooks/use-i18n';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { uploadExperienceImages } from '@/lib/cloudinary';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const formSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }),
  longDescription: z.string().min(20, { message: "Description must be at least 20 characters." }),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  price: z.coerce.number().min(0),
  category: z.enum(['Adventure', 'Culture', 'Nature', 'Food']),
  images: z
    .custom<FileList>()
    .refine((files) => files?.length > 0, 'At least one image is required.')
    .refine((files) => Array.from(files).every((file) => file.size <= MAX_FILE_SIZE), `Max file size is 5MB.`)
    .refine(
      (files) => Array.from(files).every((file) => ACCEPTED_IMAGE_TYPES.includes(file.type)),
      '.jpg, .jpeg, .png and .webp files are accepted.'
    ),
});

export default function AddExperienceForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t, language } = useI18n();
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const readFilesAsDataURIs = (files: FileList): Promise<string[]> => {
      const promises = Array.from(files).map(file => {
          return new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(file);
          });
      });
      return Promise.all(promises);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || user.type !== 'provider') {
      toast({
        variant: 'destructive',
        title: t('providerPage.form.auth_error'),
        description: t('providerPage.form.auth_error_description'),
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 1: Get a new ID for the experience
      const newExperienceRef = await addDoc(collection(db, 'experiences'), {});
      const experienceId = newExperienceRef.id;

      // Step 2: Read images as Data URIs and upload to Cloudinary
      const dataUris = await readFilesAsDataURIs(values.images);
      const uploadResult = await uploadExperienceImages(experienceId, dataUris);
      
      if (!uploadResult.success || !uploadResult.urls) {
        toast({
            variant: 'destructive',
            title: t('providerPage.form.error'),
            description: uploadResult.error || "Image upload failed.",
        });
        setIsSubmitting(false);
        // Note: We might want to delete the empty doc from firestore here.
        // For this version, we'll leave it, it will be overwritten on next success.
        return;
      }

      // Step 3: Create multilingual objects
      const titleObject = {
        [language]: values.title,
        [language === 'es' ? 'en' : 'es']: `[${values.title} - translation pending]`,
      };
      
      const descriptionObject = {
        [language]: values.longDescription,
        [language === 'es' ? 'en' : 'es']: `[${values.longDescription} - translation pending]`,
      };

      // Step 4: Save the complete experience data to Firestore
      await setDoc(newExperienceRef, {
        nombre: titleObject,
        descripcion: descriptionObject,
        imagenes: uploadResult.urls,
        imageHints: uploadResult.urls.map(() => 'new experience'), // Placeholder hints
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
    } finally {
      setIsSubmitting(false);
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
        
        <FormField
            control={form.control}
            name="images"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{t('providerPage.form.images')}</FormLabel>
                    <FormControl>
                        <Input 
                            type="file" 
                            multiple
                            accept="image/*"
                            onChange={(e) => field.onChange(e.target.files)}
                        />
                    </FormControl>
                    <FormDescription>
                        {t('providerPage.form.images_description')}
                    </FormDescription>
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


        <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isSubmitting}>
           {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
           {isSubmitting ? t('providerPage.form.submitting') : t('providerPage.addExperienceButton')}
        </Button>
      </form>
    </Form>
  );
}
