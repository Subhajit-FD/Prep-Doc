"use client";

import { useState, useEffect } from "react";
import { 
  Brain as BrainIcon, 
  X as XIcon, 
  CheckCircle as CheckCircleIcon, 
  Warning as WarningIcon, 
  BookOpen as BookOpenIcon, 
  Question as QuestionIcon,
  Check as CheckIcon
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface DailyRewardData {
  date: string;
  topic: string;
  fact: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  userAnswerIndex?: number | null;
}

interface DailyRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DailyRewardModal({ isOpen, onClose }: DailyRewardModalProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reward, setReward] = useState<DailyRewardData | null>(null);
  const [activeTab, setActiveTab] = useState<"fact" | "question">("fact");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch or generate reward on mount/open
  useEffect(() => {
    if (!isOpen) return;

    const fetchReward = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/streak/daily-reward", {
          method: "POST",
        });
        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || "Failed to load daily reward");
        }
        
        setReward(data);
        if (data.userAnswerIndex !== null && data.userAnswerIndex !== undefined) {
          setSelectedIdx(data.userAnswerIndex);
          setActiveTab("question"); // Jump to question if already answered
        } else {
          setSelectedIdx(null);
          setActiveTab("fact");
        }
      } catch (err: any) {
        setError(err.message || "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchReward();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectOption = async (idx: number) => {
    if (selectedIdx !== null || submitting || !reward) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/streak/submit-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: reward.date,
          answerIndex: idx,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit daily answer");
      }

      setSelectedIdx(idx);
      setReward(prev => prev ? { ...prev, userAnswerIndex: idx } : null);
      
      if (idx === reward.correctAnswerIndex) {
        toast.success("Correct! Excellent clinical knowledge.");
      } else {
        toast.error("Incorrect. Review the explanation below to master this concept.");
      }
    } catch (err: any) {
      toast.error(err.message || "Could not save your response");
    } finally {
      setSubmitting(false);
    }
  };

  const getOptionStyle = (idx: number) => {
    if (!reward) return "";
    
    // User selected option
    const isUserSelected = selectedIdx === idx;
    const isCorrectOption = reward.correctAnswerIndex === idx;

    if (selectedIdx !== null) {
      // Correct Option (always highlighted green)
      if (isCorrectOption) {
        return "border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold";
      }
      // User Selected incorrect Option (highlighted red)
      if (isUserSelected && !isCorrectOption) {
        return "border-destructive bg-destructive/10 text-destructive-foreground";
      }
      // Default rest
      return "border-white/5 bg-white/5 opacity-55 cursor-default";
    }

    // Unanswered selection hover state
    return "border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 cursor-pointer";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div 
        onClick={() => !loading && onClose()}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-lg bg-zinc-950 border border-white/10 rounded-2xl shadow-2xl p-6 text-white overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center mb-5 shrink-0">
          <h3 className="text-base font-bold flex items-center gap-2">
            <BrainIcon className="text-orange-500" size={20} />
            Daily Learning Reward
          </h3>
          <button 
            onClick={onClose}
            className="p-1 text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
          >
            <XIcon size={18} />
          </button>
        </div>

        {loading ? (
          /* Immersive loading sequence */
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
            <div className="relative size-16 mb-6 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-orange-500/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
              <BrainIcon size={24} className="text-orange-500 animate-pulse" />
            </div>
            <h4 className="text-sm font-bold tracking-wide">PrepDoc AI is drafting today's reward</h4>
            <p className="text-white/40 text-[10px] max-w-xs mt-2">
              Structuring high-yield medical facts and concept challenge MCQs...
            </p>
          </div>
        ) : error ? (
          /* Error feedback */
          <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-full text-destructive mb-4">
              <WarningIcon size={28} />
            </div>
            <h4 className="text-sm font-bold">Failed to load today's reward</h4>
            <p className="text-xs text-white/40 mt-1 max-w-xs">{error}</p>
            <Button
              onClick={() => {
                setError("");
                setLoading(true);
                // Trigger reload via key/state
                onClose();
              }}
              className="mt-6 bg-white text-black hover:bg-white/90 text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              Close and Retry
            </Button>
          </div>
        ) : reward ? (
          <div className="flex-grow flex flex-col overflow-hidden">
            {/* Topic Info */}
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3.5 mb-4 shrink-0">
              <span className="text-[9px] uppercase font-extrabold text-orange-400 tracking-wider">Today's Focus Topic</span>
              <h4 className="text-sm font-bold text-white mt-0.5">{reward.topic}</h4>
            </div>

            {/* Tab Headers */}
            <div className="flex bg-white/5 border border-white/5 p-1 rounded-xl mb-4 shrink-0">
              <button
                onClick={() => setActiveTab("fact")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === "fact"
                    ? "bg-white text-black font-extrabold"
                    : "text-white/50 hover:text-white"
                }`}
              >
                <BookOpenIcon size={14} />
                Daily Medical Fact
              </button>
              <button
                onClick={() => setActiveTab("question")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === "question"
                    ? "bg-white text-black font-extrabold"
                    : "text-white/50 hover:text-white"
                }`}
              >
                <QuestionIcon size={14} />
                Challenge MCQ
                {selectedIdx !== null && (
                  <span className="size-1.5 bg-emerald-500 rounded-full animate-ping" />
                )}
              </button>
            </div>

            {/* Scrollable Content Container */}
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col">
              {activeTab === "fact" ? (
                /* Tab 1: Fact */
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div className="text-xs text-white/80 leading-relaxed space-y-3 font-normal prose prose-invert">
                    {reward.fact.split("\n").map((line, idx) => {
                      if (line.trim().startsWith("*") || line.trim().startsWith("-")) {
                        return (
                          <div key={idx} className="flex gap-2 items-start text-xs font-normal">
                            <span className="text-orange-500 shrink-0 mt-1">•</span>
                            <span>{line.replace(/^[\*\-]\s*/, "")}</span>
                          </div>
                        );
                      }
                      return <p key={idx} className="font-normal text-xs">{line}</p>;
                    })}
                  </div>

                  <Button
                    onClick={() => setActiveTab("question")}
                    className="w-full mt-6 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    Test Your Knowledge (Challenge MCQ)
                  </Button>
                </div>
              ) : (
                /* Tab 2: Question */
                <div className="space-y-4">
                  {/* Question Title */}
                  <h4 className="text-xs md:text-sm font-semibold leading-relaxed mb-3">
                    {reward.question}
                  </h4>

                  {/* Options */}
                  <div className="flex flex-col gap-2">
                    {reward.options.map((option, idx) => (
                      <button
                        key={idx}
                        disabled={selectedIdx !== null}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left px-4 py-3.5 border rounded-xl text-xs flex items-center justify-between transition-all ${getOptionStyle(
                          idx
                        )}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`size-5 rounded-full border text-[10px] font-extrabold flex items-center justify-center ${
                            selectedIdx !== null && reward.correctAnswerIndex === idx
                              ? "bg-emerald-500 border-emerald-400 text-black"
                              : selectedIdx === idx && reward.correctAnswerIndex !== idx
                              ? "bg-destructive border-destructive text-white"
                              : "bg-white/5 border-white/10 text-white/40"
                          }`}>
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="leading-relaxed select-none">{option}</span>
                        </div>

                        {selectedIdx !== null && (
                          <div className="shrink-0 ml-2">
                            {reward.correctAnswerIndex === idx && (
                              <CheckCircleIcon size={16} weight="fill" className="text-emerald-400" />
                            )}
                            {selectedIdx === idx && reward.correctAnswerIndex !== idx && (
                              <WarningIcon size={16} weight="fill" className="text-destructive" />
                            )}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Explanation (Shown post-answer) */}
                  {selectedIdx !== null && (
                    <div className="mt-4 bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3 animate-fade-in">
                      <BrainIcon size={20} className="text-primary shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-[10px] font-bold uppercase tracking-wider text-primary mb-1">
                          PrepDoc AI Explanation
                        </h5>
                        <p className="text-xs text-white/80 leading-relaxed font-normal">
                          {reward.explanation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
