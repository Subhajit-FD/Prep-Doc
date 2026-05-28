"use client";

import { 
  ChartBar as ChartBarIcon, 
  CheckCircle as CheckCircleIcon, 
  BookOpen as BookOpenIcon, 
  Brain as BrainIcon 
} from "@phosphor-icons/react";

interface AnalyticsCardsProps {
  analytics: {
    totalTests: number;
    totalCompleted: number;
    totalSolved: number;
    totalCorrect: number;
    averageSuccessRate: number;
  };
}

export default function AnalyticsCards({ analytics }: AnalyticsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Success Rate */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex justify-between items-start text-white/55 mb-2">
          <span className="text-xs uppercase font-bold tracking-wider">Success Rate</span>
          <ChartBarIcon size={20} className="text-primary" />
        </div>
        <div className="text-2xl md:text-3xl font-extrabold text-white">
          {analytics.averageSuccessRate}%
        </div>
        <p className="text-[10px] text-white/40 mt-1">Avg. accuracy across all questions</p>
      </div>

      {/* Completed Tests */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex justify-between items-start text-white/55 mb-2">
          <span className="text-xs uppercase font-bold tracking-wider">Completed Tests</span>
          <CheckCircleIcon size={20} className="text-emerald-400" />
        </div>
        <div className="text-2xl md:text-3xl font-extrabold text-white">
          {analytics.totalCompleted} <span className="text-sm text-white/40 font-normal">/ {analytics.totalTests}</span>
        </div>
        <p className="text-[10px] text-white/40 mt-1">Tests submitted successfully</p>
      </div>

      {/* Questions Solved */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex justify-between items-start text-white/55 mb-2">
          <span className="text-xs uppercase font-bold tracking-wider">Questions Solved</span>
          <BookOpenIcon size={20} className="text-blue-400" />
        </div>
        <div className="text-2xl md:text-3xl font-extrabold text-white">
          {analytics.totalSolved}
        </div>
        <p className="text-[10px] text-white/40 mt-1">Total MCQs attempted so far</p>
      </div>

      {/* Correct Answers */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex justify-between items-start text-white/55 mb-2">
          <span className="text-xs uppercase font-bold tracking-wider">Correct Answers</span>
          <BrainIcon size={20} className="text-purple-400" />
        </div>
        <div className="text-2xl md:text-3xl font-extrabold text-white text-emerald-400">
          {analytics.totalCorrect}
        </div>
        <p className="text-[10px] text-white/40 mt-1">Correct answers submitted</p>
      </div>
    </div>
  );
}
