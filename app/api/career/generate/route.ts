import { NextRequest, NextResponse } from "next/server";
import { db, interviewSessions, feedbackReports, careerReports } from "@/lib/db";
import { eq } from "drizzle-orm";
import { generateCareerAdvice } from "@/lib/ai/agents";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    // Check if career report already exists
    const existingReport = await db
      .select()
      .from(careerReports)
      .where(eq(careerReports.sessionId, parseInt(sessionId)));

    if (existingReport.length > 0) {
      const report = existingReport[0];
      return NextResponse.json({
        careerReport: {
          recommendations: report.recommendations,
          resources: report.resources,
        },
      });
    }

    // Get session data
    const [session] = await db
      .select()
      .from(interviewSessions)
      .where(eq(interviewSessions.id, parseInt(sessionId)));

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Get feedback report
    const [feedback] = await db
      .select()
      .from(feedbackReports)
      .where(eq(feedbackReports.sessionId, parseInt(sessionId)));

    if (!feedback) {
      return NextResponse.json(
        { error: "Feedback report not found. Please complete evaluation first." },
        { status: 404 }
      );
    }

    // Generate career advice using AI (A6 - GPT-4o)
    const careerData = await generateCareerAdvice({
      feedbackSummary: {
        overall: feedback.overall / 10,
        radar: feedback.radar as Record<string, number>,
        recap: feedback.recap,
        nextSteps: feedback.nextSteps as string[],
      },
      jobDescription: session.jobDescription || undefined,
      jobRole: session.jobRole,
      jobLevel: session.jobLevel,
    });

    // Store career report in database
    await db.insert(careerReports).values({
      sessionId: parseInt(sessionId),
      recommendations: careerData.recommendations,
      resources: careerData.resources,
    });

    return NextResponse.json({
      careerReport: careerData,
    });
  } catch (error) {
    console.error("Error generating career report:", error);
    return NextResponse.json(
      { error: "Failed to generate career advice" },
      { status: 500 }
    );
  }
}
