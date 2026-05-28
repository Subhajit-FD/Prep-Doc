"use client";

import { useState, useEffect } from "react";
import { Brain as BrainIcon, X as XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GenerateTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (topic: string, count: 20 | 50 | 100, paperType: "clinical" | "theory") => Promise<string | undefined>;
}

const PREDEFINED_TOPICS = [
  "Community Health Nursing",
  "Child Health Nursing",
  "Microbiology",
  "First Aid",
  "Fundamental",
  "Medical Surgical Nursing",
  "Anatomy & Physiology",
  "Pharmacology",
  "Pediatric Nursing",
  "Obstetrics & Gynecology",
  "Psychiatric Nursing"
];

const LOADING_MESSAGES = [
  "Connecting to PrepDoc AI Engine...",
  "Analyzing AIIMS exam curriculum...",
  "Drafting conceptual clinical scenarios...",
  "Generating high-yield distractors...",
  "Writing detailed medical explanations...",
  "Structuring question schema...",
  "Finalizing test paper..."
];

export default function GenerateTestModal({ isOpen, onClose, onGenerate }: GenerateTestModalProps) {
  const [selectedTopic, setSelectedTopic] = useState(PREDEFINED_TOPICS[0]);
  const [customTopic, setCustomTopic] = useState("");
  const [questionsCount, setQuestionsCount] = useState<20 | 50 | 100>(20);
  const [paperType, setPaperType] = useState<"clinical" | "theory">("clinical");
  
  const [generating, setGenerating] = useState(false);
  const [loadingMessageIdx, setLoadingMessageIdx] = useState(0);
  const [formError, setFormError] = useState("");

  // Rotate loading messages when generating
  useEffect(() => {
    if (!generating) return;
    const interval = setInterval(() => {
      setLoadingMessageIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [generating]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const finalTopic = selectedTopic === "Other" ? customTopic.trim() : selectedTopic;
    if (!finalTopic) {
      setFormError("Please select or enter a topic");
      return;
    }

    setGenerating(true);
    setLoadingMessageIdx(0);

    try {
      const errorMsg = await onGenerate(finalTopic, questionsCount, paperType);
      if (errorMsg) {
        setFormError(errorMsg);
        toast.error(errorMsg);
        setGenerating(false);
      } else {
        toast.success(`Drafting exam on "${finalTopic}"...`);
        // Reset states and close modal
        setCustomTopic("");
        setSelectedTopic(PREDEFINED_TOPICS[0]);
        setQuestionsCount(20);
        setGenerating(false);
        onClose();
      }
    } catch (err: any) {
      const errMsg = err.message || "An error occurred";
      setFormError(errMsg);
      toast.error(errMsg);
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div 
        onClick={() => !generating && onClose()}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-lg bg-zinc-950 border border-white/10 rounded-2xl shadow-2xl p-6 text-white overflow-hidden">
        {/* Title / Close */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <BrainIcon className="text-primary" />
            Configure AI Exam
          </h3>
          {!generating && (
            <button 
              onClick={onClose}
              className="p-1 text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
            >
              <XIcon size={20} />
            </button>
          )}
        </div>

        {formError && (
          <div className="mb-4 p-3 bg-destructive/20 border border-destructive/30 rounded-lg text-destructive text-xs text-center font-medium">
            {formError}
          </div>
        )}

        {generating ? (
          /* Immersive AI loading state */
          <div className="flex flex-col items-center justify-center py-10 text-center animate-fade-in">
            {/* Custom animated ring spinner */}
            <div className="relative size-20 mb-6 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <BrainIcon size={32} className="text-primary animate-pulse" />
            </div>
            
            <h4 className="text-lg font-bold tracking-wide">PrepDoc AI is Drafting Exam</h4>
            <p className="text-primary text-xs font-semibold uppercase tracking-widest mt-2 h-5">
              {LOADING_MESSAGES[loadingMessageIdx]}
            </p>
            <p className="text-white/40 text-[10px] max-w-xs mt-6">
              Our AI is generating high-quality AIIMS scenario questions with clinical answers. This takes about 5-8 seconds...
            </p>
          </div>
        ) : (
          /* Config Form */
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase font-semibold text-white/60 tracking-wider">Select Topic</label>
              <Select
                value={selectedTopic}
                onValueChange={(val) => val && setSelectedTopic(val)}
              >
                <SelectTrigger className="w-full h-11 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary focus:bg-zinc-900 transition-all cursor-pointer px-4 py-2.5 [&_span]:text-sm [&_svg]:ml-auto">
                  <SelectValue placeholder="Select a topic" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-950 border border-white/10 text-white rounded-lg">
                  {PREDEFINED_TOPICS.map((topic, i) => (
                    <SelectItem key={i} value={topic} className="cursor-pointer px-4 py-2">
                      {topic}
                    </SelectItem>
                  ))}
                  <SelectItem value="Other" className="cursor-pointer px-4 py-2">
                    Other (Type custom topic...)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedTopic === "Other" && (
              <div className="flex flex-col gap-2 animate-slide-down">
                <label className="text-xs uppercase font-semibold text-white/60 tracking-wider">Custom Topic</label>
                <input 
                  type="text"
                  placeholder="e.g. Cardiopulmonary Resuscitation (CPR) Procedures"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all"
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase font-semibold text-white/60 tracking-wider">Exam Paper Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaperType("clinical")}
                  className={`py-3 rounded-lg border text-sm font-bold transition-all cursor-pointer ${
                    paperType === "clinical"
                      ? "bg-white text-black border-white"
                      : "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  }`}
                >
                  Clinical Scenarios
                  <div className={`text-[10px] font-normal ${paperType === "clinical" ? "text-black/60" : "text-white/40"}`}>
                    Case studies & situations
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaperType("theory")}
                  className={`py-3 rounded-lg border text-sm font-bold transition-all cursor-pointer ${
                    paperType === "theory"
                      ? "bg-white text-black border-white"
                      : "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  }`}
                >
                  Theory & Concepts
                  <div className={`text-[10px] font-normal ${paperType === "theory" ? "text-black/60" : "text-white/40"}`}>
                    Direct knowledge questions
                  </div>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase font-semibold text-white/60 tracking-wider">Number of Questions</label>
              <div className="grid grid-cols-3 gap-3">
                {[20, 50, 100].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionsCount(num as any)}
                    className={`py-3 rounded-lg border text-sm font-bold transition-all cursor-pointer ${
                      questionsCount === num
                        ? "bg-white text-black border-white"
                        : "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                    }`}
                  >
                    {num} MCQs
                    <div className={`text-[10px] font-normal ${questionsCount === num ? "text-black/60" : "text-white/40"}`}>
                      {num} mins limit
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full py-6 bg-primary text-primary-foreground hover:bg-primary/95 font-semibold text-sm rounded-lg shadow-lg shadow-primary/10 mt-2 cursor-pointer"
            >
              Generate Exam Paper
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
