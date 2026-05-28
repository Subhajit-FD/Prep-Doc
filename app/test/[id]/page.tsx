import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import connectDB from "@/lib/db";
import { TestPaper } from "@/lib/models/TestPaper";
import TestClient from "@/components/test/test-client";
import TestLoader from "@/components/test/test-loader";
import { WarningIcon } from "@phosphor-icons/react/dist/ssr/Warning";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function TestPage({ params }: PageProps) {
  // 1. Authenticate user
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || !session.user) {
    redirect("/login");
  }

  const { id } = await params;

  // 2. Fetch test paper from database
  await connectDB();
  const testPaper = await TestPaper.findById(id);

  if (!testPaper) {
    redirect("/dashboard");
  }

  // 3. Verify ownership
  if (testPaper.userId !== session.user.id) {
    redirect("/dashboard");
  }

  // 4. Handle "generating" state
  if (testPaper.status === "generating") {
    return <TestLoader testId={id} />;
  }

  // 5. Handle "failed" state
  if (testPaper.status === "failed") {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,#301111,transparent_60%)] opacity-30 pointer-events-none z-0" />
        <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-sm">
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-full text-destructive mb-6 animate-pulse">
            <WarningIcon size={36} />
          </div>
          <h1 className="text-xl font-bold tracking-wide">Test Generation Failed</h1>
          <p className="text-xs text-white/40 mt-2">
            PrepDoc AI was unable to generate your exam paper. This can happen if the AI model fails or if there is a network issue.
          </p>
          <Link href="/dashboard" className="mt-8">
            <Button className="bg-white text-black hover:bg-white/90 text-xs font-bold rounded-xl flex items-center gap-1.5 px-4 cursor-pointer">
              <ArrowLeftIcon size={14} />
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // 6. Handle "ready" (live exam) state and enforce timing
  let remainingTime = testPaper.timeLimit;
  if (testPaper.status === "ready") {
    const now = new Date();
    
    if (testPaper.startedAt) {
      const elapsed = Math.floor((now.getTime() - testPaper.startedAt.getTime()) / 1000);
      remainingTime = testPaper.timeLimit - elapsed;
    }

    // Server-side auto-submit if time has run out
    if (remainingTime <= 0) {
      testPaper.status = "completed";
      testPaper.completedAt = now;
      testPaper.timeTaken = testPaper.timeLimit;

      // Calculate score based on answers saved so far
      let score = 0;
      for (let i = 0; i < testPaper.questions.length; i++) {
        const correctIdx = testPaper.questions[i].correctAnswerIndex;
        const userIdx = testPaper.userAnswers[i];
        if (userIdx !== null && userIdx !== undefined) {
          const parsedUserIdx = parseInt(userIdx as any, 10);
          if (parsedUserIdx === correctIdx) {
            score += 1;
          } else {
            score -= 0.5;
          }
        }
      }

      testPaper.score = score;
      testPaper.percentage = Math.max(0, Math.round((score / testPaper.questionsCount) * 100));
      await testPaper.save();
      
      remainingTime = 0;
    }
  }

  // 7. Format questions for safety
  const formattedQuestions = testPaper.questions.map((q: any) => ({
    question: q.question,
    options: q.options,
    correctAnswerIndex: q.correctAnswerIndex,
    explanation: q.explanation,
  }));

  // 8. Render interactive client test/review
  return (
    <TestClient
      testId={id}
      topic={testPaper.topic}
      questionsCount={testPaper.questionsCount}
      timeLimit={testPaper.timeLimit}
      status={testPaper.status}
      questions={formattedQuestions}
      initialAnswers={testPaper.userAnswers}
      remainingTime={remainingTime}
      score={testPaper.score}
      percentage={testPaper.percentage}
      timeTaken={testPaper.timeTaken}
      completedAt={testPaper.completedAt ? testPaper.completedAt.toISOString() : undefined}
    />
  );
}
