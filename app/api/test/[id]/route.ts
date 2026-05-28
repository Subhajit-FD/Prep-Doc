import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { TestPaper } from "@/lib/models/TestPaper";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const testPaper = await TestPaper.findById(id);

    if (!testPaper) {
      return NextResponse.json({ error: "Test paper not found" }, { status: 404 });
    }

    if (testPaper.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    return NextResponse.json({
      id: testPaper._id,
      topic: testPaper.topic,
      questionsCount: testPaper.questionsCount,
      timeLimit: testPaper.timeLimit,
      status: testPaper.status,
      score: testPaper.score,
      percentage: testPaper.percentage,
      createdAt: testPaper.createdAt,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const testPaper = await TestPaper.findById(id);

    if (!testPaper) {
      return NextResponse.json({ error: "Test paper not found" }, { status: 404 });
    }

    if (testPaper.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    await TestPaper.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}
