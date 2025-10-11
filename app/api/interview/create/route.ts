import { NextRequest, NextResponse } from "next/server";
import { db, interviewSessions, users } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { parseFileToText, extractJDKeywords } from "@/lib/utils/file-parser";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Ensure user exists in our users table
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    if (existingUser.length === 0) {
      // Create user record
      await db.insert(users).values({
        id: user.id,
        email: user.email || "",
        fullName: user.user_metadata?.full_name || null,
      });
    }

    const formData = await request.formData();
    const jobRole = formData.get("jobRole") as string;
    const jobLevel = formData.get("jobLevel") as string;
    const resumeFile = formData.get("resume") as File | null;
    const jdFile = formData.get("jobDescription") as File | null;

    if (!jobRole || !jobLevel) {
      return NextResponse.json(
        { error: "Job role and level are required" },
        { status: 400 }
      );
    }

    // Parse files server-side
    let resumeText = "";
    let jdText = "";
    let keywords: string[] = [];

    if (resumeFile) {
      try {
        resumeText = await parseFileToText(resumeFile);
      } catch (error) {
        console.error("Error parsing resume:", error);
      }
    }

    if (jdFile) {
      try {
        jdText = await parseFileToText(jdFile);
        keywords = extractJDKeywords(jdText);
      } catch (error) {
        console.error("Error parsing JD:", error);
      }
    }

    // Create interview session in database
    const [session] = await db
      .insert(interviewSessions)
      .values({
        userId: user.id,
        jobRole,
        jobLevel,
        resume: resumeText || null,
        jobDescription: jdText || null,
        jdKeywords: keywords.length > 0 ? keywords : null,
        status: "in_progress",
      })
      .returning();

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error("Error creating interview session:", error);
    return NextResponse.json(
      { error: "Failed to create interview session" },
      { status: 500 }
    );
  }
}
