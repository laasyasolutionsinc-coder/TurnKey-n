import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI
// Note: In a real environment, ensure process.env.API_KEY is set.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'YOUR_MOCK_KEY' });

export const generateServiceDescription = async (issue: string, industry: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Write a professional service request description for a ${industry} company facing the following issue: "${issue}". Keep it concise (under 50 words) and technical.`;
    
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Description could not be generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Technical assistance required for ${industry} regarding ${issue}.`;
  }
};
