import { Schema, model } from "mongoose";
import {
  TServiceKey,
  TSystemConfiguration,
} from "./systemConfiguration.interface";

const SERVICE_KEYS: TServiceKey[] = [
  "books",
  "audio-books",
  "news",
  "quiz",
  "course",
  "video",
  "ayurveda",
  "food",
  "vastu",
  "consultation",
  "project",
  "yoga",
  "temple",
  "jyotish",
  "shop",
  "job",
  "consultants",
  "emergency",
];

const systemServiceSchema = new Schema(
  {
    key: {
      type: String,
      enum: SERVICE_KEYS,
      required: true,
    },
    label: { type: String, required: true },
    description: { type: String, default: "" },
    category: { type: String, default: "General" },
    isEnabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const systemConfigurationSchema = new Schema<TSystemConfiguration>(
  {
    services: {
      type: [systemServiceSchema],
      default: [],
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

const SystemConfiguration = model<TSystemConfiguration>(
  "SystemConfiguration",
  systemConfigurationSchema
);

export default SystemConfiguration;