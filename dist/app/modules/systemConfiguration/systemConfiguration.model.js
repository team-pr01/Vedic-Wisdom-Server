"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const SERVICE_KEYS = [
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
const systemServiceSchema = new mongoose_1.Schema({
    key: {
        type: String,
        enum: SERVICE_KEYS,
        required: true,
    },
    label: { type: String, required: true },
    description: { type: String, default: "" },
    category: { type: String, default: "General" },
    isEnabled: { type: Boolean, default: true },
}, { _id: false });
const systemConfigurationSchema = new mongoose_1.Schema({
    services: {
        type: [systemServiceSchema],
        default: [],
    },
    updatedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
    },
}, { timestamps: true });
const SystemConfiguration = (0, mongoose_1.model)("SystemConfiguration", systemConfigurationSchema);
exports.default = SystemConfiguration;
