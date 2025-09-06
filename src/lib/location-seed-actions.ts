
'use server';

import { db } from '@/lib/firebase';
import { collection, writeBatch, getDocs, doc } from "firebase/firestore";

const BASE_URL = 'https://csc.sidsworld.co.in/api';

async function apiFetch(endpoint: string) {
    let response;
    try {
        response = await fetch(`${BASE_URL}/${endpoint}`, {
            headers: { 'Accept': 'application/json' },
        });
        
        if (!response.ok) {
            throw new Error(`Failed to fetch ${endpoint}: ${response.statusText}`);
        }
        
        // Try to parse JSON, but handle cases where the body is not valid JSON (e.g., HTML error page)
        try {
            const data = await response.json();
            if (typeof data === 'object' && !Array.isArray(data) && data.error) {
                 throw new Error(`API error for ${endpoint}: ${data.error}`);
            }
            return data;
        } catch (jsonError) {
             throw new Error(`Failed to parse JSON from ${endpoint}. The API might be down or returning an invalid format.`);
        }

    } catch(error) {
        console.error(`Error in apiFetch for endpoint ${endpoint}:`, error);
        throw error; // Re-throw to be caught by the main seedLocations function
    }
}

async function clearCollection(collectionName: string, batch: FirebaseFirestore.WriteBatch) {
    const snapshot = await getDocs(collection(db, collectionName));
    if (!snapshot.empty) {
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        console.log(`Marked ${snapshot.size} documents in '${collectionName}' for deletion.`);
    }
}

export async function seedLocations() {
    try {
        const batch = writeBatch(db);

        // Clear existing collections first
        await clearCollection('countries', batch);
        await clearCollection('states', batch);
        await clearCollection('cities', batch);

        console.log("Fetching countries...");
        const countries = await apiFetch('countries');
        if (!Array.isArray(countries)) {
            throw new Error("Could not fetch countries, API did not return an array.");
        }

        let countryCount = 0;
        let stateCount = 0;
        let cityCount = 0;

        for (const country of countries) {
            const countryRef = doc(db, 'countries', String(country.id));
            batch.set(countryRef, { name: country.name, iso2: country.iso2 });
            countryCount++;

            console.log(`Fetching states for ${country.name}...`);
            const states = await apiFetch(`states/${country.id}`);
            if (!Array.isArray(states)) {
                 console.warn(`Could not fetch states for ${country.name}, skipping.`);
                 continue;
            }


            for (const state of states) {
                const stateRef = doc(db, 'states', String(state.id));
                batch.set(stateRef, { name: state.name, iso2: state.iso2, countryId: String(country.id) });
                stateCount++;

                console.log(`Fetching cities for ${state.name}...`);
                const cities = await apiFetch(`cities/${state.id}`);
                if (!Array.isArray(cities)) {
                     console.warn(`Could not fetch cities for ${state.name}, skipping.`);
                     continue;
                }

                for (const city of cities) {
                    const cityRef = doc(db, 'cities', String(city.id));
                    batch.set(cityRef, { name: city.name, stateId: String(state.id), countryId: String(country.id) });
                    cityCount++;
                }
            }
        }
        
        console.log("Committing batch...");
        await batch.commit();

        const message = `Successfully seeded ${countryCount} countries, ${stateCount} states, and ${cityCount} cities.`;
        console.log(message);
        return { success: true, message };

    } catch (error) {
        console.error('Error during location seeding:', error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.' };
    }
}
