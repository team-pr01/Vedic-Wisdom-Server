import { ObjectId } from "mongoose";

export type TLifetimePremiumStatus = "pending" | "approved" | "rejected";

export type TLifetimePremiumMembership = {
  userId: ObjectId;
  videoSummary: string;
  quizScore: number;
  status: TLifetimePremiumStatus;
  rejectionReason: string | null;
  reviewedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
};