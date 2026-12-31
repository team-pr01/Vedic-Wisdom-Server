import { Schema, model } from "mongoose";
import { TLifetimePremiumMembership } from "./lifetimePremiumMembership.interface";

const LifetimePremiumMembershipSchema = new Schema<TLifetimePremiumMembership>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    videoSummary: {
      type: String,
      required: true,
      trim: true,
    },
    quizScore: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// fast lookup of a user's application(s)
LifetimePremiumMembershipSchema.index({ userId: 1 });
// admin list filtering by status
LifetimePremiumMembershipSchema.index({ status: 1, createdAt: -1 });

export const LifetimePremiumMembership = model<TLifetimePremiumMembership>(
  "LifetimePremiumMembership",
  LifetimePremiumMembershipSchema
);