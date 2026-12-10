"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroBanner = void 0;
const mongoose_1 = require("mongoose");
const heroBannerSchema = new mongoose_1.Schema({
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
}, { timestamps: true });
// Index for fetching active banners in order
heroBannerSchema.index({ isActive: 1, order: 1 });
exports.HeroBanner = (0, mongoose_1.model)("HeroBanner", heroBannerSchema);
