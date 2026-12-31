import { Schema, model } from "mongoose";
import { TAnnouncement } from "./announcement.interface";

const announcementSchema = new Schema<TAnnouncement>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

announcementSchema.index({ isActive: 1, order: 1 });

export const Announcement = model("Announcement", announcementSchema);