"use client";

import { Heart as HeartIcon, Warning as WarningIcon, BookOpen as BookOpenIcon } from "@phosphor-icons/react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="relative min-h-screen bg-black text-white pt-32 pb-24 px-4 md:px-8 overflow-hidden">
      <title>PrepDoc AI - About</title>
      <meta name="description" content="Learn about PrepDoc AI, an advanced AI-powered prep platform designed to help you practice and excel in your AIIMS exams." />

      {/* Decorative background glows */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_30%,#114030,transparent_60%)] opacity-45 pointer-events-none z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_70%_80%,#09261a,transparent_60%)] opacity-35 pointer-events-none z-0" />

      <div className="max-w-3xl mx-auto relative z-10 flex flex-col items-center">
        {/* About Card */}
        <div className="w-full bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12 backdrop-blur-md shadow-2xl flex flex-col items-center text-center animate-in fade-in slide-in-from-top-4 duration-500">
          
          {/* Logo/Icon */}
          <div className="size-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mb-8 animate-pulse">
            <BookOpenIcon size={32} className="text-primary" />
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-white to-primary bg-clip-text text-transparent">
            About PrepDoc AI
          </h1>

          <p className="text-white/80 text-sm md:text-base mt-6 leading-relaxed max-w-2xl">
            PrepDoc AI is an advanced preparation platform designed to provide optimal support in learning and practicing for the prestigious AIIMS NORCET examination. By utilizing advanced generative models, we draft custom clinical case scenarios and theory-based concept questions tailored to your syllabus. Equipped with negative marking simulations, Candidate Instruction checklists, daily login streak trackers, and high-yield offline PDF exports, PrepDoc AI delivers a realistic practice grid.
          </p>

          {/* Book Warning/Disclaimer Banner */}
          <div className="w-full mt-10 p-5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-left flex gap-4 items-start">
            <WarningIcon size={24} className="text-yellow-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-yellow-500 mb-1">
                Important Study Guide Note
              </h4>
              <p className="text-xs text-white/70 leading-relaxed">
                This platform is a prototype. While practicing with AI-generated scenarios is highly beneficial for testing clinical logic, <strong>books are always best</strong>. We strongly recommend studying your core text and reference books first, and utilizing PrepDoc AI to reinforce and practice your skills.
              </p>
            </div>
          </div>

          {/* Signature/Love Block */}
          <div className="mt-12 flex flex-col items-center gap-1.5 text-white/50 text-xs">
            <div className="flex items-center gap-1.5 text-white/70 font-semibold text-sm">
              <span>Made with</span>
              <HeartIcon weight="fill" className="text-rose-500 animate-bounce size-4" />
              <span>from PrepDoc</span>
            </div>
            <span>Empowering future clinical coordinators and medical staff</span>
          </div>

          {/* Action button */}
          <Link href="/dashboard" className="mt-10">
            <button className="px-8 py-3.5 bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer">
              Go to Practice Dashboard
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}