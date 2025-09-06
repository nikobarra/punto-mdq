"use server";

import { promises as fs } from "fs";
import path from "path";
import { City, Country, State } from "../types";

export async function getCountries(): Promise<{ success: boolean; data?: Country[]; error?: string }> {
  try {
    const filePath = path.join(process.cwd(), "src", "lib", "seed-data", "countries.json");
    const fileContents = await fs.readFile(filePath, "utf8");
    const countries: Country[] = JSON.parse(fileContents);
    return { success: true, data: countries };
  } catch (error) {
    return { success: false, error: "Failed to load countries." };
  }
}

export async function getStates(countryId: string): Promise<{ success: boolean; data?: State[]; error?: string }> {
  try {
    const filePath = path.join(process.cwd(), "src", "lib", "seed-data", "states.json");
    const fileContents = await fs.readFile(filePath, "utf8");
    const states: State[] = JSON.parse(fileContents);
    const filteredStates = states.filter(state => String(state.country_id) === countryId);
    return { success: true, data: filteredStates };
  } catch (error) {
    return { success: false, error: "Failed to load states." };
  }
}

export async function getCities(stateId: string): Promise<{ success: boolean; data?: City[]; error?: string }> {
  try {
    const filePath = path.join(process.cwd(), "src", "lib", "seed-data", "cities.json");
    const fileContents = await fs.readFile(filePath, "utf8");
    const cities: City[] = JSON.parse(fileContents);
    const filteredCities = cities.filter(city => String(city.state_id) === stateId);
    return { success: true, data: filteredCities };
  } catch (error) {
    return { success: false, error: "Failed to load cities." };
  }
}
