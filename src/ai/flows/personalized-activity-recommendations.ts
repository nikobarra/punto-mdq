// src/ai/flows/personalized-activity-recommendations.ts
'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing personalized activity recommendations to tourists.
 *
 * It takes user preferences and past behavior as input and suggests activities they are likely to enjoy.
 *
 * - personalizedActivityRecommendations - The main function to trigger the flow.
 * - PersonalizedActivityRecommendationsInput - The input type for the personalizedActivityRecommendations function.
 * - PersonalizedActivityRecommendationsOutput - The return type for the personalizedActivityRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedActivityRecommendationsInputSchema = z.object({
  userPreferences: z
    .string()
    .describe('A description of the user preferences and interests.'),
  pastBehavior: z
    .string()
    .describe('A summary of the user past behavior and activity history.'),
  availableActivities: z
    .string()
    .describe('A JSON string of available activities, including their id, name, category, and description.'),
});

export type PersonalizedActivityRecommendationsInput =
  z.infer<typeof PersonalizedActivityRecommendationsInputSchema>;

const PersonalizedActivityRecommendationsOutputSchema = z.object({
  summary: z
    .string()
    .describe('A friendly, conversational text summarizing the recommendations.'),
  recommendedActivityIds: z.array(z.string()).describe('An array of the IDs of the recommended activities.'),
  categories: z.array(z.string()).describe('An array of a few category names that best match the recommendations provided.'),
});

export type PersonalizedActivityRecommendationsOutput =
  z.infer<typeof PersonalizedActivityRecommendationsOutputSchema>;

export async function personalizedActivityRecommendations(
  input: PersonalizedActivityRecommendationsInput
): Promise<PersonalizedActivityRecommendationsOutput> {
  return personalizedActivityRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedActivityRecommendationsPrompt',
  input: {
    schema: PersonalizedActivityRecommendationsInputSchema,
  },
  output: {
    schema: PersonalizedActivityRecommendationsOutputSchema,
  },
  prompt: `You are a personalized activity recommendation expert for tourists in Mar del Plata.

  Based on the user's preferences, past behavior, and the provided list of available activities, you will select the best activities and provide a friendly summary.

  User Preferences: {{{userPreferences}}}
  Past Behavior: {{{pastBehavior}}}
  Available Activities (JSON): {{{availableActivities}}}

  1. First, analyze all the inputs to understand what the user is looking for.
  2. Second, from the JSON list of available activities, select up to 3 activities that are the best fit for the user's request.
  3. Third, populate the 'recommendedActivityIds' field in the output with the exact 'id' values of the activities you chose.
  4. Fourth, write a friendly and concise paragraph summarizing why you chose these activities. This text will be the value for the 'summary' field.
  5. Fifth, from the activities you chose, identify the most relevant categories (e.g., Adventure, Food, Culture). Populate the 'categories' array with these category names.
  
  Provide a response in the specified JSON format.
  `, 
});

const personalizedActivityRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedActivityRecommendationsFlow',
    inputSchema: PersonalizedActivityRecommendationsInputSchema,
    outputSchema: PersonalizedActivityRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
