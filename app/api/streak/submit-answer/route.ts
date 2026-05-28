import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import connectDB from "@/lib/db";
import { UserStreak } from "@/lib/models/UserStreak";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // 2. Parse request body
    const body = await req.json().catch(() => ({}));
    const { date, answerIndex } = body;

    if (!date || typeof date !== "string") {
      return NextResponse.json({ error: "Date is required" }, { status: 400 });
    }

    const idx = parseInt(answerIndex, 10);
    if (isNaN(idx) || idx < 0 || idx > 3) {
      return NextResponse.json({ error: "Invalid answerIndex" }, { status: 400 });
    }

    // 3. Connect to database
    await connectDB();

    // 4. Find streak document
    const userStreak = await UserStreak.findOne({ userId });
    if (!userStreak) {
      return NextResponse.json({ error: "User streak not found" }, { status: 404 });
    }

    // 5. Get and update daily reward subdocument
    const reward = userStreak.dailyRewards.get(date);
    if (!reward) {
      return NextResponse.json({ error: "Daily reward not found for this date" }, { status: 404 });
    }

    // If already answered, do not overwrite or just overwrite
    reward.userAnswerIndex = idx;
    userStreak.dailyRewards.set(date, reward);

    await userStreak.save();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in submit-answer endpoint:", error);
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}
