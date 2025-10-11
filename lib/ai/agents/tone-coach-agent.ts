import { callOpenRouter, callWithTimeout, AI_MODELS } from "../client";
import { mockToneReportResponse } from "../mock-responses";

export interface ToneCoachAgentInput {
  transcript: string;
  prosodyMetrics?: {
    speed?: number; // words per minute
    pauses?: number; // number of pauses
    fillerWords?: number; // count of "um", "uh", etc.
  };
}

export interface ToneCoachAgentOutput {
  fluency: number;
  confidence: number;
  pronunciation: number;
  feedback: string;
}

const SYSTEM_PROMPT = `You are an expert speech coach analyzing interview delivery and tone.

CRITICAL: You MUST respond with ONLY a valid JSON object. NO markdown, NO explanations, NO commentary.

The JSON must have this exact structure:
{
  "fluency": 4.3,
  "confidence": 3.9,
  "pronunciation": 3.8,
  "feedback": "Good pacing and tone; minor hesitation on technical terms."
}

Scoring guidelines (1-5, can be decimal):
- Fluency: Flow of speech, minimal filler words, good pacing
- Confidence: Assertiveness, clarity, decisiveness
- Pronunciation: Clear articulation, proper technical term pronunciation

Provide constructive, specific feedback (2-3 sentences).`;

export async function analyzeTone(
  input: ToneCoachAgentInput
): Promise<ToneCoachAgentOutput> {
  const { transcript, prosodyMetrics } = input;

  const prosodyInfo = prosodyMetrics
    ? `Speed: ${prosodyMetrics.speed || "N/A"} WPM
Pauses: ${prosodyMetrics.pauses || 0}
Filler Words: ${prosodyMetrics.fillerWords || 0}`
    : "No prosody metrics available";

  const userPrompt = `Analyze the speech delivery based on this transcript:

Transcript:
${transcript}

${prosodyInfo}

Evaluate:
1. Fluency (1-5): Speech flow, pacing, minimal fillers
2. Confidence (1-5): Assertiveness and clarity
3. Pronunciation (1-5): Clear articulation
4. Overall feedback (2-3 sentences with specific observations)

Respond with ONLY the JSON object, no other text.`;

  try {
    const result = await callWithTimeout(
      callOpenRouter(AI_MODELS.TONE_COACH, SYSTEM_PROMPT, userPrompt, 0.5, 1000)
    );
    return result as ToneCoachAgentOutput;
  } catch (error: any) {
    if (error.message === "MOCK_MODE") {
      console.log("[MOCK] Using mock tone report response");
      return mockToneReportResponse;
    }
    throw error;
  }
}
