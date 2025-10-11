import { callOpenRouter, callWithTimeout, AI_MODELS } from "../client";
import { mockCareerAdviceResponse } from "../mock-responses";

export interface CareerAdvisorAgentInput {
  feedbackSummary: {
    overall: number;
    radar: Record<string, number>;
    recap: string;
    nextSteps: string[];
  };
  jobDescription?: string;
  jobRole: string;
  jobLevel: string;
}

export interface CareerAdvisorAgentOutput {
  recommendations: string[];
  resources: string[];
}

const SYSTEM_PROMPT = `You are an expert career advisor providing personalized improvement recommendations.

CRITICAL: You MUST respond with ONLY a valid JSON object. NO markdown, NO explanations, NO commentary.

The JSON must have this exact structure:
{
  "recommendations": [
    "Practice deeper system-design explanations.",
    "Add STAR stories to highlight problem-solving."
  ],
  "resources": [
    "System Design Primer (GitHub)",
    "Google SRE Workbook – Monitoring Section"
  ]
}

Guidelines:
1. Provide 3-5 specific, actionable recommendations
2. Tailor advice to the role and performance gaps
3. Suggest 3-5 concrete resources (books, courses, repos, docs)
4. Be constructive and encouraging`;

export async function generateCareerAdvice(
  input: CareerAdvisorAgentInput
): Promise<CareerAdvisorAgentOutput> {
  const { feedbackSummary, jobDescription, jobRole, jobLevel } = input;

  const userPrompt = `Provide career advice for ${jobLevel} ${jobRole} candidate.

Interview Performance:
- Overall Score: ${feedbackSummary.overall}/5
- Recap: ${feedbackSummary.recap}
- Weak Dimensions: ${Object.entries(feedbackSummary.radar)
    .filter(([_, score]) => score < 3.5)
    .map(([dim, score]) => `${dim} (${score})`)
    .join(", ") || "None"}
- Next Steps: ${feedbackSummary.nextSteps.join("; ")}

${jobDescription ? `Target Job Description:\n${jobDescription.slice(0, 500)}` : ""}

Generate:
1. 3-5 personalized recommendations for improvement
2. 3-5 specific learning resources (with names/titles)

Make recommendations actionable and relevant to the role.

Respond with ONLY the JSON object, no other text.`;

  try {
    const result = await callWithTimeout(
      callOpenRouter(AI_MODELS.CAREER_ADVISOR, SYSTEM_PROMPT, userPrompt, 0.6, 1500)
    );
    return result as CareerAdvisorAgentOutput;
  } catch (error: any) {
    if (error.message === "MOCK_MODE") {
      console.log("[MOCK] Using mock career advice response");
      return mockCareerAdviceResponse;
    }
    throw error;
  }
}
