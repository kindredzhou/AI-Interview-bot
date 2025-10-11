import { callOpenRouter, callWithTimeout, AI_MODELS } from "../client";
import { mockEvaluationResponse } from "../mock-responses";

export interface EvaluationAgentInput {
  question: string;
  userAnswer: string;
  rubric: {
    dimensions: Array<{
      name: string;
      weight: number;
    }>;
  };
}

export interface EvaluationAgentOutput {
  overallScore: number;
  dimensionScores: Record<string, number>;
  strengths: string[];
  improvements: string[];
  redFlags: string[];
  sampleBetterAnswer: string;
}

const SYSTEM_PROMPT = `You are an expert interview evaluator. Score candidate answers objectively and constructively.

CRITICAL: You MUST respond with ONLY a valid JSON object. NO markdown, NO explanations, NO commentary.

The JSON must have this exact structure:
{
  "overallScore": 3.8,
  "dimensionScores": {"Clarity": 3, "TechnicalDepth": 4, "Structure": 4, "Tradeoffs": 4, "Communication": 3},
  "strengths": ["Clear reasoning", "Good rollout plan"],
  "improvements": ["Mention monitoring", "Add rollback details"],
  "redFlags": ["Missed error handling"],
  "sampleBetterAnswer": "I would implement a blue-green deployment using..."
}

Scoring guidelines:
- 1-2: Poor/Incomplete
- 3: Adequate/Basic
- 4: Good/Strong
- 5: Excellent/Expert

Be fair, constructive, and specific in feedback.`;

export async function evaluateAnswer(
  input: EvaluationAgentInput
): Promise<EvaluationAgentOutput> {
  const { question, userAnswer, rubric } = input;

  const dimensionNames = rubric.dimensions.map((d) => d.name).join(", ");

  const userPrompt = `Evaluate this interview answer:

Question: ${question}

Candidate Answer: ${userAnswer}

Rubric Dimensions: ${dimensionNames}

Provide:
1. Overall score (1-5, can be decimal like 3.8)
2. Individual dimension scores (1-5 integers)
3. 2-3 specific strengths
4. 2-3 areas for improvement
5. Any red flags (empty array if none)
6. A sample better answer (2-3 sentences)

Respond with ONLY the JSON object, no other text.`;

  try {
    const result = await callWithTimeout(
      callOpenRouter(AI_MODELS.EVALUATION_AGENT, SYSTEM_PROMPT, userPrompt, 0.5, 1500)
    );
    return result as EvaluationAgentOutput;
  } catch (error: any) {
    if (error.message === "MOCK_MODE") {
      console.log("[MOCK] Using mock evaluation response");
      return mockEvaluationResponse;
    }
    throw error;
  }
}
