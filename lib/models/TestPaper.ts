import mongoose, { Schema, Document } from "mongoose";

export interface IQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface ITestPaper extends Document {
  userId: string;
  topic: string;
  questionsCount: number;
  timeLimit: number; // in seconds
  status: 'generating' | 'ready' | 'completed' | 'failed';
  questions: IQuestion[];
  userAnswers: (number | null)[];
  score?: number;
  percentage?: number;
  timeTaken?: number; // in seconds
  startedAt?: Date;
  completedAt?: Date;
  paperType?: 'clinical' | 'theory';
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswerIndex: { type: Number, required: true },
  explanation: { type: String, required: true },
});

const TestPaperSchema = new Schema<ITestPaper>({
  userId: { type: String, required: true, index: true },
  topic: { type: String, required: true },
  questionsCount: { type: Number, required: true },
  timeLimit: { type: Number, required: true },
  status: {
    type: String,
    enum: ['generating', 'ready', 'completed', 'failed'],
    default: 'generating'
  },
  questions: { type: [QuestionSchema], default: [] },
  userAnswers: { type: [Schema.Types.Mixed], default: [] }, // Mixed to hold number | null
  score: { type: Number },
  percentage: { type: Number },
  timeTaken: { type: Number },
  startedAt: { type: Date },
  completedAt: { type: Date },
  paperType: { type: String, enum: ['clinical', 'theory'], default: 'clinical' },
}, { timestamps: true });

export const TestPaper = mongoose.models.TestPaper || mongoose.model<ITestPaper>("TestPaper", TestPaperSchema);
