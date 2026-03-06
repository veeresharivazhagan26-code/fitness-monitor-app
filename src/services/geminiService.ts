import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const geminiModel = "gemini-3-flash-preview";

export const generateFitnessAdvice = async (prompt: string, history: any[] = []) => {
  try {
    const response = await ai.models.generateContent({
      model: geminiModel,
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: "You are a professional fitness coach and nutritionist. Provide concise, motivational, and scientifically accurate advice. Use markdown for formatting.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I'm having trouble connecting to my fitness brain right now. Please try again later!";
  }
};
