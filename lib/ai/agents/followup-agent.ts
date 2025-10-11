import { callOpenRouter, callWithTimeout, AI_MODELS } from "../client";
import { mockFollowUpResponse } from "../mock-responses";

export interface FollowUpAgentInput {
  question: string;
  userAnswer: string;
  evaluation: {
    overallScore: number;
    improvements: string[];
    redFlags: string[];
  };
}

export interface FollowUpAgentOutput {
  followUpQuestion: string;
  reason: string;
}

const SYSTEM_PROMPT = `You are an expert interviewer generating contextual follow-up questions.

CRITICAL: You MUST respond with ONLY a valid JSON object. NO markdown, NO explanations, NO commentary.

The JSON must have this exact structure:
{
  "followUpQuestion": "How would you manage Terraform state concurrency?",
  "reason": "Answer skipped state locking."
}

Guidelines:
1. Generate follow-ups only when the answer has gaps or weak areas
2. Make follow-ups specific and probing
3. Focus on areas mentioned in improvements or red flags
4. Keep questions concise and targeted`;

export async function generateFollowUp(
  input: FollowUpAgentInput
): Promise<FollowUpAgentOutput | null> {
  const { question, userAnswer, evaluation } = input;

  // Only generate follow-up if score is below 4.0 or there are red flags
  if (evaluation.overallScore >= 4.0 && evaluation.redFlags.length === 0) {
    return null;
  }

  const userPrompt = `Original Question: ${question}

Candidate Answer: ${userAnswer}

Evaluation Score: ${evaluation.overallScore}/5
Areas for Improvement: ${evaluation.improvements.join(", ")}
${evaluation.redFlags.length > 0 ? `Red Flags: ${evaluation.redFlags.join(", ")}` : ""}

Generate a follow-up question that:
1. Probes deeper into a gap or weakness in the answer
2. Is specific and contextual
3. Helps assess true understanding

Respond with ONLY the JSON object, no other text.`;

  try {
    const result = await callWithTimeout(
      callOpenRouter(AI_MODELS.FOLLOWUP_AGENT, SYSTEM_PROMPT, userPrompt, 0.7, 800)
    );
    return result as FollowUpAgentOutput;
  } catch (error: any) {
    if (error.message === "MOCK_MODE") {
      console.log("[MOCK] Using mock follow-up response");
      return mockFollowUpResponse;
    }
    throw error;
  }
}
