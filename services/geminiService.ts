import { GoogleGenAI, Type } from "@google/genai";
import { ExtractedData } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const extractPersonData = async (text: string): Promise<ExtractedData> => {
  if (!apiKey) {
    console.warn("No API Key found for Gemini.");
    // Return a basic fallback if no key (though in this env key is expected)
    return {
      name: "Unknown",
      summary: text
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract structured information about a person from the following text. 
      If the text describes a meeting or interaction, extract the person's details, conversation topics, and any action items/follow-ups.
      
      Text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Full name of the person." },
            role: { type: Type.STRING, description: "Job title or role." },
            company: { type: Type.STRING, description: "Company or organization." },
            location: { type: Type.STRING, description: "Location where they are based or where you met." },
            topics: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Key topics, interests, or hobbies discussed."
            },
            summary: { type: Type.STRING, description: "A brief summary of the interaction or note." },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Any to-dos, reminders, or follow-ups extracted from the text."
            },
            email: { type: Type.STRING, description: "Email address if present." }
          },
          required: ["name", "topics", "summary"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ExtractedData;
    }
    throw new Error("Empty response from Gemini");

  } catch (error) {
    console.error("Error extracting person data:", error);
    // Fallback in case of error
    return {
      name: "New Person",
      summary: text,
      topics: ["Uncategorized"]
    };
  }
};

export const generateFollowUp = async (name: string, topics: string[], lastNote: string): Promise<string> => {
   if (!apiKey) return "It was great meeting you!";

   try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Draft a short, warm, professional follow-up message (email or text) to ${name}.
      
      Context:
      - Topics discussed: ${topics.join(", ")}
      - Last interaction note: ${lastNote}
      
      Keep it under 50 words. Be casual but polite.`,
    });
    return response.text || "Could not generate message.";
   } catch (error) {
     console.error("Error generating follow-up:", error);
     return "Error generating message.";
   }
}