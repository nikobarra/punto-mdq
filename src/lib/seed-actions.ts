'use server';
import { initializeApp, getApps, App, cert, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { serviceAccount } from './service-account';
import { seedExperiences, seedProviders, seedUsers } from './seed-data';

let app: App;

if (!getApps().length) {
  if (serviceAccount.project_id && serviceAccount.client_email && serviceAccount.private_key) {
    app = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    console.log('Firebase Admin SDK service account credentials not found. Skipping initialization.');
  }
} else {
  app = getApps()[0];
}


export async function seedDatabase() {
   if (!app) {
    return {
      error:
        'Firebase Admin SDK not initialized. Please ensure your service account environment variables (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY_B64) are set correctly.',
    };
  }

  const auth = getAuth(app);
  const db = getFirestore(app);
  
  try {
    // Clear existing users
    const listUsersResult = await auth.listUsers(1000);
    const uidsToDelete = listUsersResult.users.map((u) => u.uid);
    if (uidsToDelete.length > 0) {
      await auth.deleteUsers(uidsToDelete);
    }
    console.log(`Successfully deleted ${uidsToDelete.length} users.`);

    // Clear existing experiences
    const experiencesSnapshot = await db.collection('experiences').get();
    if (!experiencesSnapshot.isEmpty) {
        const batch = db.batch();
        experiencesSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`Successfully deleted ${experiencesSnapshot.size} experiences.`);
    }

    // Clear existing providers from users collection
    const providersSnapshot = await db.collection('users').where('type', '==', 'provider').get();
     if (!providersSnapshot.isEmpty) {
        const batch = db.batch();
        providersSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`Successfully deleted ${providersSnapshot.size} provider user profiles.`);
    }
     // Clear existing tourists from users collection
    const touristsSnapshot = await db.collection('users').where('type', '==', 'tourist').get();
     if (!touristsSnapshot.isEmpty) {
        const batch = db.batch();
        touristsSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`Successfully deleted ${touristsSnapshot.size} tourist user profiles.`);
    }


    // Seed new users (tourists)
    for (const userData of seedUsers) {
      const { uid, ...profileData } = userData;
      await auth.createUser({
        uid: uid,
        email: profileData.email,
        password: 'password', // generic password
        displayName: profileData.name,
        photoURL: profileData.photoURL
      });
      await db.collection('users').doc(uid).set(profileData);
    }
    console.log(`Successfully seeded ${seedUsers.length} tourist users.`);

     // Seed new users (providers)
    for (const providerData of seedProviders) {
        const { uid, ...profileData } = providerData;
        await auth.createUser({
            uid: uid,
            email: profileData.email,
            password: 'password', // generic password
            displayName: profileData.name,
            photoURL: providerData.photoURL
        });
        await db.collection('users').doc(uid).set(profileData);
    }
    console.log(`Successfully seeded ${seedProviders.length} provider users.`);


    // Seed new experiences
    for (const experienceData of seedExperiences) {
        await db.collection('experiences').add(experienceData);
    }
    console.log(`Successfully seeded ${seedExperiences.length} experiences.`);

    return { message: `Database seeded successfully with ${seedUsers.length + seedProviders.length} users and ${seedExperiences.length} experiences.` };
  } catch (error: any) {
    console.error('Error during seeding:', error);
    return { error: 'An unexpected error occurred during seeding: ' + error.message };
  }
}
