"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus as PlusIcon, Gear as GearIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// Modular Subcomponents
import AnalyticsCards from "./analytics-cards";
import TopicBreakdown from "./topic-breakdown";
import TestHistory from "./test-history";
import GenerateTestModal from "./generate-test-modal";
import ProfileSettingsModal from "./profile-settings-modal";
import ConfirmationModal from "@/components/core/confirmation-modal";
import DailyStreakCard from "./daily-streak-card";
import DailyRewardModal from "./daily-reward-modal";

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

interface TopicBreakdownData {
  name: string;
  successRate: number;
  solved: number;
  correct: number;
}

interface DashboardClientProps {
  initialTests: TestPaperData[];
  analytics: {
    totalTests: number;
    totalCompleted: number;
    totalSolved: number;
    totalCorrect: number;
    averageSuccessRate: number;
  };
  topicBreakdown: TopicBreakdownData[];
  user: {
    name: string;
    email: string;
  };
  streak: {
    streakCount: number;
    lastLoginDate: string;
    last7Days: {
      dateStr: string;
      dayName: string;
      hasLoggedIn: boolean;
    }[];
  };
}

export default function DashboardClient({ 
  initialTests, 
  analytics, 
  topicBreakdown, 
  user,
  streak
}: DashboardClientProps) {
  const router = useRouter();
  const [tests, setTests] = useState<TestPaperData[]>(initialTests);
  const [currentUser, setCurrentUser] = useState(user);
  
  // Modal states
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isRewardOpen, setIsRewardOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Poll for generating tests
  useEffect(() => {
    const generatingTests = tests.filter(t => t.status === "generating");
    if (generatingTests.length === 0) return;

    const interval = setInterval(async () => {
      let updatedAny = false;
      const updatedTests = await Promise.all(
        tests.map(async (test) => {
          if (test.status !== "generating") return test;
          
          try {
            const res = await fetch(`/api/test/${test.id}`);
            if (res.ok) {
              const updatedData = await res.json();
              if (updatedData.status !== "generating") {
                updatedAny = true;
                if (updatedData.status === "ready") {
                  toast.success(`Exam paper for "${test.topic}" is ready!`);
                } else if (updatedData.status === "failed") {
                  toast.error(`Failed to generate exam paper for "${test.topic}".`);
                }
              }
              return { ...test, status: updatedData.status };
            }
          } catch (e) {
            console.error("Polling error", e);
          }
          return test;
        })
      );

      if (updatedAny) {
        setTests(updatedTests);
        router.refresh();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [tests, router]);

  // Handle new test generation
  const handleGenerate = async (topic: string, count: 20 | 50 | 100, paperType: "clinical" | "theory"): Promise<string | undefined> => {
    try {
      const res = await fetch("/api/test/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, questionsCount: count, paperType }),
      });

      const data = await res.json();
      if (!res.ok) {
        return data.error || "Failed to generate test";
      }

      const newTest: TestPaperData = {
        id: data.id,
        topic,
        questionsCount: count,
        timeLimit: count * 60,
        status: "generating",
        createdAt: new Date().toISOString(),
      };

      setTests((prev) => [newTest, ...prev]);
      router.refresh();
      return undefined;
    } catch (err: any) {
      return err.message || "An error occurred";
    }
  };

  // Trigger delete confirmation modal
  const handleDeleteTrigger = (id: string) => {
    setDeleteTargetId(id);
  };

  // Perform actual deletion
  const performDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/test/${deleteTargetId}`, { method: "DELETE" });
      if (res.ok) {
        setTests((prev) => prev.filter((t) => t.id !== deleteTargetId));
        toast.success("Test paper deleted successfully.");
        router.refresh();
      } else {
        toast.error("Failed to delete test paper.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while deleting the test paper.");
    } finally {
      setIsDeleting(false);
      setDeleteTargetId(null);
    }
  };

  // Update user name in local state
  const handleUpdateName = (newName: string) => {
    setCurrentUser((prev) => ({ ...prev, name: newName }));
  };

  return (
    <div className="relative min-h-screen bg-black text-white pt-24 pb-20 px-4 md:px-8">
      {/* Background radial glow */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_30%,#114030,transparent_60%)] opacity-30 pointer-events-none z-0" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                  Welcome, {currentUser.name}
                </h1>
                <button 
                  onClick={() => setIsProfileOpen(true)}
                  className="p-1.5 text-white/40 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                  title="Edit Profile"
                >
                  <GearIcon size={20} />
                </button>
              </div>
              <p className="text-white/50 text-xs md:text-sm mt-1">
                Track your progress and generate new test papers to master AIIMS
              </p>
            </div>
          </div>
          <Button 
            onClick={() => setIsGenerateOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/95 flex items-center gap-2 px-5 py-5 rounded-xl font-semibold shadow-lg shadow-primary/20 cursor-pointer"
          >
            <PlusIcon weight="bold" />
            Generate New Test
          </Button>
        </div>

        {/* 1. Statistics Cards */}
        <AnalyticsCards analytics={analytics} />

        {/* Mid Section: Topics breakdown & Test history */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1: Streak Card & Topic Performance Breakdown */}
          <div className="flex flex-col gap-8">
            <DailyStreakCard streak={streak} onOpenReward={() => setIsRewardOpen(true)} />
            <TopicBreakdown topicBreakdown={topicBreakdown} />
          </div>

          {/* Column 2 & 3: Test History List */}
          <TestHistory 
            tests={tests} 
            onDelete={handleDeleteTrigger} 
            onOpenModal={() => setIsGenerateOpen(true)} 
          />
        </div>
      </div>

      {/* 4. Generate Test Modal */}
      <GenerateTestModal 
        isOpen={isGenerateOpen} 
        onClose={() => setIsGenerateOpen(false)} 
        onGenerate={handleGenerate} 
      />

      {/* 5. Profile Settings Modal */}
      <ProfileSettingsModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
        user={currentUser} 
        onUpdateName={handleUpdateName} 
      />

      {/* 6. Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={performDelete}
        isLoading={isDeleting}
        title="Delete Test Paper"
        description="Are you sure you want to delete this test paper? This will permanently remove all associated analytics."
        confirmText="Delete"
        variant="destructive"
      />

      {/* 7. Daily Learning Reward Modal */}
      <DailyRewardModal 
        isOpen={isRewardOpen} 
        onClose={() => setIsRewardOpen(false)} 
      />
    </div>
  );
}
