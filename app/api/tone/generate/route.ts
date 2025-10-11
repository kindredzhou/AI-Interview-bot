import { NextRequest, NextResponse } from "next/server";
import { db, interviewSessions, evaluations, toneReports } from "@/lib/db";
import { eq } from "drizzle-orm";
import { analyzeTone } from "@/lib/ai/agents";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    // Check if tone report already exists
    const existingReport = await db
      .select()
      .from(toneReports)
      .where(eq(toneReports.sessionId, parseInt(sessionId)));

    if (existingReport.length > 0) {
      const report = existingReport[0];
      return NextResponse.json({
        toneReport: {
          fluency: report.fluency / 10,
          confidence: report.confidence / 10,
          pronunciation: report.pronunciation / 10,
          feedback: report.feedback,
        },
      });
    }

    // Get all evaluations to build transcript
    const sessionEvaluations = await db
      .select()
      .from(evaluations)
      .where(eq(evaluations.sessionId, parseInt(sessionId)));

    if (sessionEvaluations.length === 0) {
      return NextResponse.json(
        { error: "No evaluations found for tone analysis" },
        { status: 404 }
      );
    }

    // Combine all answers into a transcript
    const transcript = sessionEvaluations
      .map((eval) => eval.userAnswer)
      .join("\n\n");

    // Analyze tone using AI (A5 - Gemini 1.5 Pro)
    const toneData = await analyzeTone({
      transcript,
      // In a real app, you could capture prosody metrics from audio
      prosodyMetrics: {
        speed: undefined,
        pauses: undefined,
        fillerWords: undefined,
      },
    });

    // Store tone report in database
    await db.insert(toneReports).values({
      sessionId: parseInt(sessionId),
      transcript,
      fluency: Math.round(toneData.fluency * 10),
      confidence: Math.round(toneData.confidence * 10),
      pronunciation: Math.round(toneData.pronunciation * 10),
      feedback: toneData.feedback,
    });

    return NextResponse.json({
      toneReport: toneData,
    });
  } catch (error) {
    console.error("Error generating tone report:", error);
    return NextResponse.json(
      { error: "Failed to generate tone report" },
      { status: 500 }
    );
  }
}
