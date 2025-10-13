// File parsing utilities for résumé and job description uploads
// Note: This file should only be used on the server side (API routes)

export async function parseFileToText(file: File): Promise<string> {
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  try {
    if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
      return await parsePDF(file);
    } else if (
      fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith(".docx")
    ) {
      return await parseDOCX(file);
    } else if (fileType === "text/plain" || fileName.endsWith(".txt")) {
      return await parseTXT(file);
    } else {
      throw new Error(`Unsupported file type: ${fileType}`);
    }
  } catch (error) {
    console.error("File parsing error:", error);
    throw new Error("Failed to parse file. Please try a different format.");
  }
}

async function parsePDF(file: File): Promise<string> {
  const pdfParseModule = await import("pdf-parse");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfParse = (pdfParseModule as any).default || pdfParseModule;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const data = await pdfParse(buffer);
  return data.text;
}

async function parseDOCX(file: File): Promise<string> {
  const mammoth = (await import("mammoth")).default;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

async function parseTXT(file: File): Promise<string> {
  return await file.text();
}

// Extract keywords from JD text using simple NLP
export function extractJDKeywords(jdText: string): string[] {
  // Common technical skills, tools, and keywords to look for
  const commonSkills = [
    "kubernetes",
    "docker",
    "aws",
    "azure",
    "gcp",
    "terraform",
    "ci/cd",
    "jenkins",
    "github actions",
    "python",
    "java",
    "javascript",
    "typescript",
    "react",
    "node.js",
    "sql",
    "nosql",
    "mongodb",
    "postgresql",
    "redis",
    "microservices",
    "api",
    "rest",
    "graphql",
    "agile",
    "scrum",
    "devops",
    "sre",
    "monitoring",
    "prometheus",
    "grafana",
    "elasticsearch",
    "kafka",
    "rabbitmq",
    "linux",
    "bash",
    "git",
    "system design",
    "distributed systems",
    "scalability",
    "security",
    "testing",
    "tdd",
    "machine learning",
    "ml",
    "ai",
    "data structures",
    "algorithms",
    "cloud",
    "serverless",
    "lambda",
    "containers",
  ];

  const lowerText = jdText.toLowerCase();
  const keywords: string[] = [];

  // Extract common skills that appear in the text
  for (const skill of commonSkills) {
    if (lowerText.includes(skill.toLowerCase())) {
      keywords.push(skill);
    }
  }

  // Extract capitalized words (likely technologies or proper nouns)
  const words = jdText.match(/\b[A-Z][a-z]+(?:[A-Z][a-z]+)*\b/g) || [];
  const uniqueWords = [...new Set(words)]
    .filter((word) => word.length > 3)
    .slice(0, 5);

  // Combine and deduplicate
  const allKeywords = [...new Set([...keywords, ...uniqueWords])];

  // Return top 10 keywords
  return allKeywords.slice(0, 10);
}

// Truncate text to token limit (rough estimate: 1 token ≈ 4 characters)
export function truncateToTokenLimit(text: string, maxTokens: number = 2000): string {
  const maxChars = maxTokens * 4;
  if (text.length <= maxChars) {
    return text;
  }
  return text.slice(0, maxChars) + "...";
}
