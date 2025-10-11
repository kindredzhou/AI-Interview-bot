import OpenAI from "openai";

if (!process.env.OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY environment variable is required");
}

// OpenRouter client using OpenAI SDK
export const openrouter = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    "X-Title": "AI Interview Coach",
  },
});

// Model configurations
export const AI_MODELS = {
  // A1 - Question Agent: Claude 4.5 Sonnet
  QUESTION_AGENT: "anthropic/claude-sonnet-4.5",

  // A2 - Evaluation Agent: GPT-4o-mini
  EVALUATION_AGENT: "openai/gpt-4o-mini",

  // A3 - Feedback Agent: Claude 4.5 Sonnet
  FEEDBACK_AGENT: "anthropic/claude-sonnet-4.5",

  // A4 - Follow-up Agent: Mistral Large 8x7B
  FOLLOWUP_AGENT: "mistralai/mistral-large",

  // A5 - Tone Coach: Gemini 1.5 Pro
  TONE_COACH: "google/gemini-1.5-pro",

  // A6 - Career Advisor: GPT-4o
  CAREER_ADVISOR: "openai/gpt-4o",
} as const;

// Check if we should use mock mode (for development without credits)
const USE_MOCK_AI = process.env.USE_MOCK_AI === "true" || !process.env.OPENROUTER_API_KEY;

// Helper function to call OpenRouter with JSON response format
export async function callOpenRouter(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  temperature: number = 0.7,
  maxTokens: number = 2000
): Promise<any> {
  // If mock mode, return early (will be handled by individual agents)
  if (USE_MOCK_AI) {
    console.log(`[MOCK MODE] Skipping OpenRouter call for model: ${model}`);
    throw new Error("MOCK_MODE");
  }

  try {
    const response = await openrouter.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No content in response");
    }

    return JSON.parse(content);
  } catch (error: any) {
    console.error("OpenRouter API error:", error);

    // If it's a 402 error (no credits), throw MOCK_MODE to trigger fallback
    if (error?.status === 402 || error?.code === 402) {
      throw new Error("MOCK_MODE");
    }

    // Fallback for invalid JSON
    return {
      overall: 0,
      improvements: ["Invalid JSON response from AI model"],
    };
  }
}

// Helper to ensure response time is under 10 seconds
export async function callWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 10000
): Promise<T> {
  const timeoutPromise = new Promise<T>((_, reject) =>
    setTimeout(() => reject(new Error("Request timeout")), timeoutMs)
  );

  return Promise.race([promise, timeoutPromise]);
}
