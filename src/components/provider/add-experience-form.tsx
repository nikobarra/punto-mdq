
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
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
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { uploadExperienceImages } from '@/lib/cloudinary';
import { Checkbox } from '../ui/checkbox';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

const scheduleSchema = z.object({
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)"),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)"),
  days: z.array(z.string()).refine(value => value.length > 0, {
    message: 'You must select at least one day.',
  }),
});


const formSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }),
  longDescription: z.string().min(20, { message: "Description must be at least 20 characters." }),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  price: z.coerce.number().min(0),
  category: z.enum(['Adventure', 'Culture', 'Nature', 'Food']),
  schedule: z.array(scheduleSchema).min(1, { message: "At least one schedule slot is required."}),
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
      schedule: [{ startTime: '09:00', endTime: '12:00', days: [] }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "schedule"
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
        schedule: values.schedule,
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
        
        <div>
          <FormLabel>Schedule</FormLabel>
           <FormDescription className="mb-4">
              Define the time slots and days your experience is available.
            </FormDescription>
          <div className="space-y-4">
            {fields.map((item, index) => (
              <div key={item.id} className="flex flex-col gap-4 rounded-md border p-4">
                 <div className="flex justify-between items-start">
                    <h4 className="font-medium">Time Slot #{index + 1}</h4>
                     {fields.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <FormField
                    control={form.control}
                    name={`schedule.${index}.startTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`schedule.${index}.endTime`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                 <FormField
                  control={form.control}
                  name={`schedule.${index}.days`}
                  render={() => (
                    <FormItem>
                      <FormLabel>Repeats on</FormLabel>
                      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
                        {weekDays.map((day) => (
                          <FormField
                            key={day}
                            control={form.control}
                            name={`schedule.${index}.days`}
                            render={({ field }) => {
                              return (
                                <FormItem
                                  key={day}
                                  className="flex flex-row items-start space-x-3 space-y-0"
                                >
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(day)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...(field.value || []), day])
                                          : field.onChange(
                                              field.value?.filter(
                                                (value) => value !== day
                                              )
                                            )
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal capitalize">
                                    {day.substring(0,3)}
                                  </FormLabel>
                                </FormItem>
                              )
                            }}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ startTime: '14:00', endTime: '17:00', days: [] })}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add another time slot
            </Button>
          </div>
           <FormMessage>{form.formState.errors.schedule?.message}</FormMessage>
        </div>


        <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isSubmitting}>
           {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
           {isSubmitting ? t('providerPage.form.submitting') : t('providerPage.addExperienceButton')}
        </Button>
      </form>
    </Form>
  );
}
