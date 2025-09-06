
'use server';

import type { Country, State, City } from './types';

const BASE_URL = 'https://csc.sidsworld.co.in/api';

type ApiResponse<T> = {
    success: boolean;
    data?: T;
    error?: string;
}

// Reusable fetch function
async function apiFetch<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
        const response = await fetch(`${BASE_URL}/${endpoint}`, {
             headers: {
                'Accept': 'application/json'
            },
            // Using a long cache time as this data doesn't change often
            next: { revalidate: 60 * 60 * 24 } // 24 hours
        });

        if (!response.ok) {
             const errorText = await response.text();
             console.error(`API Error for ${endpoint}: ${response.status} ${errorText}`);
             return { success: false, error: `Failed to fetch data from ${endpoint}. Status: ${response.status}` };
        }
        
        try {
            const data = await response.json();
            return { success: true, data: data as T };
        } catch (jsonError) {
             console.error(`JSON Parsing Error for ${endpoint}:`, jsonError);
             return { success: false, error: 'Failed to parse server response.' };
        }

    } catch (error) {
        console.error(`Network or parsing error for ${endpoint}:`, error);
        return { success: false, error: error instanceof Error ? error.message : 'An unknown network error occurred.' };
    }
}


export async function getCountries(): Promise<ApiResponse<Country[]>> {
    return apiFetch<Country[]>('countries');
}

export async function getStates(countryId: string): Promise<ApiResponse<State[]>> {
    return apiFetch<State[]>(`states/${countryId}`);
}

export async function getCities(stateId: string): Promise<ApiResponse<City[]>> {
    return apiFetch<City[]>(`cities/${stateId}`);
}
