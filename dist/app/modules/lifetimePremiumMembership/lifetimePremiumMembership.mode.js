"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LifetimePremiumMembership = void 0;
const mongoose_1 = require("mongoose");
const LifetimePremiumMembershipSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, { timestamps: true });
// fast lookup of a user's application(s)
LifetimePremiumMembershipSchema.index({ userId: 1 });
// admin list filtering by status
LifetimePremiumMembershipSchema.index({ status: 1, createdAt: -1 });
exports.LifetimePremiumMembership = (0, mongoose_1.model)("LifetimePremiumMembership", LifetimePremiumMembershipSchema);
