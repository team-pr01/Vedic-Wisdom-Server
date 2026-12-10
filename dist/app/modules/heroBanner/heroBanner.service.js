"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroBannerServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const heroBanner_model_1 = require("./heroBanner.model");
const sendImageToCloudinary_1 = require("../../utils/sendImageToCloudinary");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const deleteImageFromCloudinary_1 = require("../../utils/deleteImageFromCloudinary");
// Add a new hero banner
const addHeroBanner = (file) => __awaiter(void 0, void 0, void 0, function* () {
    if (!file) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Image file is required");
    }
    const imageName = `hero-banner-${Date.now()}`;
    const path = file.path;
    // 1. Upload image to Cloudinary
    const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, path);
    // 2. Find the banner with the highest order
    // Sort by 'order' in descending order to get the highest number first
    const lastBanner = yield heroBanner_model_1.HeroBanner.findOne().sort({ order: -1 });
    // 3. Calculate the new order
    const nextOrder = lastBanner ? lastBanner.order + 1 : 1;
    // 4. Create the new banner with the calculated order
    const result = yield heroBanner_model_1.HeroBanner.create({
        imageUrl: secure_url,
        order: nextOrder,
    });
    return result;
});
// Get all active banners (for App)
const getActiveHeroBanners = () => __awaiter(void 0, void 0, void 0, function* () {
    const banners = yield heroBanner_model_1.HeroBanner.find({ isActive: true })
        .sort({ order: 1, createdAt: -1 })
        .lean();
    return banners;
});
// Get all banners (for Admin panel)
const getAllHeroBanners = () => __awaiter(void 0, void 0, void 0, function* () {
    const banners = yield heroBanner_model_1.HeroBanner.find()
        .sort({ order: 1, createdAt: -1 })
        .lean();
    return banners;
});
// Delete a banner
const deleteHeroBanner = (bannerId) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield heroBanner_model_1.HeroBanner.findById(bannerId);
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Hero banner not found");
    }
    // Delete from Cloudinary
    if (existing.imageUrl) {
        const publicId = (0, deleteImageFromCloudinary_1.extractPublicId)(existing.imageUrl);
        yield (0, deleteImageFromCloudinary_1.deleteImageFromCloudinary)(publicId);
    }
    yield heroBanner_model_1.HeroBanner.findByIdAndDelete(bannerId);
    return { success: true, message: "Hero banner deleted" };
});
// Toggle active status (optional)
const toggleHeroBannerStatus = (bannerId, isActive) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield heroBanner_model_1.HeroBanner.findById(bannerId);
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Hero banner not found");
    }
    const result = yield heroBanner_model_1.HeroBanner.findByIdAndUpdate(bannerId, { isActive }, { new: true });
    return result;
});
exports.HeroBannerServices = {
    addHeroBanner,
    getActiveHeroBanners,
    getAllHeroBanners,
    deleteHeroBanner,
    toggleHeroBannerStatus,
};
