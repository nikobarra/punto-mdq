
'use server';

// IMPORTANT: This file should be used with a temporary UI for seeding.
// It requires an admin-initialized Firebase app to create users in Auth and write to Firestore.
// This is NOT suitable for a production client-facing app directly.

import { getAuth } from 'firebase-admin/auth';
import { getFirestore, GeoPoint } from 'firebase-admin/firestore';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { credential } from 'firebase-admin';
import { seedUsers, seedExperiences, SeedExperience } from './seed-data';

// A helper to initialize the admin app singleton
function initializeAdminApp(): App {
  const a = getApps();
  if (a.length > 0) {
    return a[0];
  }

  const serviceAccount = {
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
    // The key is expected to be a base64 encoded string in the environment variable to avoid newline issues.
    privateKey: Buffer.from(process.env.FIREBASE_PRIVATE_KEY_B64!, 'base64').toString('utf8'),
  };

  return initializeApp({
    credential: credential.cert(serviceAccount),
    databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`
  });
}

async function seedUserAndGetId(auth: any, db: any, userData: any): Promise<string> {
    let userRecord;
    try {
        userRecord = await auth.getUserByEmail(userData.email);
    } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
        userRecord = await auth.createUser({
            email: userData.email,
            emailVerified: true,
            password: 'password', // Generic password
            displayName: userData.name,
            photoURL: userData.photoURL,
        });
        } else {
        throw error;
        }
    }
    
    const userDocRef = db.collection('users').doc(userRecord.uid);
    // Set the full data, including email, for consistency
    await userDocRef.set({ ...userData, uid: userRecord.uid }, { merge: true });
    return userRecord.uid;
}


// The server action to be called from the temporary seeding page
export async function seedDatabase() {
  if (!process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY_B64) {
    const message = "Seeding failed: Firebase Admin credentials are not configured. Please set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY_B64 as server-side environment variables.";
    console.error(message);
    return { success: false, message };
  }

  try {
    const adminApp = initializeAdminApp();
    const auth = getAuth(adminApp);
    const db = getFirestore(adminApp);
    
    // Seed Users and store their new UIDs
    const providerUids: { [key: string]: string } = {};
    for (const userData of seedUsers) {
      try {
        const uid = await seedUserAndGetId(auth, db, userData);
        if(userData.type === 'provider') {
            // Store provider emails against their UIDs for experience linking
            providerUids[userData.email] = uid;
        }
      } catch (error) {
         console.error(`Error seeding user ${userData.email}:`, error);
         return { success: false, message: `Error processing ${userData.email}: ${(error as Error).message}` };
      }
    }

    // Seed Experiences
    const batch = db.batch();
    for (const experienceData of seedExperiences) {
      const providerId = providerUids[experienceData.providerEmail];
      if (!providerId) {
        console.warn(`Provider not found for email: ${experienceData.providerEmail}. Skipping experience: ${experienceData.nombre.en}`);
        continue;
      }

      const provider = seedUsers.find(u => u.email === experienceData.providerEmail);

      const experienceDocRef = db.collection('experiences').doc(); // Auto-generate ID
      
      const newExperience = {
        ...experienceData,
        ubicacion: new GeoPoint(experienceData.location.latitude, experienceData.location.longitude),
        providerId: providerId,
        providerName: provider?.name || 'Unknown Provider',
      };
      // remove temporary fields
      delete (newExperience as Partial<SeedExperience>).providerEmail;
      delete (newExperience as Partial<SeedExperience>).location;

      batch.set(experienceDocRef, newExperience);
    }
    await batch.commit();

    const message = `Seeding complete.\n- ${seedUsers.length} users processed.\n- ${seedExperiences.length} experiences created.`;
    console.log(message);
    return { success: true, message };
  } catch (e) {
    const message = `An unexpected error occurred during seeding: ${(e as Error).message}`;
    console.error(message, (e as Error).stack);
    return { success: false, message };
  }
}
