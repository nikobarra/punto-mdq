
'use server';

import { personalizedActivityRecommendations } from '@/ai/flows/personalized-activity-recommendations';
import { db } from '@/lib/firebase';
import { collection, getDocs, GeoPoint, addDoc, serverTimestamp, query, where, doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Experience, Booking, BookingWithExperience } from './types';
import { getAuth } from '@/lib/firebase-server'; // Use server-side auth
import { revalidatePath } from 'next/cache';


export async function getRecommendations(formData: FormData) {
  try {
    const userPreferences = formData.get('preferences') as string;

    if (!userPreferences) {
      return { error: 'Preferences are required.' };
    }

    // For the demo, past behavior is hardcoded. In a real app, this would come from user data.
    const pastBehavior = 'User has previously enjoyed beach activities and cultural tours.';

    const querySnapshot = await getDocs(collection(db, 'experiences'));
    const allActivities: Experience[] = [];
    querySnapshot.forEach(doc => {
      const data = doc.data();
      const ubicacion = data.ubicacion as GeoPoint;
      allActivities.push({
          id: doc.id,
          ...data,
          ubicacion: {
              latitude: ubicacion.latitude,
              longitude: ubicacion.longitude,
          },
          schedule: Array.isArray(data.schedule) ? data.schedule : [],
      } as Experience);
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

    console.log(`[Analytics Event] Name: recomendacion_categoria, Parameters: { categories: "${result.categories.join(',')}" }`);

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

export async function createBooking(formData: FormData) {
    try {
        const { currentUser } = await getAuth();
        if (!currentUser) {
            return { success: false, error: 'User not authenticated' };
        }
        
        const bookingData = {
            experienceId: formData.get('experienceId') as string,
            experienceName: formData.get('experienceName') as string,
            providerId: formData.get('providerId') as string,
            userId: currentUser.uid,
            userName: currentUser.name || 'Unknown User',
            bookingDate: formData.get('bookingDate') as string,
            sessionTime: formData.get('sessionTime') as string,
            pax: Number(formData.get('pax')),
            totalPrice: Number(formData.get('totalPrice')),
            createdAt: serverTimestamp(),
            status: 'pending',
        };

        if (!bookingData.experienceId || !bookingData.bookingDate || !bookingData.sessionTime || !bookingData.pax) {
             return { success: false, error: 'Missing required booking information.' };
        }

        const docRef = await addDoc(collection(db, "bookings"), bookingData);

        return { success: true, bookingId: docRef.id };

    } catch (error) {
        console.error("Booking creation failed: ", error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'An unknown error occurred' };
    }
}


export async function getExperiencesForProvider() {
    try {
        const { currentUser } = await getAuth();
        if (!currentUser) throw new Error('User not authenticated');
        if (currentUser.customClaims?.type !== 'provider') throw new Error('User is not a provider');
        
        const q = query(collection(db, "experiences"), where("providerId", "==", currentUser.uid));
        const querySnapshot = await getDocs(q);

        const experiences: Experience[] = [];
        querySnapshot.forEach(doc => {
            const data = doc.data();
            const ubicacion = data.ubicacion as GeoPoint;
            experiences.push({
                id: doc.id,
                ...data,
                ubicacion: {
                    latitude: ubicacion.latitude,
                    longitude: ubicacion.longitude,
                },
                schedule: Array.isArray(data.schedule) ? data.schedule : [],
            } as Experience)
        });

        return { success: true, data: experiences };

    } catch (error) {
        console.error("Failed to fetch provider experiences:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}

export async function getBookingsForProvider() {
    try {
        const { currentUser } = await getAuth();
        if (!currentUser) throw new Error('User not authenticated');
        if (currentUser.customClaims?.type !== 'provider') throw new Error('User is not a provider');

        const q = query(collection(db, "bookings"), where("providerId", "==", currentUser.uid));
        const querySnapshot = await getDocs(q);

        const bookings: BookingWithExperience[] = [];
        querySnapshot.forEach(doc => {
            bookings.push({ id: doc.id, ...doc.data() } as Booking);
        });
        
        bookings.sort((a, b) => (b.createdAt.toMillis() - a.createdAt.toMillis()));

        return { success: true, data: bookings };

    } catch (error) {
        console.error("Failed to fetch provider bookings:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}

export async function updateBookingStatus(bookingId: string, status: 'confirmed' | 'cancelled') {
    try {
        const { currentUser } = await getAuth();
        if (!currentUser) throw new Error('User not authenticated');
        
        const bookingRef = doc(db, "bookings", bookingId);
        const bookingDoc = await getDoc(bookingRef);

        if (!bookingDoc.exists() || bookingDoc.data().providerId !== currentUser.uid) {
            throw new Error("Booking not found or permission denied.");
        }

        await updateDoc(bookingRef, { status });
        revalidatePath('/provider');
        return { success: true };
    } catch (error) {
        console.error("Failed to update booking status:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}

export async function deleteExperience(experienceId: string) {
    try {
        const { currentUser } = await getAuth();
        if (!currentUser) throw new Error('User not authenticated');

        const expRef = doc(db, "experiences", experienceId);
        const expDoc = await getDoc(expRef);

        if (!expDoc.exists() || expDoc.data().providerId !== currentUser.uid) {
            throw new Error("Experience not found or permission denied.");
        }

        // Optional: Check for active bookings before deleting
        const bookingsQuery = query(collection(db, 'bookings'), where('experienceId', '==', experienceId), where('status', 'in', ['pending', 'confirmed']));
        const activeBookings = await getDocs(bookingsQuery);
        if (!activeBookings.isEmpty) {
            throw new Error("Cannot delete experience with active bookings.");
        }

        await deleteDoc(expRef);
        revalidatePath('/provider');
        return { success: true };
    } catch (error) {
        console.error("Failed to delete experience:", error);
        return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
}
