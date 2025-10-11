# Mock AI Mode

The AI Interview Coach has a built-in mock mode that allows you to test the entire application without OpenRouter credits or API access.

## How Mock Mode Works

The application automatically uses mock responses in two scenarios:

1. **No OpenRouter API Key**: When `OPENROUTER_API_KEY` is not set in your environment
2. **Insufficient Credits**: When OpenRouter returns a 402 error due to insufficient credits
3. **Explicit Mock Mode**: When `USE_MOCK_AI=true` is set in your `.env.local` file

## Enabling Mock Mode

### Option 1: Explicit Mock Mode (Recommended for Testing)

Add this line to your `.env.local` file:

```env
USE_MOCK_AI=true
```

This will skip all OpenRouter API calls and use mock responses immediately.

### Option 2: Automatic Fallback

The app automatically falls back to mock mode when OpenRouter returns 402 errors. This happens automatically - no configuration needed!

## What Gets Mocked?

All 6 AI agents have mock responses:

### A1 - Question Agent (Claude 4.5 Sonnet)
- Generates role-specific interview questions
- Mock includes DevOps Engineer, Software Engineer, and default templates
- Questions vary based on job role and order index

### A2 - Evaluation Agent (GPT-4o-mini)
- Evaluates candidate answers with scores and feedback
- Mock includes realistic dimension scores, strengths, improvements, and red flags

### A3 - Feedback Agent (Claude 4.5 Sonnet)
- Generates comprehensive performance reports
- Mock includes overall score, radar chart data, recap, and next steps
- Includes downloadable markdown report

### A4 - Follow-up Agent (Mistral Large)
- Generates contextual follow-up questions
- Mock includes follow-up question and reasoning

### A5 - Tone Coach (Gemini 1.5 Pro)
- Analyzes communication style and delivery
- Mock includes fluency, confidence, pronunciation scores, and feedback

### A6 - Career Advisor (GPT-4o)
- Provides personalized career recommendations
- Mock includes actionable recommendations and learning resources

## Mock Data Details

The mock responses are located in `lib/ai/mock-responses.ts` and include:

```typescript
export const mockQuestionResponse = { ... }
export const mockEvaluationResponse = { ... }
export const mockFollowUpResponse = { ... }
export const mockFeedbackReportResponse = { ... }
export const mockToneReportResponse = { ... }
export const mockCareerAdviceResponse = { ... }
```

The `generateMockQuestion()` function dynamically generates questions based on:
- Job role (with specific templates for DevOps Engineer, Software Engineer, etc.)
- Order index (to provide different questions in sequence)

## Testing the Application

1. **Enable mock mode** in your `.env.local`:
   ```env
   USE_MOCK_AI=true
   ```

2. **Restart your dev server**:
   ```bash
   yarn dev
   ```

3. **Look for mock mode logs** in your terminal:
   ```
   [MOCK MODE] Skipping OpenRouter call for model: anthropic/claude-sonnet-4.5
   [MOCK] Using mock question generation
   [MOCK] Using mock evaluation response
   [MOCK] Using mock follow-up response
   ```

4. **Test the complete flow**:
   - Create a new interview session
   - Answer questions
   - View evaluation feedback
   - Check tone analysis
   - Review career recommendations

## Switching Back to Real AI

To use real OpenRouter API calls:

1. Remove or set `USE_MOCK_AI=false` in `.env.local`
2. Ensure `OPENROUTER_API_KEY` is set with a valid key
3. Ensure your OpenRouter account has credits
4. Restart the dev server

## Implementation Details

Each agent wraps its OpenRouter call in a try-catch block:

```typescript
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
```

The `callOpenRouter` function in `lib/ai/client.ts` throws a "MOCK_MODE" error when:
- `USE_MOCK_AI` environment variable is "true"
- OpenRouter returns a 402 status code (insufficient credits)

## Benefits of Mock Mode

✅ **No API costs** - Test without spending OpenRouter credits
✅ **Faster development** - No network latency for AI calls
✅ **Consistent results** - Same mock data for reproducible testing
✅ **Offline development** - Work without internet connection
✅ **Full feature testing** - Test entire flow including all 6 agents

## Customizing Mock Data

To customize the mock responses, edit `lib/ai/mock-responses.ts`:

```typescript
export const mockQuestionResponse = {
  id: "custom-id",
  text: "Your custom question text",
  // ... customize other fields
};
```

Or add new question templates for different roles:

```typescript
export function generateMockQuestion(jobRole: string, orderIndex: number) {
  const questionTemplates: Record<string, string[]> = {
    "DevOps Engineer": [
      "Your DevOps questions...",
    ],
    "Your New Role": [
      "Custom questions for new role...",
    ],
    // ...
  };
  // ...
}
```

## Troubleshooting

### Mock mode not activating?

1. Check that `USE_MOCK_AI=true` is in `.env.local` (not `.env.example`)
2. Restart the dev server after changing environment variables
3. Check terminal logs for `[MOCK MODE]` or `[MOCK]` messages

### Still seeing 402 errors?

This is expected! The app logs the 402 error, then falls back to mock mode automatically. You should see mock responses being used after the error.

### Mock responses not matching schema?

Check that the mock data in `lib/ai/mock-responses.ts` matches the TypeScript interfaces defined in each agent file.
