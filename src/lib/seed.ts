
import admin from 'firebase-admin';
import { User } from './types';

// IMPORTANT: Before running this script, you must download a service account key
// from your Firebase project settings and save it as `service-account.json` in the root
// of this project. This file is included in .gitignore to prevent it from being
// committed to source control.

// eslint-disable-next-line @typescript-eslint/no-var-requires
const serviceAccount = require('../../service-account.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
const auth = admin.auth();

const usersToSeed: Omit<User, 'uid'>[] = [
  {
    type: 'tourist',
    name: 'CARLOS GOMEZ',
    fullName: 'CARLOS GOMEZ',
    email: 'carlos.gomez@example.com',
    photoURL: 'https://picsum.photos/seed/carlos/200/200',
    age: 34,
    maritalStatus: 'married',
    phone: '5492235550101',
    street: 'AVENIDA COLON',
    streetNumber: '1500',
    department: '5 A',
    city: 'MAR DEL PLATA',
    province: 'BUENOS AIRES',
    postalCode: 'B7600',
    country: 'ARGENTINA',
    preferences:
      'Busco aventuras al aire libre y buena comida. Me encanta el surf y probar platos locales de mariscos.',
  },
  {
    type: 'tourist',
    name: 'ANA FERNANDEZ',
    fullName: 'ANA FERNANDEZ',
    email: 'ana.fernandez@example.com',
    photoURL: 'https://picsum.photos/seed/ana/200/200',
    age: 28,
    maritalStatus: 'single',
    phone: '549115550102',
    street: 'GUEMES',
    streetNumber: '3210',
    department: '',
    city: 'BUENOS AIRES',
    province: 'BUENOS AIRES',
    postalCode: 'C1425',
    country: 'ARGENTINA',
    preferences:
      'Me interesa la cultura y la historia. Disfruto de los museos, la arquitectura y los paseos tranquilos por la ciudad.',
  },
  {
    type: 'tourist',
    name: 'LAURA SMITH',
    fullName: 'LAURA SMITH',
    email: 'laura.smith@example.com',
    photoURL: 'https://picsum.photos/seed/laura/200/200',
    age: 45,
    maritalStatus: 'married',
    phone: '14155550103',
    street: 'MISSION ST',
    streetNumber: '850',
    department: '',
    city: 'SAN FRANCISCO',
    province: 'CALIFORNIA',
    postalCode: '94103',
    country: 'USA',
    preferences:
      'Traveling with my family, including two teenagers. We are looking for activities that everyone can enjoy, maybe something related to nature and animals.',
  },
  {
    type: 'tourist',
    name: 'PEDRO RODRIGUES',
    fullName: 'PEDRO RODRIGUES',
    email: 'pedro.rodrigues@example.com',
    photoURL: 'https://picsum.photos/seed/pedro/200/200',
    age: 25,
    maritalStatus: 'single',
    phone: '5521999990104',
    street: 'AVENIDA ATLANTICA',
    streetNumber: '1702',
    department: '1001',
    city: 'RIO DE JANEIRO',
    province: 'RIO DE JANEIRO',
    postalCode: '22021001',
    country: 'BRASIL',
    preferences:
      'Viajo solo y busco relajarme. Me gustan las playas, los buenos paisajes para sacar fotos y la música tranquila.',
  },
  {
    type: 'tourist',
    name: 'SOFIA LOPEZ',
    fullName: 'SOFIA LOPEZ',
    email: 'sofia.lopez@example.com',
    photoURL: 'https://picsum.photos/seed/sofia/200/200',
    age: 31,
    maritalStatus: 'other',
    phone: '34915550105',
    street: 'GRAN VIA',
    streetNumber: '28',
    department: '4 IZQ',
    city: 'MADRID',
    province: 'MADRID',
    postalCode: '28013',
    country: 'ESPAÑA',
    preferences:
      'Me encanta el arte y la gastronomía. Quiero probar los mejores restaurantes de la ciudad y visitar galerías de arte locales.',
  },
];


const seedDatabase = async () => {
  console.log('Starting to seed the database...');

  for (const userData of usersToSeed) {
    try {
      // Check if user already exists in Auth
      let userRecord;
      try {
        userRecord = await auth.getUserByEmail(userData.email);
        console.log(`User ${userData.email} already exists in Auth. Updating Firestore document.`);
      } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
          // User does not exist, create them
          console.log(`Creating user ${userData.email} in Auth...`);
          userRecord = await auth.createUser({
            email: userData.email,
            emailVerified: true,
            password: 'password', // Generic password for all seeded users
            displayName: userData.name,
            photoURL: userData.photoURL,
          });
          console.log(`User ${userData.email} created successfully.`);
        } else {
          throw error; // Re-throw other auth errors
        }
      }

      // Create or update user document in Firestore
      const userDocRef = db.collection('users').doc(userRecord.uid);
      const { email, ...firestoreData } = userData; // email is already in Auth, no need to store it redundantly

       console.log(`Creating/updating Firestore document for UID: ${userRecord.uid}`);
       await userDocRef.set({ ...firestoreData, email: userData.email }, { merge: true });
       console.log(`Firestore document for ${userData.email} handled successfully.`);

    } catch (error) {
      console.error(`Error seeding user ${userData.email}:`, error);
    }
  }

  console.log('Database seeding finished.');
  process.exit(0);
};

seedDatabase().catch((error) => {
    console.error('Unhandled error during seeding:', error);
    process.exit(1);
});
