import { NextRequest, NextResponse } from "next/server";
import { db, interviewSessions, questions } from "@/lib/db";
import { eq } from "drizzle-orm";
import { generateQuestion } from "@/lib/ai/agents";
import { truncateToTokenLimit } from "@/lib/utils/file-parser";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, orderIndex } = body;

    if (!sessionId || orderIndex === undefined) {
      return NextResponse.json(
        { error: "Session ID and order index are required" },
        { status: 400 }
      );
    }

    // Get session data
    const [session] = await db
      .select()
      .from(interviewSessions)
      .where(eq(interviewSessions.id, parseInt(sessionId)));

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Get previous questions
    const previousQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.sessionId, parseInt(sessionId)));

    const previousQuestionTexts = previousQuestions.map((q) => q.text);

    // Generate question using AI
    const questionData = await generateQuestion({
      jobRole: session.jobRole,
      jobLevel: session.jobLevel,
      jdKeywords: session.jdKeywords as string[] || [],
      resumeContext: session.resume ? truncateToTokenLimit(session.resume, 500) : "",
      previousQuestions: previousQuestionTexts,
      orderIndex,
    });

    // Save question to database
    const [newQuestion] = await db
      .insert(questions)
      .values({
        sessionId: parseInt(sessionId),
        questionId: questionData.id,
        text: questionData.text,
        derivedFromJD: questionData.derivedFromJD || [],
        hints: questionData.hints || [],
        rubric: questionData.rubric,
        orderIndex,
      })
      .returning();

    return NextResponse.json(newQuestion);
  } catch (error) {
    console.error("Error generating question:", error);
    return NextResponse.json(
      { error: "Failed to generate question" },
      { status: 500 }
    );
  }
}
