
'use server';

import type { Country, State, City } from './types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';


type ApiResponse<T> = {
    success: boolean;
    data?: T;
    error?: string;
}

// Reusable fetch function from Firestore
async function firestoreFetch<T>(collectionName: string, field?: string, value?: string): Promise<ApiResponse<T[]>> {
    try {
        let q;
        if (field && value) {
            q = query(collection(db, collectionName), where(field, "==", value), orderBy("name", "asc"));
        } else {
            q = query(collection(db, collectionName), orderBy("name", "asc"));
        }
        
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
        
        return { success: true, data };

    } catch (error) {
        console.error(`Firestore fetch error for ${collectionName}:`, error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown Firestore error occurred.' };
    }
}


export async function getCountries(): Promise<ApiResponse<Country[]>> {
    return firestoreFetch<Country>('countries');
}

export async function getStates(countryId: string): Promise<ApiResponse<State[]>> {
    return firestoreFetch<State>('states', 'countryId', countryId);
}

export async function getCities(stateId: string): Promise<ApiResponse<City[]>> {
    return firestoreFetch<City>('cities', 'stateId', stateId);
}
