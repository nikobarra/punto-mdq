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
    .describe('A list of available activities and their descriptions.'),
});

export type PersonalizedActivityRecommendationsInput =
  z.infer<typeof PersonalizedActivityRecommendationsInputSchema>;

const PersonalizedActivityRecommendationsOutputSchema = z.object({
  recommendations: z
    .string()
    .describe('A list of personalized activity recommendations.'),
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
  prompt: `You are a personalized activity recommendation expert for tourists.

  Based on the user's preferences, past behavior, and available activities, provide a list of personalized activity recommendations.

  User Preferences: {{{userPreferences}}}
  Past Behavior: {{{pastBehavior}}}
  Available Activities: {{{availableActivities}}}

  Provide recommendations that the user is likely to enjoy.
  `, // Ensure to end the prompt with a newline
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
