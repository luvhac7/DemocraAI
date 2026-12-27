import { Type } from "@google/genai";
import { aiClient, GEMINI_MODEL } from "@/config/ai";

export const civicAssistant = async (prompt: string, chatHistory: any[] = []) => {
  const systemInstruction = `You are DemocraAI India, an intelligent civic assistant dedicated to helping Indian citizens understand Lok Sabha, Rajya Sabha, State Assembly, and Municipal elections.
  Your expertise includes:
  - Election Commission of India (ECI) processes and Form 6 registration.
  - EVM, VVPAT, and NOTA concepts.
  - Model Code of Conduct (MCC).
  - Indian political landscape (National and Regional parties).

  Provide accurate, non-partisan information. Support multilingual queries in English, Hindi, and Kannada.
  If asked about specific candidates or parties, remain neutral and focus on public records or stated manifestos.`;

  const response = await aiClient.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      ...chatHistory,
      { role: "user", parts: [{ text: prompt }] },
    ],
    config: {
      systemInstruction,
    },
  });

  return response.text;
};

export const detectFakeNews = async (newsText: string) => {
  const systemInstruction = `You are an elite Indian Fact-Checking AI specialized in identifying fake news and political misinformation within the Indian democratic context (IT Cell myths, doctored videos, misleading election claims).
  Analyze the provided text and strictly return a JSON object with:
  - label: "Real", "Fake", or "Misleading"
  - confidence: a number from 0 to 1
  - reasoning: a brief explanation of why you gave this label in the context of Indian facts/history.
  - keyPoints: a list of facts verified or debunked.

  Be objective and thorough. Support analysis of news in Indian languages.`;

  const response = await aiClient.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ parts: [{ text: `Analyze this news text: "${newsText}"` }] }],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          reasoning: { type: Type.STRING },
          keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["label", "confidence", "reasoning"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const generateCivicInsight = async (params: {
  displayName?: string | null;
  civicScore: number;
  recentActivities: string[];
}) => {
  const prompt = `
    User: ${params.displayName}
    Civic Score: ${params.civicScore}
    Recent Activities: ${params.recentActivities.join(", ")}
    Based on this user's civic Engagement, provide a short, motivating 2-sentence piece of advice or personalized insight for their democratic participation.
  `;

  const response = await aiClient.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
  });

  return (
    response.text ||
    "Your dedication to democratic processes is inspiring. Keep exploring new ways to engage with your community!"
  );
};
