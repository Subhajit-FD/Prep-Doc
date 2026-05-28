import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import connectDB from "@/lib/db";
import { TestPaper } from "@/lib/models/TestPaper";
import { UserStreak } from "@/lib/models/UserStreak";
import DashboardClient from "@/components/dashboard/dashboard-client";

export default async function DashboardPage() {
  // 1. Check user authentication session on the server
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || !session.user) {
    redirect("/login");
  }

  // 2. Connect to database, verify and update streak
  await connectDB();

  const todayStr = new Date().toISOString().split("T")[0];
  
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

  let userStreak = await UserStreak.findOne({ userId: session.user.id });
  if (!userStreak) {
    userStreak = await UserStreak.create({
      userId: session.user.id,
      streakCount: 1,
      lastLoginDate: todayStr,
      loginDates: [todayStr],
    });
  } else {
    // If last login was yesterday, increment streak
    if (userStreak.lastLoginDate === yesterdayStr) {
      userStreak.streakCount += 1;
      userStreak.lastLoginDate = todayStr;
      if (!userStreak.loginDates.includes(todayStr)) {
        userStreak.loginDates.push(todayStr);
      }
      await userStreak.save();
    } 
    // If last login was before yesterday, streak is broken (except if it was already today)
    else if (userStreak.lastLoginDate !== todayStr) {
      userStreak.streakCount = 1;
      userStreak.lastLoginDate = todayStr;
      if (!userStreak.loginDates.includes(todayStr)) {
        userStreak.loginDates.push(todayStr);
      }
      await userStreak.save();
    }
  }

  // Calculate last 7 days login status
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    last7Days.push({
      dateStr,
      dayName: d.toLocaleDateString("en-US", { weekday: "short" }), // e.g. "Mon"
      hasLoggedIn: userStreak.loginDates.includes(dateStr),
    });
  }

  const streakData = {
    streakCount: userStreak.streakCount,
    lastLoginDate: userStreak.lastLoginDate,
    last7Days,
  };

  // 3. Fetch user's test history
  const testPapers = await TestPaper.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .exec();

  // 3. Compute overall analytics
  const totalTests = testPapers.length;
  const completedTests = testPapers.filter((t) => t.status === "completed");
  const totalCompleted = completedTests.length;
  
  let totalSolved = 0;
  let totalCorrect = 0;

  completedTests.forEach((t) => {
    totalSolved += t.questionsCount;
    totalCorrect += t.score || 0;
  });

  const averageSuccessRate = totalSolved > 0 
    ? Math.round((totalCorrect / totalSolved) * 100) 
    : 0;

  // 4. Compute performance by topic
  const topicStats: Record<string, { solved: number; correct: number }> = {};
  
  completedTests.forEach((t) => {
    const topicName = t.topic;
    if (!topicStats[topicName]) {
      topicStats[topicName] = { solved: 0, correct: 0 };
    }
    topicStats[topicName].solved += t.questionsCount;
    topicStats[topicName].correct += t.score || 0;
  });

  const topicBreakdown = Object.entries(topicStats).map(([name, stats]) => ({
    name,
    successRate: Math.round((stats.correct / stats.solved) * 100),
    solved: stats.solved,
    correct: stats.correct,
  })).sort((a, b) => b.successRate - a.successRate);

  // 5. Format database tests for the client side component
  const initialTests = testPapers.map((tp) => ({
    id: tp._id.toString(),
    topic: tp.topic,
    questionsCount: tp.questionsCount,
    timeLimit: tp.timeLimit,
    status: tp.status,
    score: tp.score,
    percentage: tp.percentage,
    createdAt: tp.createdAt.toISOString(),
  }));

  return (
    <DashboardClient
      initialTests={initialTests}
      analytics={{
        totalTests,
        totalCompleted,
        totalSolved,
        totalCorrect,
        averageSuccessRate,
      }}
      topicBreakdown={topicBreakdown}
      user={{
        name: session.user.name || "Student",
        email: session.user.email,
      }}
      streak={streakData}
    />
  );
}
