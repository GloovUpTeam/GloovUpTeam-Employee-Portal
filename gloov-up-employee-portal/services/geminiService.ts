import { GoogleGenAI } from "@google/genai";

// Robustly check for process.env to prevent ReferenceError in pure browser environments
const getApiKey = (): string => {
  try {
    // Check if 'process' is available as a global variable safely
    if (typeof process === 'object' && process !== null && typeof process.env === 'object') {
      return process.env.API_KEY || '';
    }
  } catch (e) {
    // Ignore any access errors
  }
  return '';
};

const apiKey = getApiKey();

// Only initialize AI if we have a valid non-empty key
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateTaskSummary = async (taskDescription: string): Promise<string> => {
  if (!ai || !apiKey) return "API Key missing. Cannot generate summary.";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Summarize this technical task into a short 1-sentence quick view for a dashboard: "${taskDescription}"`,
    });
    return response.text || "No summary available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate summary.";
  }
};

export const generateTicketReply = async (ticketContext: string, tone: 'professional' | 'concise'): Promise<string> => {
  if (!ai || !apiKey) return "API Key missing.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a helpful support engineer. Draft a ${tone} reply to the following ticket thread. Do not include placeholders. Context: ${ticketContext}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating reply.";
  }
};
