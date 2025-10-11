import { pgTable, text, timestamp, jsonb, integer, uuid, serial } from "drizzle-orm/pg-core";

// Users table - extends Supabase auth.users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  fullName: text("full_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Interview sessions
export const interviewSessions = pgTable("interview_sessions", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  jobRole: text("job_role").notNull(),
  jobLevel: text("job_level").notNull(),
  jobDescription: text("job_description"),
  resume: text("resume"),
  jdKeywords: jsonb("jd_keywords").$type<string[]>(),
  status: text("status").notNull().default("in_progress"), // in_progress, completed
  startTime: timestamp("start_time").defaultNow().notNull(),
  endTime: timestamp("end_time"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Questions (A1 Output)
export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => interviewSessions.id, { onDelete: "cascade" }),
  questionId: text("question_id").notNull(), // e.g., "devops-1"
  text: text("text").notNull(),
  derivedFromJD: jsonb("derived_from_jd").$type<string[]>(),
  hints: jsonb("hints").$type<string[]>(),
  rubric: jsonb("rubric").$type<{
    dimensions: Array<{
      name: string;
      weight: number;
    }>;
  }>().notNull(),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Evaluations (A2 Output)
export const evaluations = pgTable("evaluations", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => interviewSessions.id, { onDelete: "cascade" }),
  questionId: integer("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  userAnswer: text("user_answer").notNull(),
  overallScore: integer("overall_score").notNull(), // stored as int (3.8 = 38)
  dimensionScores: jsonb("dimension_scores").$type<Record<string, number>>().notNull(),
  strengths: jsonb("strengths").$type<string[]>().notNull(),
  improvements: jsonb("improvements").$type<string[]>().notNull(),
  redFlags: jsonb("red_flags").$type<string[]>(),
  sampleBetterAnswer: text("sample_better_answer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Follow-up questions (A4 Output)
export const followUps = pgTable("follow_ups", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => interviewSessions.id, { onDelete: "cascade" }),
  questionId: integer("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  evaluationId: integer("evaluation_id").notNull().references(() => evaluations.id, { onDelete: "cascade" }),
  followUpQuestion: text("follow_up_question").notNull(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Feedback reports (A3 Output)
export const feedbackReports = pgTable("feedback_reports", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => interviewSessions.id, { onDelete: "cascade" }),
  overall: integer("overall").notNull(), // stored as int (4.0 = 40)
  radar: jsonb("radar").$type<Record<string, number>>().notNull(),
  recap: text("recap").notNull(),
  nextSteps: jsonb("next_steps").$type<string[]>().notNull(),
  downloadableMarkdown: text("downloadable_markdown").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tone reports (A5 Output)
export const toneReports = pgTable("tone_reports", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => interviewSessions.id, { onDelete: "cascade" }),
  transcript: text("transcript").notNull(),
  fluency: integer("fluency").notNull(), // stored as int (4.3 = 43)
  confidence: integer("confidence").notNull(),
  pronunciation: integer("pronunciation").notNull(),
  feedback: text("feedback").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Career reports (A6 Output)
export const careerReports = pgTable("career_reports", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => interviewSessions.id, { onDelete: "cascade" }),
  recommendations: jsonb("recommendations").$type<string[]>().notNull(),
  resources: jsonb("resources").$type<string[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Types (inferred from schema)
export type User = typeof users.$inferSelect;
export type InterviewSession = typeof interviewSessions.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Evaluation = typeof evaluations.$inferSelect;
export type FollowUp = typeof followUps.$inferSelect;
export type FeedbackReport = typeof feedbackReports.$inferSelect;
export type ToneReport = typeof toneReports.$inferSelect;
export type CareerReport = typeof careerReports.$inferSelect;
