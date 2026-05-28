import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { TestPaper } from "@/lib/models/TestPaper";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate user
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Test ID is required" }, { status: 400 });
    }

    // 2. Parse request body
    const body = await req.json().catch(() => ({}));
    const { userAnswers, timeTaken } = body;

    if (!userAnswers || !Array.isArray(userAnswers)) {
      return NextResponse.json(
        { error: "userAnswers array is required" },
        { status: 400 }
      );
    }

    const duration = parseInt(timeTaken, 10);
    if (isNaN(duration) || duration < 0) {
      return NextResponse.json(
        { error: "Invalid timeTaken value" },
        { status: 400 }
      );
    }

    // 3. Connect to database and find the test paper
    await connectDB();
    const testPaper = await TestPaper.findById(id);

    if (!testPaper) {
      return NextResponse.json({ error: "Test paper not found" }, { status: 404 });
    }

    // 4. Validate ownership and current status
    if (testPaper.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    if (testPaper.status !== "ready") {
      return NextResponse.json(
        { error: `This test cannot be submitted (Current status: ${testPaper.status})` },
        { status: 400 }
      );
    }

    // Ensure answers array length matches questions count
    if (userAnswers.length !== testPaper.questions.length) {
      return NextResponse.json(
        { error: `Answers array length must match questions count (${testPaper.questions.length})` },
        { status: 400 }
      );
    }

    // 5. Calculate score
    let score = 0;
    for (let i = 0; i < testPaper.questions.length; i++) {
      const correctIdx = testPaper.questions[i].correctAnswerIndex;
      const userIdx = userAnswers[i];
      if (userIdx !== null && userIdx !== undefined) {
        const parsedUserIdx = parseInt(userIdx as any, 10);
        if (parsedUserIdx === correctIdx) {
          score += 1;
        } else {
          score -= 0.5;
        }
      }
    }

    const percentage = Math.max(0, Math.round((score / testPaper.questionsCount) * 100));

    // 6. Update TestPaper document
    testPaper.userAnswers = userAnswers;
    testPaper.score = score;
    testPaper.percentage = percentage;
    testPaper.timeTaken = duration;
    testPaper.status = "completed";
    testPaper.completedAt = new Date();

    await testPaper.save();

    return NextResponse.json({
      success: true,
      score,
      percentage,
      status: testPaper.status,
    });
  } catch (error: any) {
    console.error("Error in test submission route:", error);
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}
