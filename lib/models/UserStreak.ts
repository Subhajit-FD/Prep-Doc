import mongoose, { Schema, Document } from "mongoose";

export interface IDailyReward {
  date: string; // YYYY-MM-DD
  fact: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  userAnswerIndex?: number | null; // Track user selected index, null if not answered
}

export interface IUserStreak extends Document {
  userId: string;
  streakCount: number;
  lastLoginDate: string; // YYYY-MM-DD
  loginDates: string[]; // List of login dates in YYYY-MM-DD format
  dailyRewards: Map<string, IDailyReward>; // Key is YYYY-MM-DD
  createdAt: Date;
  updatedAt: Date;
}

const DailyRewardSchema = new Schema<IDailyReward>({
  date: { type: String, required: true },
  fact: { type: String, required: true },
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswerIndex: { type: Number, required: true },
  explanation: { type: String, required: true },
  userAnswerIndex: { type: Number, default: null },
});

const UserStreakSchema = new Schema<IUserStreak>({
  userId: { type: String, required: true, unique: true, index: true },
  streakCount: { type: Number, default: 0 },
  lastLoginDate: { type: String, default: "" },
  loginDates: { type: [String], default: [] },
  dailyRewards: {
    type: Map,
    of: DailyRewardSchema,
    default: {},
  },
}, { timestamps: true });

export const UserStreak = mongoose.models.UserStreak || mongoose.model<IUserStreak>("UserStreak", UserStreakSchema);
