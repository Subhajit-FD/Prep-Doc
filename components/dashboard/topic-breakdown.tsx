"use client";

import { Brain as BrainIcon } from "@phosphor-icons/react";

interface TopicInfo {
  name: string;
  successRate: number;
  solved: number;
  correct: number;
}

interface TopicBreakdownProps {
  topicBreakdown: TopicInfo[];
}

export default function TopicBreakdown({ topicBreakdown }: TopicBreakdownProps) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm h-fit">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <BrainIcon className="text-primary animate-pulse" />
        Topic Performance
      </h3>
      
      {topicBreakdown.length === 0 ? (
        <p className="text-xs text-white/40 py-4 text-center">
          No topic data available yet. Complete a test to see insights.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {topicBreakdown.map((topic, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-white/80 truncate max-w-[70%]" title={topic.name}>
                  {topic.name}
                </span>
                <span className="text-primary">{topic.successRate}%</span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-primary h-full rounded-full transition-all duration-500" 
                  style={{ width: `${topic.successRate}%` }}
                />
              </div>
              
              <div className="text-[10px] text-white/40 flex justify-between">
                <span>Solved: {topic.solved}</span>
                <span>Correct: {topic.correct}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
