"use client";

import { Flame as FlameIcon, Check as CheckIcon, Gift as GiftIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

interface StreakDay {
  dateStr: string;
  dayName: string;
  hasLoggedIn: boolean;
}

interface DailyStreakCardProps {
  streak: {
    streakCount: number;
    lastLoginDate: string;
    last7Days: StreakDay[];
  };
  onOpenReward: () => void;
}

export default function DailyStreakCard({ streak, onOpenReward }: DailyStreakCardProps) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm flex flex-col gap-5 relative overflow-hidden">
      {/* Background orange glow behind the flame */}
      <div className="absolute top-0 right-0 size-24 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">
          Daily Streak
        </h3>
        <div className="flex items-center gap-1 bg-orange-500/15 border border-orange-500/20 px-2.5 py-1 rounded-full text-orange-400 text-xs font-bold shadow-lg shadow-orange-500/5 animate-pulse">
          <FlameIcon weight="fill" size={14} />
          <span>Active</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Large Flame Indicator */}
        <div className="size-14 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/20 flex items-center justify-center text-orange-500 relative shadow-inner">
          <FlameIcon weight="fill" size={28} className="drop-shadow-[0_2px_8px_rgba(249,115,22,0.4)]" />
        </div>
        <div>
          <div className="text-2xl font-extrabold tracking-tight">
            {streak.streakCount} {streak.streakCount === 1 ? "Day" : "Days"}
          </div>
          <p className="text-white/40 text-[10px] uppercase font-bold tracking-wider mt-0.5">
            Current Login Streak
          </p>
        </div>
      </div>

      {/* 7-Day Consistency Grid */}
      <div className="flex flex-col gap-2 bg-white/5 border border-white/5 rounded-xl p-4">
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1">
          Weekly Consistency
        </span>
        <div className="flex items-center justify-between gap-1.5">
          {streak.last7Days.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5 flex-1">
              <span className="text-[10px] font-semibold text-white/40">{day.dayName}</span>
              <div 
                className={`size-7 rounded-full flex items-center justify-center border text-[10px] font-extrabold transition-all duration-300 ${
                  day.hasLoggedIn
                    ? "bg-emerald-500 border-emerald-400 text-black shadow-lg shadow-emerald-500/20"
                    : "bg-white/5 border-white/10 text-white/20"
                }`}
                title={day.dateStr}
              >
                {day.hasLoggedIn ? (
                  <CheckIcon weight="bold" size={12} />
                ) : (
                  day.dayName.charAt(0)
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reward CTA */}
      <Button
        onClick={onOpenReward}
        className="w-full py-5 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-500/10 flex items-center justify-center gap-2 cursor-pointer border border-orange-400/20"
      >
        <GiftIcon weight="fill" size={16} />
        Open Daily Reward
      </Button>
    </div>
  );
}
