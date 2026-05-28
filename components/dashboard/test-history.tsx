"use client";

import Link from "next/link";
import { Clock as ClockIcon, Brain as BrainIcon, Trash as TrashIcon, Warning as WarningIcon, ArrowRight as ArrowRightIcon, CaretRight as CaretRightIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

interface TestPaperData {
  id: string;
  topic: string;
  questionsCount: number;
  timeLimit: number;
  status: "generating" | "ready" | "completed" | "failed";
  score?: number;
  percentage?: number;
  createdAt: string;
}

interface TestHistoryProps {
  tests: TestPaperData[];
  onDelete: (id: string) => void;
  onOpenModal: () => void;
}

export default function TestHistory({ tests, onDelete, onOpenModal }: TestHistoryProps) {
  return (
    <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm flex flex-col min-h-[400px]">
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <ClockIcon className="text-primary" />
        Your Exam History
      </h3>

      {tests.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-white/10 rounded-xl">
          <BrainIcon size={48} className="text-white/20 mb-3 animate-pulse" />
          <h4 className="font-semibold text-sm">No tests created yet</h4>
          <p className="text-xs text-white/40 mt-1 max-w-xs">
            Generate a custom AI test paper on any nursing or medical topic to start preparing.
          </p>
          <Button 
            onClick={onOpenModal}
            className="bg-white text-black hover:bg-white/90 text-xs font-bold mt-4 px-4 py-2 cursor-pointer"
          >
            Generate First Test
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {tests.map((test) => (
            <div 
              key={test.id} 
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/5 border border-white/10 hover:border-white/20 transition-all rounded-xl gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold text-sm truncate text-white/95">{test.topic}</h4>
                  
                  {/* Status badges */}
                  {test.status === "generating" && (
                    <span className="px-1.5 py-0.5 text-[10px] bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded font-semibold animate-pulse">
                      Generating
                    </span>
                  )}
                  {test.status === "ready" && (
                    <span className="px-1.5 py-0.5 text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded font-semibold">
                      Ready
                    </span>
                  )}
                  {test.status === "completed" && (
                    <span className="px-1.5 py-0.5 text-[10px] bg-primary/10 text-primary border border-primary/20 rounded font-semibold">
                      Completed
                    </span>
                  )}
                  {test.status === "failed" && (
                    <span className="px-1.5 py-0.5 text-[10px] bg-destructive/10 text-destructive border border-destructive/20 rounded font-semibold">
                      Failed
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-3 text-xs text-white/40">
                  <span>{test.questionsCount} Questions</span>
                  <span>•</span>
                  <span>{Math.round(test.timeLimit / 60)} Mins Limit</span>
                  <span>•</span>
                  <span>{new Date(test.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 shrink-0">
                {test.status === "completed" && test.percentage !== undefined && (
                  <div className="text-right sm:mr-2">
                    <div className="text-sm font-extrabold text-emerald-400">
                      {test.score} / {test.questionsCount}
                    </div>
                    <div className="text-[10px] text-white/40">
                      Accuracy: {test.percentage}%
                    </div>
                  </div>
                )}

                {/* Actions */}
                {test.status === "ready" && (
                  <Link href={`/test/${test.id}`}>
                    <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer">
                      Start Exam
                      <ArrowRightIcon size={12} weight="bold" />
                    </Button>
                  </Link>
                )}

                {test.status === "completed" && (
                  <Link href={`/test/${test.id}`}>
                    <Button size="sm" variant={"default"}>
                      Review
                      <CaretRightIcon size={12} />
                    </Button>
                  </Link>
                )}

                {test.status === "generating" && (
                  <Button size="sm" disabled className="bg-white/5 border border-white/10 text-white/30 text-xs rounded-lg animate-pulse">
                    Generating...
                  </Button>
                )}

                {test.status === "failed" && (
                  <span className="text-xs text-destructive flex items-center gap-1">
                    <WarningIcon size={14} /> Failed
                  </span>
                )}

                {/* Delete trigger */}
                <button 
                  onClick={() => onDelete(test.id)}
                  disabled={test.status === "generating"}
                  className="p-2 text-white/40 hover:text-destructive hover:bg-white/5 rounded-lg transition-all disabled:opacity-30 cursor-pointer"
                  title="Delete Exam"
                >
                  <TrashIcon size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
