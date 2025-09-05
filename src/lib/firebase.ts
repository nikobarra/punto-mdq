// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  "projectId": "mar-del-plata-explorer",
  "appId": "1:673822378513:web:87351e4c98f53888c9ffb0",
  "storageBucket": "mar-del-plata-explorer.appspot.com",
  "apiKey": "AIzaSyDWlfFE6CoYbTxf8Jpa126BarN-BQEGlHs",
  "authDomain": "mar-del-plata-explorer.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "673822378513"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
