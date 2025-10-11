"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileUpload } from "@/components/file-upload";
import { Loader2, Sparkles } from "lucide-react";

const JOB_ROLES = [
  "Software Engineer",
  "DevOps Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Engineer",
  "Machine Learning Engineer",
  "Product Manager",
  "System Administrator",
  "Site Reliability Engineer",
];

const JOB_LEVELS = [
  "Intern",
  "Junior (0-2 years)",
  "Mid-Level (2-5 years)",
  "Senior (5-8 years)",
  "Staff/Principal (8+ years)",
  "Engineering Manager",
];

export default function Home() {
  const router = useRouter();
  const [jobRole, setJobRole] = useState("");
  const [jobLevel, setJobLevel] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartInterview = async () => {
    if (!jobRole || !jobLevel) {
      alert("Please select both job role and level");
      return;
    }

    setIsLoading(true);

    try {
      // Create FormData to send files to API
      const formData = new FormData();
      formData.append("jobRole", jobRole);
      formData.append("jobLevel", jobLevel);

      if (resumeFile) {
        formData.append("resume", resumeFile);
      }

      if (jdFile) {
        formData.append("jobDescription", jdFile);
      }

      // Create interview session
      const response = await fetch("/api/interview/create", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to create interview session");
      }

      const { sessionId } = await response.json();

      // Navigate to interview page
      router.push(`/interview?sessionId=${sessionId}`);
    } catch (error) {
      console.error("Error starting interview:", error);
      alert("Failed to start interview. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-10 w-10 text-primary" />
            <h1 className="text-5xl font-bold tracking-tight">AI Interview Coach</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Practice real interview scenarios with AI-powered feedback. Get instant scoring,
            personalized improvement tips, and ace your next interview.
          </p>
        </div>

        {/* Main Form */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Start Your Mock Interview</CardTitle>
            <CardDescription>
              Select your target role and optionally upload your résumé and job description for
              personalized questions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Job Role Selection */}
            <div className="space-y-2">
              <Label htmlFor="job-role">Target Job Role *</Label>
              <Select value={jobRole} onValueChange={setJobRole}>
                <SelectTrigger id="job-role">
                  <SelectValue placeholder="Select a job role" />
                </SelectTrigger>
                <SelectContent>
                  {JOB_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Job Level Selection */}
            <div className="space-y-2">
              <Label htmlFor="job-level">Experience Level *</Label>
              <Select value={jobLevel} onValueChange={setJobLevel}>
                <SelectTrigger id="job-level">
                  <SelectValue placeholder="Select your experience level" />
                </SelectTrigger>
                <SelectContent>
                  {JOB_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Resume Upload */}
            <FileUpload
              label="Upload Résumé (Optional)"
              onFileSelect={setResumeFile}
              onFileRemove={() => setResumeFile(null)}
              currentFile={resumeFile}
            />

            {/* JD Upload */}
            <FileUpload
              label="Upload Job Description (Optional)"
              onFileSelect={setJdFile}
              onFileRemove={() => setJdFile(null)}
              currentFile={jdFile}
            />

            {/* Start Button */}
            <Button
              size="lg"
              className="w-full"
              onClick={handleStartInterview}
              disabled={isLoading || !jobRole || !jobLevel}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Interview...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Interview
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI-Generated Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Get realistic, role-specific questions tailored to your experience level and job description.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Instant Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Receive detailed scoring across multiple dimensions with actionable improvement tips.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tone Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Analyze your communication style, confidence, and fluency to present yourself better.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-sm text-muted-foreground">
          <p>Powered by Claude 4.5, GPT-4o, Gemini 1.5 Pro, and Mistral Large</p>
        </div>
      </div>
    </main>
  );
}
