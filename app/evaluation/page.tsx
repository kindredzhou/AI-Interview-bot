"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { InterviewRadarChart } from "@/components/radar-chart";
import { Loader2, Download, ArrowRight, TrendingUp, TrendingDown } from "lucide-react";

interface FeedbackReport {
  overall: number;
  radar: Record<string, number>;
  recap: string;
  nextSteps: string[];
  downloadableMarkdown: string;
}

function EvaluationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  const [feedbackReport, setFeedbackReport] = useState<FeedbackReport | null>(null);
  const [sessionData, setSessionData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      router.push("/");
      return;
    }

    loadFeedbackReport();
  }, [sessionId]);

  const loadFeedbackReport = async () => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/evaluation/generate?sessionId=${sessionId}`);

      if (!response.ok) {
        throw new Error("Failed to load feedback report");
      }

      const data = await response.json();
      setFeedbackReport(data.feedbackReport);
      setSessionData(data.session);
    } catch (error) {
      console.error("Error loading feedback report:", error);
      alert("Failed to load feedback report");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!feedbackReport) return;

    const blob = new Blob([feedbackReport.downloadableMarkdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview-report-${sessionId}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGoToToneAnalysis = () => {
    router.push(`/tone?sessionId=${sessionId}`);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
            <p className="text-lg">Generating comprehensive feedback...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!feedbackReport || !sessionData) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">No feedback report available</p>
            <Button className="mt-4" onClick={() => router.push("/")}>
              Return to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Interview Evaluation</h1>
              <p className="text-muted-foreground mt-1">
                {sessionData.jobLevel} {sessionData.jobRole}
              </p>
            </div>
            <Button onClick={handleDownloadReport} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download Report
            </Button>
          </div>

          {/* Overall Score Card */}
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm font-medium text-muted-foreground mb-2">Overall Performance</p>
                <div className="flex items-center justify-center gap-3">
                  <span className="text-6xl font-bold text-primary">
                    {feedbackReport.overall.toFixed(1)}
                  </span>
                  <span className="text-2xl text-muted-foreground">/5.0</span>
                </div>
                <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
                  {feedbackReport.recap}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Radar Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <InterviewRadarChart
                data={feedbackReport.radar}
                title="Skills Assessment"
              />

              {/* Dimension Details */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(feedbackReport.radar).map(([dimension, score]) => {
                  const isStrong = score >= 4.0;
                  const Icon = isStrong ? TrendingUp : TrendingDown;
                  const colorClass = isStrong ? "text-green-500" : "text-orange-500";

                  return (
                    <div key={dimension} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Icon className={`h-5 w-5 ${colorClass}`} />
                        <span className="font-medium">{dimension}</span>
                      </div>
                      <span className="text-lg font-bold">
                        {typeof score === 'number' ? score.toFixed(1) : score}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Recommended Next Steps</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {feedbackReport.nextSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="text-muted-foreground">{step}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              size="lg"
              onClick={handleGoToToneAnalysis}
              className="flex-1"
            >
              <ArrowRight className="mr-2 h-5 w-5" />
              Continue to Tone Analysis
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push("/")}
              className="flex-1"
            >
              Start New Interview
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function EvaluationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        </div>
      }
    >
      <EvaluationPageContent />
    </Suspense>
  );
}
