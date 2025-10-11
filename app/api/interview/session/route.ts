import { NextRequest, NextResponse } from "next/server";
import { db, interviewSessions, questions } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    // Get session data
    const [session] = await db
      .select()
      .from(interviewSessions)
      .where(eq(interviewSessions.id, parseInt(sessionId)));

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Get existing questions
    const existingQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.sessionId, parseInt(sessionId)))
      .orderBy(questions.orderIndex);

    return NextResponse.json({
      ...session,
      questions: existingQuestions,
    });
  } catch (error) {
    console.error("Error fetching session:", error);
    return NextResponse.json({ error: "Failed to fetch session" }, { status: 500 });
  }
}
