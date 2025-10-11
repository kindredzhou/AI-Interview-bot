import { NextRequest, NextResponse } from "next/server";
import { db, questions, evaluations, followUps } from "@/lib/db";
import { eq } from "drizzle-orm";
import { evaluateAnswer, generateFollowUp } from "@/lib/ai/agents";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, questionId, answer } = body;

    if (!sessionId || !questionId || !answer) {
      return NextResponse.json(
        { error: "Session ID, question ID, and answer are required" },
        { status: 400 }
      );
    }

    // Get question data
    const [question] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, parseInt(questionId)));

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    // Evaluate answer using AI (A2 - GPT-4o-mini)
    const evaluationData = await evaluateAnswer({
      question: question.text,
      userAnswer: answer,
      rubric: question.rubric as any,
    });

    // Store evaluation in database (scores as integers: 3.8 -> 38)
    const [evaluation] = await db
      .insert(evaluations)
      .values({
        sessionId: parseInt(sessionId),
        questionId: parseInt(questionId),
        userAnswer: answer,
        overallScore: Math.round(evaluationData.overallScore * 10),
        dimensionScores: evaluationData.dimensionScores,
        strengths: evaluationData.strengths,
        improvements: evaluationData.improvements,
        redFlags: evaluationData.redFlags || [],
        sampleBetterAnswer: evaluationData.sampleBetterAnswer || null,
      })
      .returning();

    // Generate follow-up if needed (A4 - Mistral Large)
    let followUpData = null;
    const followUpResult = await generateFollowUp({
      question: question.text,
      userAnswer: answer,
      evaluation: {
        overallScore: evaluationData.overallScore,
        improvements: evaluationData.improvements,
        redFlags: evaluationData.redFlags || [],
      },
    });

    if (followUpResult) {
      // Store follow-up question
      const [followUpRecord] = await db
        .insert(followUps)
        .values({
          sessionId: parseInt(sessionId),
          questionId: parseInt(questionId),
          evaluationId: evaluation.id,
          followUpQuestion: followUpResult.followUpQuestion,
          reason: followUpResult.reason,
        })
        .returning();

      followUpData = followUpResult;
    }

    return NextResponse.json({
      evaluation: {
        ...evaluationData,
        overallScore: evaluationData.overallScore, // Return as decimal for frontend
      },
      followUp: followUpData,
    });
  } catch (error) {
    console.error("Error evaluating answer:", error);
    return NextResponse.json(
      { error: "Failed to evaluate answer" },
      { status: 500 }
    );
  }
}
