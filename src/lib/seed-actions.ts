
'use server';

// IMPORTANT: This file should be used with a temporary UI for seeding.
// It requires an admin-initialized Firebase app to create users in Auth.
// This is NOT suitable for a production client-facing app directly.
// We are using it here because of the cloud-based development environment limitations.

import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { credential } from 'firebase-admin';
import { seedUsers } from './seed-data';

// A helper to initialize the admin app singleton
function initializeAdminApp(): App {
  const a = getApps();
  if (a.length > 0) {
    return a[0];
  }

  // This is a workaround for the cloud environment.
  // In a real production backend, you would load this from a secure secret manager.
  // The user should be advised to set these environment variables.
  const serviceAccount = {
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
    privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
  };

  return initializeApp({
    credential: credential.cert(serviceAccount),
  });
}

// The server action to be called from the temporary seeding page
export async function seedDatabase() {
  try {
    const adminApp = initializeAdminApp();
    const auth = getAuth(adminApp);
    const db = getFirestore(adminApp);
    let createdCount = 0;
    let updatedCount = 0;

    for (const userData of seedUsers) {
      try {
        let userRecord;
        try {
          userRecord = await auth.getUserByEmail(userData.email);
          updatedCount++;
        } catch (error: any) {
          if (error.code === 'auth/user-not-found') {
            userRecord = await auth.createUser({
              email: userData.email,
              emailVerified: true,
              password: 'password', // Generic password
              displayName: userData.name,
              photoURL: userData.photoURL,
            });
            createdCount++;
          } else {
            throw error;
          }
        }

        const userDocRef = db.collection('users').doc(userRecord.uid);
        // Set the full data, including email, for consistency
        await userDocRef.set({ ...userData, uid: userRecord.uid }, { merge: true });

      } catch (error) {
        console.error(`Error seeding user ${userData.email}:`, error);
        return { success: false, message: `Error processing ${userData.email}: ${(error as Error).message}` };
      }
    }
    const message = `Seeding complete. Created: ${createdCount} users, Updated: ${updatedCount} users.`;
    console.log(message);
    return { success: true, message };
  } catch (e) {
    const message = `An unexpected error occurred during seeding: ${(e as Error).message}`;
    console.error(message);
    return { success: false, message };
  }
}
