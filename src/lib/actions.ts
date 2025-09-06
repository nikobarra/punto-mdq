'use server';

import { personalizedActivityRecommendations } from '@/ai/flows/personalized-activity-recommendations';
import { db } from '@/lib/firebase';
import { collection, getDocs, GeoPoint } from 'firebase/firestore';
import type { Experience } from './types';


export async function getRecommendations(formData: FormData) {
  try {
    const userPreferences = formData.get('preferences') as string;

    if (!userPreferences) {
      return { error: 'Preferences are required.' };
    }

    // For the demo, past behavior is hardcoded. In a real app, this would come from user data.
    const pastBehavior = 'User has previously enjoyed beach activities and cultural tours.';

    const querySnapshot = await getDocs(collection(db, 'experiences'));
    const allActivities = querySnapshot.docs.map(doc => {
      const data = doc.data();
      // Manually convert GeoPoint to a plain object
      const ubicacion = data.ubicacion as GeoPoint;
      return {
        id: doc.id,
        ...data,
        ubicacion: {
          latitude: ubicacion.latitude,
          longitude: ubicacion.longitude,
        },
      } as Experience;
    });
    
    // Create a simplified list for the AI prompt
    const activitiesForPrompt = allActivities.map(act => ({
        id: act.id,
        name: act.nombre.en, // Using english name for consistency
        category: act.categoria.join(', '),
        description: act.descripcion.en.substring(0, 150) + '...', // Keep it brief
    }));
    
    const availableActivities = JSON.stringify(activitiesForPrompt);

    const result = await personalizedActivityRecommendations({
      userPreferences,
      pastBehavior,
      availableActivities,
    });

    // This is where we would log the event to an analytics service.
    // For this example, we'll log it to the console.
    // In a production environment, this log can be ingested by a service like Google Analytics for Firebase.
    console.log(`[Analytics Event] Name: recomendacion_categoria, Parameters: { categories: "${result.categories.join(',')}" }`);

    // Filter the full activities list to get the objects for the recommended IDs
    const recommendedActivities = allActivities.filter(act => 
        result.recommendedActivityIds.includes(act.id)
    );

    return { 
        summary: result.summary, 
        categories: result.categories,
        activities: recommendedActivities,
    };

  } catch (error) {
    console.error(error);
    return { error: 'Failed to get recommendations. Please try again.' };
  }
}
