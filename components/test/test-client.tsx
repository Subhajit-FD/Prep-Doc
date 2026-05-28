"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Clock as ClockIcon, 
  CaretLeft as CaretLeftIcon, 
  CaretRight as CaretRightIcon, 
  Check as CheckIcon, 
  X as XIcon, 
  Brain as BrainIcon, 
  ClipboardText as ClipboardTextIcon, 
  ArrowLeft as ArrowLeftIcon, 
  CheckCircle as CheckCircleIcon, 
  Warning as WarningIcon
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Question {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

interface TestClientProps {
  testId: string;
  topic: string;
  questionsCount: number;
  timeLimit: number; // in seconds
  status: "ready" | "completed";
  questions: Question[];
  initialAnswers: (number | null)[];
  remainingTime: number; // in seconds
  score?: number;
  percentage?: number;
  timeTaken?: number;
  completedAt?: string;
}

export default function TestClient({
  testId,
  topic,
  questionsCount,
  timeLimit,
  status,
  questions,
  initialAnswers,
  remainingTime,
  score,
  percentage,
  timeTaken,
  completedAt
}: TestClientProps) {
  const router = useRouter();
  
  // Interactive test states
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    initialAnswers.length === questionsCount ? initialAnswers : new Array(questionsCount).fill(null)
  );
  const [timeLeft, setTimeLeft] = useState(remainingTime);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [skipped, setSkipped] = useState<boolean[]>(new Array(questionsCount).fill(false));
  const [hasStarted, setHasStarted] = useState(() => {
    return status === "completed" || remainingTime < timeLimit;
  });
  const [starting, setStarting] = useState(false);

  // Countdown timer effect
  useEffect(() => {
    if (status !== "ready" || !hasStarted || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          autoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status, hasStarted, timeLeft]);

  // Handle start test timer
  const handleStartTest = async () => {
    setStarting(true);
    try {
      const res = await fetch(`/api/test/${testId}/start`, {
        method: "POST",
      });
      if (!res.ok) {
        throw new Error("Failed to initialize exam timer");
      }
      setHasStarted(true);
      toast.success("Exam started! Good luck.");
    } catch (err: any) {
      toast.error(err.message || "An error occurred starting the test.");
    } finally {
      setStarting(false);
    }
  };

  const [pdfDownloading, setPdfDownloading] = useState(false);

  const downloadPDF = async () => {
    setPdfDownloading(true);
    try {
      const { default: TestPaperPDF } = await import("./test-pdf-document");
      const { pdf } = await import("@react-pdf/renderer");

      const blob = await pdf(
        <TestPaperPDF 
          topic={topic} 
          questions={questions} 
          questionsCount={questionsCount} 
          timeLimit={timeLimit} 
        />
      ).toBlob();

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${topic.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-exam.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success("PDF downloaded successfully!");
    } catch (err: any) {
      console.error("Failed to generate PDF:", err);
      toast.error("An error occurred while generating the PDF paper.");
    } finally {
      setPdfDownloading(false);
    }
  };

  // Handle option selection
  const handleSelectOption = (optionIndex: number) => {
    if (status !== "ready") return;
    setAnswers((prev) => {
      const next = [...prev];
      next[activeIdx] = optionIndex;
      return next;
    });
    // Remove from skipped list if answered
    setSkipped((prev) => {
      const next = [...prev];
      next[activeIdx] = false;
      return next;
    });
  };

  // Handle skip question
  const handleSkip = () => {
    if (status !== "ready") return;
    setSkipped((prev) => {
      const next = [...prev];
      next[activeIdx] = true;
      return next;
    });
    setAnswers((prev) => {
      const next = [...prev];
      next[activeIdx] = null;
      return next;
    });
    // Automatically advance
    if (activeIdx < questionsCount - 1) {
      setActiveIdx((prev) => prev + 1);
    }
  };

  // Score submission
  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError("");
    const actualTimeTaken = timeLimit - timeLeft;

    try {
      const res = await fetch(`/api/test/${testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userAnswers: answers,
          timeTaken: actualTimeTaken,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit exam");
      }

      toast.success("Exam submitted successfully!");
      router.refresh();
    } catch (err: any) {
      const errMsg = err.message || "An error occurred";
      setSubmitError(errMsg);
      toast.error(errMsg);
      setSubmitting(false);
      setShowSubmitConfirm(false);
    }
  };

  // Auto-submit when timer expires
  const autoSubmit = async () => {
    setSubmitting(true);
    toast.info("Time is up! Submitting your answers automatically...");
    try {
      await fetch(`/api/test/${testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userAnswers: answers,
          timeTaken: timeLimit, // used all time
        }),
      });
      router.refresh();
    } catch (err) {
      console.error("Auto submit failed:", err);
      // Even if network fails, reload page to fetch server-computed submission
      router.refresh();
    }
  };

  // Timer format (MM:SS)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Score analysis colors
  const getScoreColor = (p: number) => {
    if (p >= 75) return "text-emerald-400 border-emerald-500/20 bg-emerald-500/10";
    if (p >= 50) return "text-primary border-primary/20 bg-primary/10";
    return "text-destructive border-destructive/20 bg-destructive/10";
  };

  // Review mode options style
  const getReviewOptionStyle = (qIdx: number, optIdx: number) => {
    const correctIdx = questions[qIdx].correctAnswerIndex;
    const userSelectedIdx = answers[qIdx];
    
    // Correct Option
    if (optIdx === correctIdx) {
      return "border-emerald-500 bg-emerald-500/15 text-emerald-300 font-semibold";
    }
    // User Selected Wrong Option
    if (userSelectedIdx === optIdx && userSelectedIdx !== correctIdx) {
      return "border-destructive bg-destructive/15 text-destructive-foreground";
    }
    // Default unselected options
    return "border-white/5 bg-white/5 opacity-50";
  };

  // Active exam options style
  const getActiveOptionStyle = (optIdx: number) => {
    if (answers[activeIdx] === optIdx) {
      return "border-primary bg-primary/10 text-primary-foreground font-semibold shadow-lg shadow-primary/5";
    }
    return "border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10";
  };

  // ACTIVE EXAM INTERFACE
  if (status === "ready") {
    const currentQuestion = questions[activeIdx];
    const answeredCount = answers.filter((a) => a !== null).length;

    if (!hasStarted) {
      return (
        <div className="relative min-h-screen bg-black text-white pt-24 pb-20 px-4 md:px-8 flex items-center justify-center">
          {/* Background radial glow */}
          <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,#114030,transparent_60%)] opacity-30 pointer-events-none z-0" />

          <div className="relative z-10 w-full max-w-2xl bg-zinc-950/70 border border-white/10 rounded-3xl backdrop-blur-md p-6 md:p-10 shadow-2xl text-center">
            <div className="size-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ClipboardTextIcon size={32} className="text-primary animate-pulse" />
            </div>

            <span className="px-3 py-1 bg-white/5 text-[10px] text-white/60 rounded-full font-semibold border border-white/5 uppercase tracking-wider">
              AIIMS Practice Exam
            </span>

            <h1 className="text-2xl md:text-3xl font-extrabold mt-4 mb-2 tracking-tight">{topic}</h1>
            
            <div className="grid grid-cols-3 gap-3 my-6 max-w-md mx-auto">
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <div className="text-white/40 text-[10px] uppercase font-bold tracking-wider">Questions</div>
                <div className="text-lg font-bold mt-1 text-white">{questionsCount} MCQs</div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <div className="text-white/40 text-[10px] uppercase font-bold tracking-wider">Time Limit</div>
                <div className="text-lg font-bold mt-1 text-white">{Math.round(timeLimit / 60)} Mins</div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <div className="text-white/40 text-[10px] uppercase font-bold tracking-wider">Marking</div>
                <div className="text-lg font-bold mt-1 text-primary">+1 / -0.5</div>
              </div>
            </div>

            <div className="text-left bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
                <WarningIcon className="text-primary" />
                Important Candidate Instructions
              </h3>
              <ul className="flex flex-col gap-4 text-sm text-white/80">
                <li className="flex items-start gap-3">
                  <span className="size-6 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-primary mt-0.5">
                    1
                  </span>
                  <span className="leading-relaxed text-xs">
                    Each question carries equal Marks. There is a negative marking of 1/3 to 1/4 marks for each wrong answer in the actual exam grid. However, for now, it will be <strong>0.5</strong> marks deducted for each wrong answer.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="size-6 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-primary mt-0.5">
                    2
                  </span>
                  <span className="leading-relaxed text-xs">
                    Detailed summary will be provided at the end of the submission.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="size-6 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-primary mt-0.5">
                    3
                  </span>
                  <span className="leading-relaxed text-xs">
                    Once started, the exam timer cannot be paused or reset. If you exit or reload the page, the countdown will continue.
                  </span>
                </li>
              </ul>
            </div>

            <Button
              onClick={handleStartTest}
              disabled={starting}
              className="w-full md:w-auto md:px-12 py-6 bg-primary text-primary-foreground hover:bg-primary/95 font-bold text-sm rounded-xl shadow-lg shadow-primary/10 cursor-pointer"
            >
              {starting ? "Starting Exam..." : "Start Practice Exam"}
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="relative min-h-screen bg-black text-white pt-24 pb-20 px-4 md:px-8">
        {/* Background radial glow */}
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_30%,#114030,transparent_60%)] opacity-30 pointer-events-none z-0" />

        <div className="max-w-6xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Question Area */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            
            {/* Header info bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl gap-4">
              <div>
                <span className="text-white/40 text-[10px] uppercase font-bold tracking-wider">AIIMS MCQ Practice Exam</span>
                <h1 className="text-lg md:text-xl font-bold truncate mt-0.5">{topic}</h1>
              </div>
              {/* Timer & Progress */}
              <div className="flex items-center gap-4 shrink-0">
                <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
                  <ClockIcon size={16} className={timeLeft < 60 ? "text-destructive animate-pulse" : "text-primary"} />
                  <span className={`font-mono text-sm font-bold ${timeLeft < 60 ? "text-destructive" : ""}`}>
                    {formatTime(timeLeft)}
                  </span>
                </div>
                <div className="text-xs text-white/60 text-right">
                  <span className="font-bold text-white">{answeredCount}</span> / {questionsCount} answered
                </div>
              </div>
            </div>

            {/* Question Card */}
            <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 min-h-[300px] flex flex-col justify-between">
              <div>
                {/* Question metadata */}
                <div className="flex justify-between items-center mb-6">
                  <span className="px-3 py-1 bg-white/5 text-xs text-white/60 rounded-full font-semibold border border-white/5">
                    Question {activeIdx + 1} of {questionsCount}
                  </span>
                </div>

                {/* Question Text */}
                <h2 className="text-base md:text-lg font-medium leading-relaxed mb-8 select-none">
                  {currentQuestion.question}
                </h2>

                {/* Options List */}
                <div className="flex flex-col gap-3">
                  {currentQuestion.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left px-5 py-4 border rounded-xl text-sm transition-all flex items-start gap-3 cursor-pointer ${getActiveOptionStyle(
                        idx
                      )}`}
                    >
                      <span className="size-5 rounded-full border border-white/20 flex items-center justify-center shrink-0 text-xs font-bold bg-white/5 text-white/50 group-hover:border-primary">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-snug select-none">{option}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation controls */}
              <div className="flex items-center justify-between mt-10 pt-6 border-t border-white/10">
                <Button
                  onClick={() => setActiveIdx((prev) => Math.max(0, prev - 1))}
                  disabled={activeIdx === 0}
                  variant="outline"
                  className="border-white/10 hover:bg-white/10 text-white flex items-center gap-1.5 px-4 rounded-xl cursor-pointer"
                >
                  <CaretLeftIcon size={16} weight="bold" />
                  Previous
                </Button>

                <Button
                  onClick={handleSkip}
                  variant="ghost"
                  className="text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10 rounded-xl px-4 py-2 cursor-pointer font-semibold"
                >
                  Skip Question
                </Button>

                {activeIdx < questionsCount - 1 ? (
                  <Button
                    onClick={() => setActiveIdx((prev) => Math.min(questionsCount - 1, prev + 1))}
                    className="bg-white text-black hover:bg-white/90 flex items-center gap-1.5 px-5 rounded-xl font-bold cursor-pointer"
                  >
                    Next
                    <CaretRightIcon size={16} weight="bold" />
                  </Button>
                ) : (
                  <Button
                    onClick={() => setShowSubmitConfirm(true)}
                    className="bg-primary text-primary-foreground hover:bg-primary/95 flex items-center gap-1.5 px-6 rounded-xl font-bold cursor-pointer"
                  >
                    Submit Exam
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Question Navigator Sidebar */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                <ClipboardTextIcon className="text-primary" />
                Exam Navigator
              </h3>

              {/* Navigator Grid */}
              <div className="grid grid-cols-5 gap-2.5 max-h-[250px] overflow-y-auto pr-1">
                {questions.map((_, idx) => {
                  const isAnswered = answers[idx] !== null;
                  const isSkipped = skipped[idx];
                  const isActive = activeIdx === idx;
                  
                  let buttonClass = "";
                  if (isActive) {
                    buttonClass = "bg-white text-black border-white hover:bg-white/95";
                  } else if (isAnswered) {
                    buttonClass = "bg-primary text-white border-primary hover:bg-primary/90";
                  } else if (isSkipped) {
                    buttonClass = "bg-yellow-500 text-white border-yellow-500 hover:bg-yellow-600";
                  } else {
                    buttonClass = "bg-white/5 border-white/10 text-white/40 hover:bg-white/10";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveIdx(idx)}
                      className={`aspect-square rounded-lg border text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${buttonClass}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-col gap-2 mt-6 pt-4 border-t border-white/10 text-xs text-white/50">
                <div className="flex items-center gap-2">
                  <div className="size-3 bg-white rounded border border-white" />
                  <span>Current Question</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="size-3 bg-primary rounded border border-primary" />
                  <span>Answered Question</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="size-3 bg-yellow-500 rounded border border-yellow-500" />
                  <span>Skipped Question</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="size-3 bg-white/5 rounded border border-white/10" />
                  <span>Unanswered Question</span>
                </div>
              </div>

              {/* Instant Submit Button */}
              <Button
                onClick={() => setShowSubmitConfirm(true)}
                className="w-full mt-6 py-4 bg-zinc-900 border border-white/10 text-white hover:bg-white/5 rounded-xl text-xs font-bold cursor-pointer"
              >
                Submit Exam Paper
              </Button>
            </div>
          </div>
        </div>

        {/* SUBMIT CONFIRMATION MODAL */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div 
              onClick={() => !submitting && setShowSubmitConfirm(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <div className="relative z-10 w-full max-w-md bg-zinc-950 border border-white/10 rounded-2xl p-6 text-white text-center shadow-2xl">
              <BrainIcon size={48} className="text-primary mx-auto mb-4 animate-bounce" />
              <h3 className="text-lg font-bold">Submit your exam?</h3>
              <p className="text-xs text-white/50 mt-2 max-w-xs mx-auto">
                {questionsCount - answeredCount > 0 ? (
                  <>
                    Are you sure you want to submit the test without answering{" "}
                    <span className="text-yellow-500 font-bold">
                      {questionsCount - answeredCount}/{questionsCount}
                    </span>{" "}
                    questions?
                  </>
                ) : (
                  <>
                    You have answered all{" "}
                    <span className="text-primary font-bold">{questionsCount}</span>{" "}
                    questions. Are you sure you want to submit the test?
                  </>
                )}
              </p>

              {submitError && (
                <div className="mt-4 p-2 bg-destructive/20 border border-destructive/30 rounded text-destructive text-xs">
                  {submitError}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <Button
                  onClick={() => setShowSubmitConfirm(false)}
                  disabled={submitting}
                  variant="outline"
                  className="flex-1 bg-white text-black rounded-xl cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/95 rounded-xl font-bold cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Yes, Submit"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // REVIEW RESULTS INTERFACE
  let correctCount = 0;
  let incorrectCount = 0;
  let skippedCount = 0;

  if (status === "completed") {
    questions.forEach((q, idx) => {
      const ans = answers[idx];
      if (ans === null || ans === undefined) {
        skippedCount++;
      } else if (ans === q.correctAnswerIndex) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    });
  }

  const formattedTimeTaken = () => {
    const secs = timeTaken || 0;
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}m ${s}s`;
  };

  return (
    <div className="relative min-h-screen bg-black text-white pt-24 pb-20 px-4 md:px-8">
      {/* Background radial glow */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_30%,#114030,transparent_60%)] opacity-30 pointer-events-none z-0" />

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Back Link */}
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white mb-6 transition-all">
          <ArrowLeftIcon size={14} />
          Back to Dashboard
        </Link>

        {/* Results Banner Card */}
        <div className="p-6 md:p-8 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-sm flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
          <div className="text-center md:text-left">
            <span className="text-primary text-[10px] uppercase font-bold tracking-wider">Exam Submitted Successfully</span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">{topic}</h1>
            <p className="text-xs text-white/40 mt-1">Review correct solutions and conceptual explanations below</p>
            <div className="mt-4 flex justify-center md:justify-start">
              <Button
                onClick={downloadPDF}
                disabled={pdfDownloading}
                className="bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-lg shadow-primary/10"
              >
                {pdfDownloading ? "Generating PDF..." : "Download PDF Paper 📄"}
              </Button>
            </div>
          </div>
          
          {/* Radial score layout or stats block */}
          <div className="flex items-center gap-6 shrink-0">
            <div className={`border p-4 md:p-6 rounded-2xl text-center min-w-[120px] ${getScoreColor(percentage || 0)}`}>
              <div className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {score} <span className="text-xs font-medium opacity-50">/ {questionsCount}</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider mt-1 opacity-70">
                {percentage}% Accuracy
              </div>
            </div>
            
            <div className="flex flex-col gap-2 text-xs text-white/50">
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon size={14} className="text-emerald-400" />
                <span>Correct: <strong className="text-white font-semibold">{correctCount}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <WarningIcon size={14} className="text-destructive" />
                <span>Incorrect: <strong className="text-white font-semibold">{incorrectCount}</strong></span>
              </div>
              {skippedCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <WarningIcon size={14} className="text-yellow-500" />
                  <span>Unattempted: <strong className="text-white font-semibold">{skippedCount}</strong></span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <ClockIcon size={14} className="text-primary" />
                <span>Time: <strong className="text-white font-semibold">{formattedTimeTaken()}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Questions list */}
        <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
          <ClipboardTextIcon className="text-primary" />
          Review Questions & Explanations
        </h2>

        <div className="flex flex-col gap-8">
          {questions.map((question, qIdx) => {
            const userChoiceIdx = answers[qIdx];
            const correctIdx = question.correctAnswerIndex;
            const isCorrect = userChoiceIdx === correctIdx;

            return (
              <div 
                key={qIdx} 
                className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-sm relative overflow-hidden"
              >
                {/* Correct/Incorrect top border tag */}
                <div className={`absolute top-0 left-0 w-full h-1 ${isCorrect ? "bg-emerald-500" : "bg-destructive"}`} />

                {/* Header row */}
                <div className="flex justify-between items-start mb-4 gap-4">
                  <span className="px-2.5 py-1 bg-white/5 text-[10px] text-white/50 border border-white/5 rounded font-bold uppercase">
                    Question {qIdx + 1}
                  </span>
                  
                  {isCorrect ? (
                    <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                      <CheckIcon size={14} weight="bold" /> Correct
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs text-destructive font-bold bg-destructive/10 border border-destructive/20 px-2 py-0.5 rounded">
                      <XIcon size={14} weight="bold" /> Incorrect
                    </span>
                  )}
                </div>

                {/* Question */}
                <h3 className="text-base font-semibold leading-relaxed mb-6">
                  {question.question}
                </h3>

                {/* Options list */}
                <div className="flex flex-col gap-2.5 mb-6">
                  {question.options.map((option, optIdx) => {
                    const isCorrectOption = optIdx === correctIdx;
                    const isUserSelected = optIdx === userChoiceIdx;
                    
                    return (
                      <div
                        key={optIdx}
                        className={`w-full px-4 py-3 border.5 rounded-xl text-xs flex items-center justify-between select-none ${getReviewOptionStyle(
                          qIdx,
                          optIdx
                        )}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`size-5 rounded-full border flex items-center justify-center text-[10px] font-extrabold ${
                            isCorrectOption 
                              ? "bg-emerald-500 border-emerald-400 text-black" 
                              : isUserSelected
                              ? "bg-destructive border-destructive text-white"
                              : "bg-white/5 border-white/10 text-white/40"
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="leading-snug">{option}</span>
                        </div>

                        {/* Right tags */}
                        {isCorrectOption && (
                          <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-400">
                            <CheckCircleIcon weight="fill" size={14} /> Correct Solution
                          </span>
                        )}
                        {!isCorrectOption && isUserSelected && (
                          <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-destructive">
                            Your Choice
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* PrepDoc AI Explanation Box */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 md:p-5 flex gap-3">
                  <BrainIcon size={20} className="text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-1">PrepDoc AI Explanation</h4>
                    <p className="text-xs text-white/80 leading-relaxed font-normal">
                      {question.explanation}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Back to top button or dashboard */}
        <div className="text-center mt-12 flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link href="/dashboard">
            <Button className="bg-white text-black hover:bg-white/90 font-bold px-6 py-5 rounded-xl cursor-pointer">
              Return to Dashboard
            </Button>
          </Link>
          <Button
            onClick={downloadPDF}
            disabled={pdfDownloading}
            className="bg-primary text-primary-foreground hover:bg-primary/95 font-bold px-6 py-5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-lg shadow-primary/10"
          >
            {pdfDownloading ? "Generating PDF..." : "Download PDF Paper 📄"}
          </Button>
        </div>
      </div>
    </div>
  );
}
