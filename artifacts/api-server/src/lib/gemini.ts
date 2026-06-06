import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY environment variable is required");
}

export const genAI = new GoogleGenerativeAI(apiKey);

export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

export interface EmergencyAnalysisResult {
  emergencyType: "medical" | "accident" | "fire" | "crime" | "natural_disaster" | "unknown";
  severity: "low" | "medium" | "high" | "critical";
  immediateActions: string[];
  safetyInstructions: string[];
  recommendedServices: string[];
  summary: string;
}

export async function analyzeEmergency(description: string): Promise<EmergencyAnalysisResult> {
  const prompt = `You are an emergency response AI assistant. Analyze the following emergency description and provide structured guidance.

Emergency description: "${description}"

Respond with a JSON object (no markdown, just raw JSON) with exactly these fields:
{
  "emergencyType": one of ["medical", "accident", "fire", "crime", "natural_disaster", "unknown"],
  "severity": one of ["low", "medium", "high", "critical"],
  "immediateActions": array of 3-5 specific immediate action strings,
  "safetyInstructions": array of 3-5 safety instruction strings,
  "recommendedServices": array of relevant emergency services to contact (e.g. ["ambulance", "police", "fire department"]),
  "summary": one sentence summarizing the emergency and primary recommendation
}`;

  const result = await geminiModel.generateContent(prompt);
  const text = result.response.text().trim();

  try {
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned) as EmergencyAnalysisResult;
    return parsed;
  } catch {
    return {
      emergencyType: "unknown",
      severity: "high",
      immediateActions: [
        "Stay calm and assess the situation",
        "Call emergency services immediately (911)",
        "Move to a safe location if possible",
        "Do not leave the scene unless in immediate danger",
      ],
      safetyInstructions: [
        "Keep yourself and others away from hazards",
        "Do not attempt to handle the situation alone",
        "Wait for professional help to arrive",
      ],
      recommendedServices: ["ambulance", "police"],
      summary: "Emergency detected. Please call 911 immediately for professional assistance.",
    };
  }
}
