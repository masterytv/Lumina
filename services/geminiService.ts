import { GoogleGenAI, Type } from "@google/genai";
import { DailyCard, CollectiveThought } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = 'gemini-2.5-flash';

export const generateDailyCard = async (): Promise<DailyCard> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: "Generate a spiritual, non-religious card for a daily draw. Include a theme (one word), a poetic prompt (2 sentences), a deep reflection question, and a visual symbol description.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            theme: { type: Type.STRING },
            prompt: { type: Type.STRING },
            question: { type: Type.STRING },
            symbol: { type: Type.STRING },
          },
          required: ["theme", "prompt", "question", "symbol"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No text returned from Gemini");
    return JSON.parse(text) as DailyCard;

  } catch (error) {
    console.error("Error generating card:", error);
    return {
      theme: "Silence",
      prompt: "In the spaces between your breaths, a universe waits to be heard. Listen not with your ears, but with your essence.",
      question: "What is the silence trying to tell you today?",
      symbol: "A single ripple on a still dark pond."
    };
  }
};

export const generateInsight = async (card: DailyCard, reflection: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `The user drew a card with theme '${card.theme}' and question '${card.question}'. They wrote: "${reflection}". Provide a short, deep, spiritual (non-religious) insight or affirmation in response to their reflection. Max 3 sentences.`,
    });
    return response.text || "Your reflection ripples through the collective.";
  } catch (error) {
    console.error("Error generating insight:", error);
    return "Thank you for sharing your truth.";
  }
};

export const generateCollectiveResonance = async (card: DailyCard, userReflection: string): Promise<CollectiveThought[]> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `The theme is '${card.theme}'. A user wrote: "${userReflection}". 
      Generate 5 distinct, spiritual reflections that OTHER fictional people might have written. 
      For each, invent a name and a spiritual archetype (e.g., 'The Seeker', 'The Healer').
      Some should agree closely, some should offer a different perspective.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The reflection text" },
              distance: { type: Type.NUMBER, description: "Similarity score: 1 is very close to user, 10 is very different" },
              authorName: { type: Type.STRING },
              authorArchetype: { type: Type.STRING }
            },
            required: ["text", "distance", "authorName", "authorArchetype"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const rawData = JSON.parse(text) as { text: string, distance: number, authorName: string, authorArchetype: string }[];
    
    return rawData.map((item, index) => ({
      id: `spirit-${index}-${Date.now()}`,
      text: item.text,
      distance: item.distance,
      authorName: item.authorName,
      authorArchetype: item.authorArchetype
    }));

  } catch (error) {
    console.error("Error generating collective:", error);
    return [
      { id: '1', text: "I feel the same silence within me.", distance: 2, authorName: "Elena", authorArchetype: "The Mystic" },
      { id: '2', text: "Struggling to find peace amidst the noise.", distance: 5, authorName: "Marcus", authorArchetype: "The Warrior" },
      { id: '3', text: "The connection is always there.", distance: 3, authorName: "Sarah", authorArchetype: "The Weaver" },
    ];
  }
};