'use server';

import { personalizedActivityRecommendations } from '@/ai/flows/personalized-activity-recommendations';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Experience } from './types';
import {v2 as cloudinary} from 'cloudinary';

cloudinary.config({ 
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});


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

    return { recommendations: result.recommendations };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get recommendations. Please try again.' };
  }
}

export async function uploadAvatar(userId: string, dataUri: string) {
  try {
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'avatars',
      public_id: userId,
      overwrite: true,
      transformation: [
        {width: 200, height: 200, crop: 'fill', gravity: 'face'}
      ]
    });
    return { success: true, url: result.secure_url };
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    return { success: false, error: 'Failed to upload image.' };
  }
}
