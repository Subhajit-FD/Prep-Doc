"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Brain as BrainIcon } from "@phosphor-icons/react";

interface TestLoaderProps {
  testId: string;
}

export default function TestLoader({ testId }: { testId: string }) {
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/test/${testId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.status !== "generating") {
            router.refresh();
          }
        }
      } catch (e) {
        console.error("Error polling test status:", e);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [testId, router]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
      {/* Background radial glow */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,#114030,transparent_60%)] opacity-30 pointer-events-none z-0" />

      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        {/* Spinner */}
        <div className="relative size-20 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <BrainIcon size={32} className="text-primary animate-pulse" />
        </div>
        
        <h1 className="text-xl font-bold tracking-wide">AI is Generating Your Test Paper</h1>
        <p className="text-xs text-white/40 mt-2 max-w-xs">
          Connecting to Gemini API to create custom clinical scenarios. This usually takes 5-10 seconds. Please hold on...
        </p>
      </div>
    </div>
  );
}
