"use client";

import { 
  ChartBar as ChartBarIcon, 
  BookOpen as BookOpenIcon, 
  Brain as BrainIcon,
  Flame as FlameIcon,
  FilePdf as FilePdfIcon
} from "@phosphor-icons/react";
import Link from "next/link";

export default function FeaturesPage() {
  return (
    <div className="relative min-h-screen bg-black text-white pt-32 pb-24 px-4 md:px-8 overflow-hidden">
      <title>PrepDoc AI - Features</title>
      <meta name="description" content="Explore the cutting-edge features of PrepDoc AI designed to help you prepare and excel in the AIIMS exam." />

      {/* Decorative background glows */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_30%,#114030,transparent_60%)] opacity-45 pointer-events-none z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_70%_80%,#09261a,transparent_60%)] opacity-35 pointer-events-none z-0" />

      <div className="max-w-6xl mx-auto relative z-10 flex flex-col items-center">
        {/* Header Section */}
        <div className="text-center max-w-2xl mb-16 animate-in fade-in slide-in-from-top-4 duration-500">
          <span className="text-primary text-xs uppercase font-extrabold tracking-widest bg-primary/10 border border-primary/20 px-3.5 py-1.5 rounded-full">
            PrepDoc AI Capabilities
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-6 bg-gradient-to-r from-white via-white to-primary bg-clip-text text-transparent">
            Supercharge Your AIIMS Prep
          </h1>
          <p className="text-white/60 text-sm md:text-base mt-4 leading-relaxed">
            Harness the power of tailored AI clinical scenarios and detailed performance analytics to master your board examinations.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 w-full mb-16">
          {/* Card 1: Detailed Progress Analysis */}
          <div className="group bg-white/5 border border-white/10 hover:border-primary/30 rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[420px] lg:col-span-2 md:col-span-1">
            <div>
              <div className="size-12 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <ChartBarIcon size={24} className="text-primary" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide">Detailed Progress Analysis</h2>
              <p className="text-xs text-white/50 mt-3 leading-relaxed font-normal">
                Track your clinical reasoning strengths. Visualize your success rates, accuracy percentages, and aggregate statistics across all nursing subjects.
              </p>
            </div>

            {/* Mockup Widget 1 */}
            <div className="mt-8 bg-zinc-900/50 border border-white/5 rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex justify-between items-center text-[10px] text-white/40 font-bold uppercase">
                <span>Accuracy Tracker</span>
                <span className="text-primary">82% Success</span>
              </div>
              <div className="flex items-end gap-2.5 h-16 pt-2">
                <div className="w-full bg-white/10 rounded-t-sm h-[40%] group-hover:bg-primary/25 transition-colors" />
                <div className="w-full bg-white/10 rounded-t-sm h-[65%] group-hover:bg-primary/45 transition-colors" />
                <div className="w-full bg-white/10 rounded-t-sm h-[55%] group-hover:bg-primary/35 transition-colors" />
                <div className="w-full bg-primary rounded-t-sm h-[82%] shadow-lg shadow-primary/20" />
              </div>
            </div>
          </div>

          {/* Card 2: Topic Based Test Paper Generation */}
          <div className="group bg-white/5 border border-white/10 hover:border-primary/30 rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[420px] lg:col-span-2 md:col-span-1">
            <div>
              <div className="size-12 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <BookOpenIcon size={24} className="text-primary" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide">Topic Based Generation</h2>
              <p className="text-xs text-white/50 mt-3 leading-relaxed font-normal">
                Generate practice papers on any medical topic. Select predefined high-yield areas like Pharmacology or type custom topics for bespoke AI exams.
              </p>
            </div>

            {/* Mockup Widget 2 */}
            <div className="mt-8 bg-zinc-900/50 border border-white/5 rounded-2xl p-4 flex flex-col gap-2.5">
              <span className="text-[10px] text-white/40 font-bold uppercase">Active Curriculum</span>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-1 bg-primary/20 border border-primary/30 text-primary text-[10px] rounded-md font-medium">
                  First Aid
                </span>
                <span className="px-2 py-1 bg-white/5 border border-white/10 text-white/70 text-[10px] rounded-md font-medium group-hover:bg-white/10 group-hover:text-white transition-all">
                  Microbiology
                </span>
                <span className="px-2 py-1 bg-white/5 border border-white/10 text-white/70 text-[10px] rounded-md font-medium group-hover:bg-white/10 group-hover:text-white transition-all">
                  Pharmacology
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: AI Based Summary & Review */}
          <div className="group bg-white/5 border border-white/10 hover:border-primary/30 rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[420px] lg:col-span-2 md:col-span-1">
            <div>
              <div className="size-12 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <BrainIcon size={24} className="text-primary" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide">AI Based Summary</h2>
              <p className="text-xs text-white/50 mt-3 leading-relaxed font-normal">
                Review solutions with intelligent medical justifications. PrepDoc AI analyzes choices, explaining exactly why options succeed or fail.
              </p>
            </div>

            {/* Mockup Widget 3 */}
            <div className="mt-8 bg-zinc-900/50 border border-white/5 rounded-2xl p-3.5 flex gap-2">
              <BrainIcon size={18} className="text-primary shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="text-[9px] text-primary font-bold uppercase tracking-wider">AI Justification</span>
                <p className="text-[10px] text-white/70 leading-relaxed italic">
                  "...presents PBP2a mutation which alters penicillin binding, leading to beta-lactam resistance..."
                </p>
              </div>
            </div>
          </div>

          {/* Card 4: Daily Learning Streaks */}
          <div className="group bg-white/5 border border-white/10 hover:border-primary/30 rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[420px] lg:col-span-3 md:col-span-1">
            <div>
              <div className="size-12 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FlameIcon size={24} className="text-orange-500" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide">Daily Streaks & Rewards</h2>
              <p className="text-xs text-white/50 mt-3 leading-relaxed font-normal">
                Build study consistency and master high-yield concepts daily. Maintain your streak and unlock dynamic fact cards and challenge MCQs.
              </p>
            </div>

            {/* Mockup Widget 4 */}
            <div className="mt-8 bg-zinc-900/50 border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex justify-between items-center text-[10px] text-white/40 font-bold uppercase">
                <span>Daily Tracker</span>
                <span className="text-orange-400 flex items-center gap-0.5">5 Day Streak 🔥</span>
              </div>
              <div className="flex items-center justify-between gap-1">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                    <span className="text-[8px] text-white/30">{d}</span>
                    <div className={`size-5 rounded-full border flex items-center justify-center text-[9px] font-bold ${i < 5 ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" : "bg-white/5 border-white/10 text-white/20"}`}>
                      {i < 5 ? "✓" : d}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 5: Offline PDF Exports */}
          <div className="group bg-white/5 border border-white/10 hover:border-primary/30 rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[420px] lg:col-span-3 md:col-span-2">
            <div>
              <div className="size-12 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FilePdfIcon size={24} className="text-primary" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-wide">Offline PDF Prints</h2>
              <p className="text-xs text-white/50 mt-3 leading-relaxed font-normal">
                Export and print beautiful booklets of your generated tests. Fully contains metadata banners, candidate instructions, answer grids, and explanations.
              </p>
            </div>

            {/* Mockup Widget 5 */}
            <div className="mt-8 bg-zinc-900/50 border border-white/5 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="size-9 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center text-primary">
                  <FilePdfIcon size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-white leading-tight">aiims_NORCET_prep.pdf</span>
                  <span className="text-[8px] text-white/40 mt-0.5">14 Pages • Answer Grid Appended</span>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-primary text-primary-foreground text-[9px] rounded-lg font-bold">
                Download
              </span>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          <Link href="/dashboard">
            <button className="px-8 py-4 bg-primary text-primary-foreground hover:bg-primary/95 text-sm font-bold rounded-2xl shadow-xl shadow-primary/25 cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all">
              Go to Dashboard
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}