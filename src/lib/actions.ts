'use server';

import { personalizedActivityRecommendations } from '@/ai/flows/personalized-activity-recommendations';
import { activities } from './data';

export async function getRecommendations(formData: FormData) {
  try {
    const userPreferences = formData.get('preferences') as string;

    if (!userPreferences) {
      return { error: 'Preferences are required.' };
    }

    // For the demo, past behavior is hardcoded. In a real app, this would come from user data.
    const pastBehavior = 'User has previously enjoyed beach activities and cultural tours.';

    const availableActivities = activities
      .map(
        (act) =>
          `Title: ${act.title}, Category: ${act.category}, Description: ${act.shortDescription}`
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
