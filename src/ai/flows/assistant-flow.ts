'use server';

/**
 * @fileOverview A general purpose AI assistant flow for the app.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const AssistantInputSchema = z.object({
  query: z.string().describe('The user query or prompt.'),
  context: z.string().describe('The context of the current page or view.'),
});

export type AssistantInput = z.infer<typeof AssistantInputSchema>;

export const AssistantOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer.'),
});

export type AssistantOutput = z.infer<typeof AssistantOutputSchema>;

export async function askAI(input: AssistantInput): Promise<AssistantOutput> {
    const prompt = ai.definePrompt({
        name: 'assistantPrompt',
        input: { schema: AssistantInputSchema },
        output: { schema: AssistantOutputSchema },
        prompt: `You are a helpful AI assistant for the VisitWise application.
          You can help users understand the UI and analyze data.
          
          The user is currently viewing a page with the following content:
          ---
          {{context}}
          ---
      
          The user has asked the following question:
          "{{query}}"
      
          Please provide a helpful and concise answer.
          `,
      });
      
      const assistantFlow = ai.defineFlow(
        {
          name: 'assistantFlow',
          inputSchema: AssistantInputSchema,
          outputSchema: AssistantOutputSchema,
        },
        async (input) => {
          const { output } = await prompt(input);
          return output!;
        }
      );

  return assistantFlow(input);
}
