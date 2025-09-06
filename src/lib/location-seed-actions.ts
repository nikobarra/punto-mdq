
'use server';

import { db } from '@/lib/firebase';
import { collection, writeBatch, getDocs, doc } from "firebase/firestore";
import countries from './seed-data/countries.json';
import states from './seed-data/states.json';
import cities from './seed-data/cities.json';
import type { Country, State, City } from './types';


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

        console.log("Seeding countries from local JSON...");
        const allCountries: Country[] = countries as Country[];
        allCountries.forEach(country => {
            const countryRef = doc(db, 'countries', String(country.id));
            batch.set(countryRef, { name: country.name, iso2: country.iso2 });
        });

        console.log("Seeding states from local JSON...");
        const allStates: State[] = states as State[];
         allStates.forEach(state => {
            const stateRef = doc(db, 'states', String(state.id));
            batch.set(stateRef, { name: state.name, iso2: state.iso2, countryId: String(state.countryId) });
        });


        console.log("Seeding cities from local JSON...");
        const allCities: City[] = cities as City[];
        allCities.forEach(city => {
            const cityRef = doc(db, 'cities', String(city.id));
            batch.set(cityRef, { name: city.name, stateId: String(city.stateId), countryId: String(city.countryId) });
        });

        console.log("Committing batch...");
        await batch.commit();

        const message = `Successfully seeded ${allCountries.length} countries, ${allStates.length} states, and ${allCities.length} cities from local files.`;
        console.log(message);
        return { success: true, message };

    } catch (error) {
        console.error('Error during location seeding:', error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.' };
    }
}
