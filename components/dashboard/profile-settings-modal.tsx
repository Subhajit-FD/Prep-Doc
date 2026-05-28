"use client";

import { useState } from "react";
import { User as UserIcon, X as XIcon, CheckCircle as CheckCircleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    name: string;
    email: string;
  };
  onUpdateName: (newName: string) => void;
}

export default function ProfileSettingsModal({ 
  isOpen, 
  onClose, 
  user, 
  onUpdateName 
}: ProfileSettingsModalProps) {
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name cannot be empty");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      const res = await authClient.updateUser({
        name: name.trim()
      });

      if (res.error) {
        const errorMsg = res.error.message || "Failed to update profile name.";
        setError(errorMsg);
        toast.error(errorMsg);
      } else {
        setSuccess(true);
        toast.success("Profile name updated successfully.");
        onUpdateName(name.trim());
        // Auto close after success
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      const errorMsg = err.message || "An error occurred while updating profile.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div 
        onClick={() => !saving && onClose()}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-md bg-zinc-950 border border-white/10 rounded-2xl shadow-2xl p-6 text-white overflow-hidden">
        {/* Title / Close */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <UserIcon className="text-primary" />
            Profile Settings
          </h3>
          {!saving && (
            <button 
              onClick={onClose}
              className="p-1 text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
            >
              <XIcon size={20} />
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-destructive/20 border border-destructive/30 rounded-lg text-destructive text-xs text-center font-medium">
            {error}
          </div>
        )}

        {success ? (
          /* Success Screen */
          <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
            <CheckCircleIcon size={48} className="text-emerald-400 mb-3" />
            <h4 className="text-lg font-bold">Profile Updated!</h4>
            <p className="text-xs text-white/40 mt-1">Your details have been saved successfully.</p>
          </div>
        ) : (
          /* Edit Form */
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Email (Read only) */}
            <div className="flex flex-col gap-1.5 opacity-60">
              <label className="text-xs uppercase font-semibold text-white/60 tracking-wider">Email Address (Locked)</label>
              <input 
                type="email"
                value={user.email}
                disabled
                className="w-full px-4 py-2.5 bg-white/5 border border-white/5 rounded-lg text-sm text-white/50 select-none outline-none cursor-not-allowed"
              />
            </div>

            {/* Name Input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-xs uppercase font-semibold text-white/60 tracking-wider">Full Name</label>
              <input 
                id="name"
                type="text"
                placeholder="Your Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={saving}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary transition-all disabled:opacity-50"
              />
            </div>

            <Button 
              type="submit" 
              disabled={saving}
              className="w-full py-5 bg-white text-black font-semibold rounded-lg hover:bg-white/90 mt-2 cursor-pointer"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
