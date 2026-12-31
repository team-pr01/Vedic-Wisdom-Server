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
exports.LifetimePremiumMembershipServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const mongoose_1 = require("mongoose");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const infinitePaginate_1 = require("../../utils/infinitePaginate");
const auth_model_1 = require("../auth/auth.model");
const lifetimePremiumMembership_mode_1 = require("./lifetimePremiumMembership.mode");
// User: submit application
const submitApplication = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, mongoose_1.isValidObjectId)(userId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid user id");
    }
    const existingUser = yield auth_model_1.User.findById(userId);
    if (!existingUser) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    // One application per user (adjust if re-applying after rejection is allowed)
    const existing = yield lifetimePremiumMembership_mode_1.LifetimePremiumMembership.findOne({ userId });
    if (existing) {
        if (existing.status === "pending") {
            throw new AppError_1.default(http_status_1.default.CONFLICT, "You already have a pending application");
        }
        if (existing.status === "approved") {
            throw new AppError_1.default(http_status_1.default.CONFLICT, "Lifetime premium is already unlocked for your account");
        }
    }
    const result = yield lifetimePremiumMembership_mode_1.LifetimePremiumMembership.create({
        userId,
        videoSummary: payload.videoSummary,
        quizScore: payload.quizScore,
    });
    return result;
});
// User: view own application status
const getMyApplication = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, mongoose_1.isValidObjectId)(userId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid user id");
    }
    const result = yield lifetimePremiumMembership_mode_1.LifetimePremiumMembership.findOne({ userId });
    return result;
});
// Admin: list all applications
const getAllApplications = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = {};
    if (filters.status) {
        query.status = filters.status;
    }
    if (filters.keyword) {
        const users = yield auth_model_1.User.find({
            $or: [
                { email: { $regex: filters.keyword, $options: "i" } },
                { name: { $regex: filters.keyword, $options: "i" } },
            ],
        }).select("_id");
        query.userId = { $in: users.map((u) => u._id) };
    }
    return (0, infinitePaginate_1.infinitePaginate)(lifetimePremiumMembership_mode_1.LifetimePremiumMembership, query, skip, limit, [
        {
            path: "userId",
            select: "name email phoneNumber profilePicture _id role referralCode referralCount",
        },
    ]);
});
// Admin: get single application (explicit name)
const getSingleMembershipApplicationById = (applicationId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, mongoose_1.isValidObjectId)(applicationId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid application id");
    }
    const result = yield lifetimePremiumMembership_mode_1.LifetimePremiumMembership.findById(applicationId).populate("userId");
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Application not found");
    }
    return result;
});
// Admin: approve
const approveApplication = (applicationId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, mongoose_1.isValidObjectId)(applicationId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid application id");
    }
    const application = yield lifetimePremiumMembership_mode_1.LifetimePremiumMembership.findById(applicationId);
    if (!application) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Application not found");
    }
    if (application.status === "approved") {
        throw new AppError_1.default(http_status_1.default.CONFLICT, "Application already approved");
    }
    application.status = "approved";
    application.rejectionReason = null;
    application.reviewedAt = new Date();
    yield application.save();
    // unlock premium on the user profile
    yield auth_model_1.User.findByIdAndUpdate(application.userId, {
        premiumUnlocked: true,
    });
    return application;
});
// Admin: reject
const rejectApplication = (applicationId, reason) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, mongoose_1.isValidObjectId)(applicationId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid application id");
    }
    const application = yield lifetimePremiumMembership_mode_1.LifetimePremiumMembership.findById(applicationId);
    if (!application) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Application not found");
    }
    if (application.status === "rejected") {
        throw new AppError_1.default(http_status_1.default.CONFLICT, "Application already rejected");
    }
    application.status = "rejected";
    application.rejectionReason = reason || null;
    application.reviewedAt = new Date();
    yield application.save();
    // unlock premium on the user profile
    yield auth_model_1.User.findByIdAndUpdate(application.userId, {
        premiumUnlocked: false,
    });
    return application;
});
// Admin: delete
const deleteApplication = (applicationId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(0, mongoose_1.isValidObjectId)(applicationId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid application id");
    }
    const result = yield lifetimePremiumMembership_mode_1.LifetimePremiumMembership.findByIdAndDelete(applicationId);
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Application not found");
    }
    return result;
});
exports.LifetimePremiumMembershipServices = {
    submitApplication,
    getMyApplication,
    getAllApplications,
    getSingleMembershipApplicationById,
    approveApplication,
    rejectApplication,
    deleteApplication,
};
