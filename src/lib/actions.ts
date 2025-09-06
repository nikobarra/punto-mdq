'use server';

import { personalizedActivityRecommendations } from '@/ai/flows/personalized-activity-recommendations';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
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
    const activitiesData = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Experience));
    
    const availableActivities = activitiesData
      .map(
        (act) =>
          `Title: ${act.nombre.en}, Category: ${act.categoria.join(', ')}, Description: ${act.descripcion.en}`
      )
      .join('\n');

    const result = await personalizedActivityRecommendations({
      userPreferences,
      pastBehavior,
      availableActivities,
    });

    // This is where we would log the event to an analytics service.
    // For this example, we'll log it to the console.
    // In a production environment, this log can be ingested by a service like Google Analytics for Firebase.
    console.log(`[Analytics Event] Name: recomendacion_categoria, Parameters: { categories: "${result.categories.join(',')}" }`);

    return { recommendations: result.recommendations, categories: result.categories };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get recommendations. Please try again.' };
  }
}
