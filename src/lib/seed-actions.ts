'use server';
import { db } from '@/lib/firebase';
import { collection, writeBatch, getDocs, doc, setDoc, addDoc } from "firebase/firestore";
import { seedExperiences, seedProviders, seedUsers } from './seed-data';

// This function now uses the client SDK via a Server Action.
// It no longer creates Auth users, but populates Firestore collections.
// You must manually create the corresponding users in Firebase Auth Console.
export async function seedDatabase() {
  try {
    const batch = writeBatch(db);

    // Clear existing experiences
    const experiencesSnapshot = await getDocs(collection(db, 'experiences'));
    if (!experiencesSnapshot.isEmpty) {
        experiencesSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        console.log(`Successfully marked ${experiencesSnapshot.size} experiences for deletion.`);
    }

    // Clear existing users (profiles)
    const usersSnapshot = await getDocs(collection(db, 'users'));
    if (!usersSnapshot.isEmpty) {
        usersSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        console.log(`Successfully marked ${usersSnapshot.size} user profiles for deletion.`);
    }
    
    // Seed new user profiles (tourists)
    for (const userData of seedUsers) {
      const { uid, ...profileData } = userData;
      const userRef = doc(db, 'users', uid);
      batch.set(userRef, profileData);
    }
    console.log(`Successfully marked ${seedUsers.length} tourist profiles for creation.`);

     // Seed new user profiles (providers)
    for (const providerData of seedProviders) {
        const { uid, ...profileData } = providerData;
        const providerRef = doc(db, 'users', uid);
        batch.set(providerRef, profileData);
    }
    console.log(`Successfully marked ${seedProviders.length} provider profiles for creation.`);

    // Seed new experiences
    for (const experienceData of seedExperiences) {
        // Firestore client-side SDK needs doc() with collection path for auto-ID
        const newExperienceRef = doc(collection(db, 'experiences'));
        batch.set(newExperienceRef, experienceData);
    }
    console.log(`Successfully marked ${seedExperiences.length} experiences for creation.`);

    // Commit the batch
    await batch.commit();

    return { message: `Database seeded successfully with ${seedUsers.length + seedProviders.length} user profiles and ${seedExperiences.length} experiences.` };
  } catch (error: any) {
    console.error('Error during seeding:', error);
    return { error: 'An unexpected error occurred during seeding: ' + error.message };
  }
}
