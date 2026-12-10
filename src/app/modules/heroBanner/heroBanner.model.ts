import { Schema, model } from "mongoose";
import { THeroBanner } from "./heroBanner.interface";

const heroBannerSchema = new Schema<THeroBanner>(
  {
    imageUrl: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  { timestamps: true }
);

// Index for fetching active banners in order
heroBannerSchema.index({ isActive: 1, order: 1 });

export const HeroBanner = model<THeroBanner>("HeroBanner", heroBannerSchema);