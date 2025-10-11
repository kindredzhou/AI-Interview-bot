import { callOpenRouter, callWithTimeout, AI_MODELS } from "../client";
import { mockFeedbackReportResponse } from "../mock-responses";

export interface FeedbackAgentInput {
  evaluations: Array<{
    question: string;
    userAnswer: string;
    overallScore: number;
    dimensionScores: Record<string, number>;
    strengths: string[];
    improvements: string[];
  }>;
  jobRole: string;
  jobLevel: string;
}

export interface FeedbackAgentOutput {
  overall: number;
  radar: Record<string, number>;
  recap: string;
  nextSteps: string[];
  downloadableMarkdown: string;
}

const SYSTEM_PROMPT = `You are an expert interview coach providing comprehensive feedback reports.

CRITICAL: You MUST respond with ONLY a valid JSON object. NO markdown, NO explanations, NO commentary.

The JSON must have this exact structure:
{
  "overall": 4.0,
  "radar": {"Clarity": 3.8, "TechnicalDepth": 4.1, "Structure": 4.0, "Tradeoffs": 3.9, "Communication": 3.6},
  "recap": "Strong technical understanding with room to refine explanations.",
  "nextSteps": ["Clarify design trade-offs", "Add monitoring strategies"],
  "downloadableMarkdown": "# Interview Report\\n\\nOverall: 4.0/5..."
}

Requirements:
1. Calculate accurate averages across all evaluations
2. Provide constructive, actionable recap
3. List 3-5 specific next steps for improvement
4. Generate professional markdown report`;

export async function generateFeedbackReport(
  input: FeedbackAgentInput
): Promise<FeedbackAgentOutput> {
  const { evaluations, jobRole, jobLevel } = input;

  const summaryText = evaluations
    .map((e, i) => `Q${i + 1}: Score ${e.overallScore}/5 - ${e.strengths[0] || "N/A"}`)
    .join("\n");

  const userPrompt = `Generate comprehensive feedback report for ${jobLevel} ${jobRole} interview.

Number of Questions: ${evaluations.length}

Evaluation Summary:
${summaryText}

All Dimension Scores (for averaging):
${evaluations.map((e) => JSON.stringify(e.dimensionScores)).join("\n")}

Create a report that:
1. Calculates overall average score
2. Averages each dimension for radar chart
3. Provides 2-3 sentence performance recap
4. Lists 3-5 actionable next steps
5. Generates downloadable markdown report (use \\n for newlines)

The markdown should include:
- Overall score
- Dimension breakdown
- Key strengths and improvements
- Recommended next steps

Respond with ONLY the JSON object, no other text.`;

  try {
    const result = await callWithTimeout(
      callOpenRouter(AI_MODELS.FEEDBACK_AGENT, SYSTEM_PROMPT, userPrompt, 0.6, 2500)
    );
    return result as FeedbackAgentOutput;
  } catch (error: any) {
    if (error.message === "MOCK_MODE") {
      console.log("[MOCK] Using mock feedback report response");
      return mockFeedbackReportResponse;
    }
    throw error;
  }
}
