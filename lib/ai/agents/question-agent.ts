import { callOpenRouter, callWithTimeout, AI_MODELS } from "../client";
import { generateMockQuestion } from "../mock-responses";

export interface QuestionAgentInput {
  jobRole: string;
  jobLevel: string;
  jdKeywords?: string[];
  resumeContext?: string;
  previousQuestions?: string[];
  orderIndex: number;
}

export interface QuestionAgentOutput {
  id: string;
  text: string;
  derivedFromJD: string[];
  hints: string[];
  rubric: {
    dimensions: Array<{
      name: string;
      weight: number;
    }>;
  };
}

const SYSTEM_PROMPT = `You are an expert technical interviewer. Generate realistic, role-specific interview questions.

CRITICAL: You MUST respond with ONLY a valid JSON object. NO markdown, NO explanations, NO commentary.

The JSON must have this exact structure:
{
  "id": "unique-id",
  "text": "The interview question",
  "derivedFromJD": ["keyword1", "keyword2"],
  "hints": ["hint1", "hint2"],
  "rubric": {
    "dimensions": [
      {"name": "Clarity", "weight": 0.2},
      {"name": "TechnicalDepth", "weight": 0.3},
      {"name": "Structure", "weight": 0.2},
      {"name": "Tradeoffs", "weight": 0.2},
      {"name": "Communication", "weight": 0.1}
    ]
  }
}

Requirements:
1. Question must be realistic and role-appropriate
2. derivedFromJD should reference keywords from the job description
3. hints should guide the candidate toward key concepts
4. All dimension weights must sum to 1.0
5. Use standard dimensions: Clarity, TechnicalDepth, Structure, Tradeoffs, Communication`;

export async function generateQuestion(
  input: QuestionAgentInput
): Promise<QuestionAgentOutput> {
  const { jobRole, jobLevel, jdKeywords = [], resumeContext = "", previousQuestions = [], orderIndex } = input;

  const userPrompt = `Generate interview question #${orderIndex + 1} for:
- Role: ${jobRole}
- Level: ${jobLevel}
${jdKeywords.length > 0 ? `- Job Description Keywords: ${jdKeywords.join(", ")}` : ""}
${resumeContext ? `- Resume Context (first 500 chars): ${resumeContext.slice(0, 500)}` : ""}
${previousQuestions.length > 0 ? `- Previous Questions: ${previousQuestions.join("; ")}` : ""}

Create a unique question that:
1. Matches the role and seniority level
2. References keywords from the JD when possible
3. Is different from previous questions
4. Tests practical knowledge and problem-solving

Generate question ID as: ${jobRole.toLowerCase().replace(/\s+/g, "-")}-${orderIndex + 1}

Respond with ONLY the JSON object, no other text.`;

  try {
    const result = await callWithTimeout(
      callOpenRouter(AI_MODELS.QUESTION_AGENT, SYSTEM_PROMPT, userPrompt, 0.8, 1500)
    );
    return result as QuestionAgentOutput;
  } catch (error: any) {
    if (error.message === "MOCK_MODE") {
      console.log("[MOCK] Using mock question generation");
      return generateMockQuestion(jobRole, orderIndex);
    }
    throw error;
  }
}
