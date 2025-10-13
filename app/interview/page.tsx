"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/sidebar";
import { InterviewProgress } from "@/components/interview-progress";
import { Loader2, Send, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

interface Question {
  id: number;
  questionId: string;
  text: string;
  hints: string[];
}

interface Evaluation {
  overallScore: number;
  dimensionScores: Record<string, number>;
  strengths: string[];
  improvements: string[];
  redFlags: string[];
  sampleBetterAnswer: string;
}

interface FollowUp {
  followUpQuestion: string;
  reason: string;
}

function InterviewPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [followUp, setFollowUp] = useState<FollowUp | null>(null);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionData, setSessionData] = useState<any>(null);

  const TOTAL_QUESTIONS = 5; // Fixed number of questions per interview

  useEffect(() => {
    if (!sessionId) {
      router.push("/");
      return;
    }

    loadSessionData();
  }, [sessionId]);

  useEffect(() => {
    if (sessionData && questions.length === 0) {
      loadNextQuestion();
    }
  }, [sessionData]);

  const loadSessionData = async () => {
    try {
      const response = await fetch(`/api/interview/session?sessionId=${sessionId}`);
      if (!response.ok) throw new Error("Failed to load session");

      const data = await response.json();
      setSessionData(data);
      setQuestions(data.questions || []);
    } catch (error) {
      console.error("Error loading session:", error);
      alert("Failed to load interview session");
      router.push("/");
    }
  };

  const loadNextQuestion = async () => {
    if (questions.length >= TOTAL_QUESTIONS) {
      // Interview complete
      router.push(`/evaluation?sessionId=${sessionId}`);
      return;
    }

    setIsLoadingQuestion(true);
    setEvaluation(null);
    setFollowUp(null);
    setAnswer("");

    try {
      const response = await fetch("/api/interview/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          orderIndex: questions.length,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate question");

      const newQuestion = await response.json();
      setQuestions([...questions, newQuestion]);
    } catch (error) {
      console.error("Error generating question:", error);
      alert("Failed to generate question. Please try again.");
    } finally {
      setIsLoadingQuestion(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert("Please provide an answer");
      return;
    }

    setIsSubmitting(true);

    try {
      const currentQuestion = questions[currentQuestionIndex];

      // Step 1: Evaluate the answer
      const evalResponse = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          answer,
        }),
      });

      if (!evalResponse.ok) throw new Error("Failed to evaluate answer");

      const evalData = await evalResponse.json();
      setEvaluation(evalData.evaluation);

      // Step 2: Check if follow-up is needed
      if (evalData.followUp) {
        setFollowUp(evalData.followUp);
      }
    } catch (error) {
      console.error("Error submitting answer:", error);
      alert("Failed to submit answer. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      // Move to next already-loaded question
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setAnswer("");
      setEvaluation(null);
      setFollowUp(null);
    } else {
      // Load a new question
      loadNextQuestion();
    }
  };

  const handleFinishInterview = () => {
    router.push(`/evaluation?sessionId=${sessionId}`);
  };

  if (!sessionData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = questions.length >= TOTAL_QUESTIONS;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold">Mock Interview</h1>
            <p className="text-muted-foreground mt-1">
              {sessionData.jobLevel} {sessionData.jobRole}
            </p>
          </div>

          {/* Progress */}
          <InterviewProgress currentQuestion={questions.length} totalQuestions={TOTAL_QUESTIONS} />

          {/* Loading State */}
          {isLoadingQuestion && (
            <Card>
              <CardContent className="flex items-center justify-center py-16">
                <div className="text-center space-y-4">
                  <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
                  <p className="text-lg">Generating your next question...</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Question Card */}
          {!isLoadingQuestion && currentQuestion && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-2xl">Question {currentQuestionIndex + 1}</CardTitle>
                    <CardDescription className="mt-2 text-base leading-relaxed">
                      {currentQuestion.text}
                    </CardDescription>
                  </div>
                </div>

                {currentQuestion.hints && currentQuestion.hints.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Hints:</p>
                    <div className="flex flex-wrap gap-2">
                      {currentQuestion.hints.map((hint, index) => (
                        <Badge key={index} variant="outline">
                          {hint}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Answer Input */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Your Answer</label>
                  <Textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your answer here..."
                    rows={8}
                    disabled={isSubmitting || !!evaluation}
                    className="resize-none"
                  />
                </div>

                {/* Submit Button */}
                {!evaluation && (
                  <Button
                    size="lg"
                    onClick={handleSubmitAnswer}
                    disabled={isSubmitting || !answer.trim()}
                    className="w-full"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-5 w-5" />
                        Submit Answer
                      </>
                    )}
                  </Button>
                )}

                {/* Evaluation Results */}
                {evaluation && (
                  <div className="space-y-4 border-t pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Evaluation</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-3xl font-bold text-primary">
                          {evaluation.overallScore.toFixed(1)}
                        </span>
                        <span className="text-muted-foreground">/5.0</span>
                      </div>
                    </div>

                    {/* Strengths */}
                    {evaluation.strengths.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                          <h4 className="font-medium">Strengths</h4>
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          {evaluation.strengths.map((strength, index) => (
                            <li key={index}>{strength}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Improvements */}
                    {evaluation.improvements.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="h-5 w-5 text-orange-500" />
                          <h4 className="font-medium">Areas for Improvement</h4>
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          {evaluation.improvements.map((improvement, index) => (
                            <li key={index}>{improvement}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Sample Better Answer */}
                    {evaluation.sampleBetterAnswer && (
                      <div>
                        <h4 className="font-medium mb-2">Sample Improved Answer</h4>
                        <p className="text-sm text-muted-foreground italic bg-muted/30 p-3 rounded">
                          {evaluation.sampleBetterAnswer}
                        </p>
                      </div>
                    )}

                    {/* Follow-up Question */}
                    {followUp && (
                      <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                        <h4 className="font-medium mb-2 text-primary">Follow-up Question</h4>
                        <p className="text-sm mb-2">{followUp.followUpQuestion}</p>
                        <p className="text-xs text-muted-foreground">Reason: {followUp.reason}</p>
                      </div>
                    )}

                    {/* Next Button */}
                    <div className="flex gap-3">
                      {isLastQuestion ? (
                        <Button size="lg" onClick={handleFinishInterview} className="flex-1">
                          <CheckCircle2 className="mr-2 h-5 w-5" />
                          Finish Interview
                        </Button>
                      ) : (
                        <Button size="lg" onClick={handleNextQuestion} className="flex-1">
                          <ArrowRight className="mr-2 h-5 w-5" />
                          Next Question
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

export default function InterviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      }
    >
      <InterviewPageContent />
    </Suspense>
  );
}
