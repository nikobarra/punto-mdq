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
  title_es: z.string().min(2),
  title_en: z.string().min(2),
  longDescription_es: z.string().min(20),
  longDescription_en: z.string().min(20),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  price: z.coerce.number().min(0),
  category: z.enum(['Adventure', 'Culture', 'Nature', 'Food']),
});

export default function AddExperienceForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useI18n();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title_es: '',
      title_en: '',
      longDescription_es: '',
      longDescription_en: '',
      latitude: -38.0055, // Default to Mar del Plata
      longitude: -57.5426,
      price: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || user.type !== 'provider') {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be a logged-in provider to add an experience.',
      });
      return;
    }

    try {
      await addDoc(collection(db, 'experiences'), {
        nombre: {
          es: values.title_es,
          en: values.title_en,
        },
        descripcion: {
          es: values.longDescription_es,
          en: values.longDescription_en,
        },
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
        title: 'Experience Added!',
        description: 'Your new activity is now live on the marketplace.',
      });
      form.reset();
    } catch (error) {
      console.error('Error adding document: ', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'There was a problem adding your experience.',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
              control={form.control}
              name="title_es"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activity Title (Spanish)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Aventura Costera en Kayak" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="title_en"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activity Title (English)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Coastal Kayaking Adventure" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>

        <FormField
          control={form.control}
          name="longDescription_es"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Description (Spanish)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Cuenta a los clientes todo sobre la experiencia."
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
          name="longDescription_en"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Description (English)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell potential customers all about the experience."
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
                <FormLabel>Latitude</FormLabel>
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
                <FormLabel>Longitude</FormLabel>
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
                <FormLabel>Price (USD)</FormLabel>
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
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Adventure">Adventure</SelectItem>
                    <SelectItem value="Culture">Culture</SelectItem>
                    <SelectItem value="Nature">Nature</SelectItem>
                    <SelectItem value="Food">Food</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>


        <Button type="submit" className="bg-accent hover:bg-accent/90">
          Add Experience
        </Button>
      </form>
    </Form>
  );
}
