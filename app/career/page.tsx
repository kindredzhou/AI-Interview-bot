"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { Loader2, Home, BookOpen, Target } from "lucide-react";

interface CareerReport {
  recommendations: string[];
  resources: string[];
}

function CareerPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  const [careerReport, setCareerReport] = useState<CareerReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      router.push("/");
      return;
    }

    loadCareerReport();
  }, [sessionId]);

  const loadCareerReport = async () => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/career/generate?sessionId=${sessionId}`);

      if (!response.ok) {
        throw new Error("Failed to load career advice");
      }

      const data = await response.json();
      setCareerReport(data.careerReport);
    } catch (error) {
      console.error("Error loading career report:", error);
      alert("Failed to load career advice");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
            <p className="text-lg">Generating personalized career advice...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!careerReport) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">No career advice available</p>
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
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Target className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">Career Development Advice</h1>
            </div>
            <p className="text-muted-foreground">
              Personalized recommendations to help you improve and advance your career
            </p>
          </div>

          {/* Success Message */}
          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-green-500"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">Interview Complete!</h3>
                <p className="text-muted-foreground">
                  Great job completing your mock interview. Review the recommendations below to
                  continue improving your skills.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Personalized Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {careerReport.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-muted-foreground leading-relaxed">{recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Learning Resources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Recommended Learning Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {careerReport.resources.map((resource, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <BookOpen className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm">{resource}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              size="lg"
              onClick={() => router.push("/")}
              className="flex-1"
            >
              <Home className="mr-2 h-5 w-5" />
              Start New Interview
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push(`/evaluation?sessionId=${sessionId}`)}
              className="flex-1"
            >
              Review Evaluation
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CareerPage() {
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
      <CareerPageContent />
    </Suspense>
  );
}
