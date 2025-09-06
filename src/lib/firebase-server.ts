
'use server';
// This file is intended for server-side use ONLY.
import { headers } from 'next/headers';
import { initializeApp, getApps, getApp, App, cert } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { serviceAccount } from './service-account';

let app: App;
if (!getApps().length) {
    if (process.env.FIREBASE_PRIVATE_KEY_B64) {
        console.log("Initializing Firebase Admin SDK...");
        const privateKey = Buffer.from(process.env.FIREBASE_PRIVATE_KEY_B64, 'base64').toString('utf8');

        app = initializeApp({
            credential: cert({
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: privateKey,
            })
        });
    } else {
        console.warn("Firebase Admin SDK credentials not found. Some server-side functionality may be disabled.");
    }
} else {
    app = getApp();
}

const adminAuth = getAdminAuth(app);

// This is a helper function to get the current user's claims from the server side.
// It verifies the ID token from the cookies.
export const getAuth = async () => {
    const headerList = headers();
    const cookieHeader = headerList.get('cookie');

    if (!cookieHeader) return { currentUser: null };

    const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = value;
        return acc;
    }, {} as Record<string, string>);

    const token = cookies['firebaseIdToken'];
    
    if (!token) {
        return { currentUser: null };
    }
    
    try {
        if (!app) {
            throw new Error("Firebase Admin SDK not initialized.");
        }
        const decodedToken = await adminAuth.verifyIdToken(token);
        const claims = { 
            uid: decodedToken.uid, 
            email: decodedToken.email,
            name: decodedToken.name,
            customClaims: decodedToken
        };
        return { currentUser: claims };
    } catch(e) {
        console.error("Token verification failed:", e);
        return { currentUser: null };
    }
};

export { app as adminApp, adminAuth };
