"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { Loader2, ArrowRight, Mic } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface ToneReport {
  fluency: number;
  confidence: number;
  pronunciation: number;
  feedback: string;
}

function TonePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  const [toneReport, setToneReport] = useState<ToneReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      router.push("/");
      return;
    }

    loadToneReport();
  }, [sessionId]);

  const loadToneReport = async () => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/tone/generate?sessionId=${sessionId}`);

      if (!response.ok) {
        throw new Error("Failed to load tone report");
      }

      const data = await response.json();
      setToneReport(data.toneReport);
    } catch (error) {
      console.error("Error loading tone report:", error);
      alert("Failed to load tone analysis");
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToCareer = () => {
    router.push(`/career?sessionId=${sessionId}`);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
            <p className="text-lg">Analyzing your tone and delivery...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!toneReport) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">No tone analysis available</p>
            <Button className="mt-4" onClick={() => router.push("/")}>
              Return to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 4.0) return "text-green-500";
    if (score >= 3.0) return "text-orange-500";
    return "text-red-500";
  };

  const getProgressColor = (score: number) => {
    if (score >= 4.0) return "bg-green-500";
    if (score >= 3.0) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />

      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Mic className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">Tone & Delivery Analysis</h1>
            </div>
            <p className="text-muted-foreground">
              Analysis of your communication style, confidence, and fluency
            </p>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Fluency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className={`text-4xl font-bold ${getScoreColor(toneReport.fluency)}`}>
                    {toneReport.fluency.toFixed(1)}
                    <span className="text-lg text-muted-foreground">/5.0</span>
                  </div>
                  <Progress
                    value={(toneReport.fluency / 5) * 100}
                    className="h-2"
                  />
                  <p className="text-sm text-muted-foreground">
                    Speech flow and pacing
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Confidence</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className={`text-4xl font-bold ${getScoreColor(toneReport.confidence)}`}>
                    {toneReport.confidence.toFixed(1)}
                    <span className="text-lg text-muted-foreground">/5.0</span>
                  </div>
                  <Progress
                    value={(toneReport.confidence / 5) * 100}
                    className="h-2"
                  />
                  <p className="text-sm text-muted-foreground">
                    Assertiveness and clarity
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pronunciation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className={`text-4xl font-bold ${getScoreColor(toneReport.pronunciation)}`}>
                    {toneReport.pronunciation.toFixed(1)}
                    <span className="text-lg text-muted-foreground">/5.0</span>
                  </div>
                  <Progress
                    value={(toneReport.pronunciation / 5) * 100}
                    className="h-2"
                  />
                  <p className="text-sm text-muted-foreground">
                    Articulation and clarity
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Feedback */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {toneReport.feedback}
              </p>
            </CardContent>
          </Card>

          {/* Action Button */}
          <Button
            size="lg"
            onClick={handleContinueToCareer}
            className="w-full"
          >
            <ArrowRight className="mr-2 h-5 w-5" />
            Continue to Career Advice
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function TonePage() {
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
      <TonePageContent />
    </Suspense>
  );
}
