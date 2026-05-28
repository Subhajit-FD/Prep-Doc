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

    // Set startedAt if not set yet
    if (!testPaper.startedAt) {
      testPaper.startedAt = new Date();
      await testPaper.save();
    }

    return NextResponse.json({ success: true, startedAt: testPaper.startedAt });
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}
