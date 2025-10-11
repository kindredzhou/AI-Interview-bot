AI Interview Coach – Prompt Specification (Claude 4.5 Edition)

We are developing an application called AI Interview Coach, an intelligent, Claude 4.5–powered interview simulation platform designed to help students and job seekers practice real interview scenarios and receive structured feedback.

The system provides:
	•	Role-specific mock interviews
	•	Automatic question generation (based on uploaded JD and résumé)
	•	Real-time follow-up questions
	•	AI scoring and performance reports
	•	Tone and confidence analysis
	•	Personalized career improvement advice

All AI interactions must return strict JSON objects with predefined keys.
No markdown, no natural-language commentary, no chain-of-thought.

⸻

Landing Page

/ (Home)
	1.	Clean, professional design introducing AI Interview Coach as an AI-driven mock interview assistant.
	2.	Allow the user to:
	•	Select their target job role / level
	•	Optionally upload a résumé and/or job description (JD)
	•	Click Start Interview → navigate to /interview
	3.	On upload of JD, automatically parse and extract keywords (skills, tools, responsibilities) to be passed into the Question Agent prompt.

⸻

Interview Flow Pages

/interview

This page orchestrates the full AI-driven interview loop.

Process:
	1.	Display one generated interview question.
	2.	The user records or types an answer.
	3.	The system calls the Evaluation Agent for scoring, then optionally triggers the Follow-up Agent for deeper questioning.
	4.	Scores and follow-ups appear inline on the same screen.

Agents Used:
	•	Question Agent (A1) – Generates 1 realistic question per round.
	•	Evaluation Agent (A2) – Scores the answer based on rubric.
	•	Follow-up Agent (A4) – Adds contextual follow-ups.

Required JSON (A1 Output):
{
  "id": "devops-1",
  "text": "How would you design a CI/CD workflow for a Kubernetes-based system?",
  "derivedFromJD": ["Kubernetes","CI/CD"],
  "hints": ["rollback","monitoring"],
  "rubric": { "dimensions": [
    {"name":"Clarity","weight":0.2},
    {"name":"TechnicalDepth","weight":0.3},
    {"name":"Structure","weight":0.2},
    {"name":"Tradeoffs","weight":0.2},
    {"name":"Communication","weight":0.1}
  ]}
}

Required JSON (A2 Output):
{
  "overallScore": 3.8,
  "dimensionScores": {"Clarity":3,"TechnicalDepth":4,"Structure":4,"Tradeoffs":4,"Communication":3},
  "strengths": ["Clear reasoning","Good rollout plan"],
  "improvements": ["Mention monitoring","Add rollback details"],
  "redFlags": ["Missed error handling"],
  "sampleBetterAnswer": "I would implement a blue-green deployment using..."
}

Required JSON (A4 Output):
{
  "followUpQuestion": "How would you manage Terraform state concurrency?",
  "reason": "Answer skipped state locking."
}

{
  "followUpQuestion": "How would you manage Terraform state concurrency?",
  "reason": "Answer skipped state locking."
}

Evaluation Page

/evaluation

Displays detailed scoring results for all questions answered in the session.

Agent: Feedback Agent (A3)
Combines multiple A2 outputs into one overall report.

Required JSON:
{
  "overall": 4.0,
  "radar": {"Clarity":3.8,"TechnicalDepth":4.1,"Structure":4.0,"Tradeoffs":3.9,"Communication":3.6},
  "recap": "Strong technical understanding with room to refine explanations.",
  "nextSteps": ["Clarify design trade-offs","Add monitoring strategies"],
  "downloadableMarkdown": "# Interview Report\\nOverall 4.0..."
}

Tone Analysis Page

/tone

Analyzes the candidate’s speech style and delivery.

Agent: Tone Coach (A5)
Input: transcript text + optional prosody metrics (speed, pauses, filler words).

Required JSON:
{
  "fluency": 4.3,
  "confidence": 3.9,
  "pronunciation": 3.8,
  "feedback": "Good pacing and tone; minor hesitation on technical terms."
}

Career Advice Page

/career

Provides personalized improvement tips based on the evaluation report and uploaded JD.

Agent: Career Advisor (A6)
Input: summaryJson + jobDescription.

Required JSON:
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

Database & Storage
	1.	Use Supabase PostgreSQL (managed via Drizzle ORM).
	2.	Tables:
	•	users (email, profile info)
	•	interview_sessions (role, level, JD, resume, start_time)
	•	questions (A1 JSON)
	•	evaluations (A2 JSON)
	•	feedback_reports (A3 JSON)
	•	tone_reports (A5 JSON)
	•	career_reports (A6 JSON)
	3.	All JSON responses are stored raw for analytics.

⸻

AI Integration
	•	Default model: anthropic/claude-sonnet-4.5 (via OpenRouter).
	•	Use Haiku variant for fast evaluation and follow-ups.
	•	System calls follow the pattern:
POST https://openrouter.ai/api/v1/chat/completions
body: { model, messages, response_format: { type: "json_object" } }

	•	Always inject context from résumé / JD via top-K (3-5) embeddings, limited to 2 000 tokens.

Frontend & Styling
	•	Framework: Next.js 15 + TypeScript
	•	Styling: TailwindCSS + Shadcn/UI
	•	Components:
	•	Sidebar with links: Home / Interview / Evaluation / Tone / Career
	•	Progress bar for interview steps
	•	Radar chart for evaluation results
	•	Download button for report markdown

⸻

Output and JSON Policy
	1.	All AI responses = strict JSON.
	2.	Never output explanations, markdown, or prose.
	3.	Include all fields even if empty.
	4.	Fallback on invalid JSON: { "overall":0, "improvements":["Invalid JSON"] }.
	5.	Maximum response time: 10 s per request.


## Other Key Requirements

1. The project uses **Supabase PostgreSQL** as the database, managed via **Drizzle ORM**.  
   The database must store all project-related data and documentation.  
   It should automatically push and sync schema creation.  
2. Frontend styling should be **modern and minimalist**, built with **TailwindCSS + Shadcn/UI**.  
3. The AI functionality uses the model `anthropic/claude-sonnet-4.5`, accessed via the **OpenAI SDK**, as described in `@docs/ai.md`.  
4. The `.env.local` file should include the following environment variables:  NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY, DATABASE_URL,OPENROUTER_API_KEY,NEXT_PUBLIC_SITE_URL