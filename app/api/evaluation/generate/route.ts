import { NextRequest, NextResponse } from "next/server";
import { db, interviewSessions, questions, evaluations, feedbackReports } from "@/lib/db";
import { eq } from "drizzle-orm";
import { generateFeedbackReport } from "@/lib/ai/agents";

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

    // Check if feedback report already exists
    const existingReport = await db
      .select()
      .from(feedbackReports)
      .where(eq(feedbackReports.sessionId, parseInt(sessionId)));

    if (existingReport.length > 0) {
      // Return existing report (convert stored integers back to decimals)
      const report = existingReport[0];
      return NextResponse.json({
        feedbackReport: {
          overall: report.overall / 10,
          radar: report.radar,
          recap: report.recap,
          nextSteps: report.nextSteps,
          downloadableMarkdown: report.downloadableMarkdown,
        },
        session,
      });
    }

    // Get all questions and evaluations for this session
    const sessionQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.sessionId, parseInt(sessionId)));

    const sessionEvaluations = await db
      .select()
      .from(evaluations)
      .where(eq(evaluations.sessionId, parseInt(sessionId)));

    if (sessionEvaluations.length === 0) {
      return NextResponse.json(
        { error: "No evaluations found for this session" },
        { status: 404 }
      );
    }

    // Prepare evaluation data for AI agent (convert stored integers to decimals)
    const evaluationData = sessionEvaluations.map((evaluation) => {
      const question = sessionQuestions.find((q) => q.id === evaluation.questionId);
      return {
        question: question?.text || "",
        userAnswer: evaluation.userAnswer,
        overallScore: evaluation.overallScore / 10,
        dimensionScores: evaluation.dimensionScores as Record<string, number>,
        strengths: evaluation.strengths as string[],
        improvements: evaluation.improvements as string[],
      };
    });

    // Generate feedback report using AI (A3 - Claude 4.5 Sonnet)
    const feedbackData = await generateFeedbackReport({
      evaluations: evaluationData,
      jobRole: session.jobRole,
      jobLevel: session.jobLevel,
    });

    // Store feedback report in database (convert decimals to integers)
    await db.insert(feedbackReports).values({
      sessionId: parseInt(sessionId),
      overall: Math.round(feedbackData.overall * 10),
      radar: feedbackData.radar,
      recap: feedbackData.recap,
      nextSteps: feedbackData.nextSteps,
      downloadableMarkdown: feedbackData.downloadableMarkdown,
    });

    // Update session status to completed
    await db
      .update(interviewSessions)
      .set({ status: "completed", endTime: new Date() })
      .where(eq(interviewSessions.id, parseInt(sessionId)));

    return NextResponse.json({
      feedbackReport: feedbackData,
      session,
    });
  } catch (error) {
    console.error("Error generating feedback report:", error);
    return NextResponse.json(
      { error: "Failed to generate feedback report" },
      { status: 500 }
    );
  }
}
