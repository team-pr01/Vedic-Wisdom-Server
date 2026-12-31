"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.UserServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const auth_model_1 = require("../auth/auth.model");
const infinitePaginate_1 = require("../../utils/infinitePaginate");
const deleteImageFromCloudinary_1 = require("../../utils/deleteImageFromCloudinary");
const sendImageToCloudinary_1 = require("../../utils/sendImageToCloudinary");
const mongoose_1 = __importStar(require("mongoose"));
const conversation_model_1 = require("../conversation/conversation.model");
const savedItem_model_1 = require("../savedItem/savedItem.model");
const quizProgress_model_1 = require("../quiz/quizProgress/quizProgress.model");
// import AppError from "../../errors/AppError";
// import httpStatus from "http-status";
// import { sendImageToCloudinary } from "../../utils/sendImageToCloudinary";
// import mongoose from "mongoose";
// import { calculateProfileSections } from "../../utils/calculateTutorProfileSections";
const getAllUsers = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = {};
    if (filters.keyword) {
        query.$or = [
            { email: { $regex: filters.keyword, $options: 'i' } },
        ];
    }
    /* TEXT SEARCH */
    if (filters.keyword) {
        query.$text = {
            $search: filters.keyword,
        };
    }
    /* FILTERS */
    if (filters.role)
        query.role = filters.role;
    if (filters.country)
        query.country = filters.country;
    if (filters.state)
        query.state = filters.state;
    if (filters.city)
        query.city = filters.city;
    if (filters.area)
        query.area = filters.area;
    /* STATUS LOGIC */
    if (filters.status && filters.status !== "all") {
        query.isSuspended = filters.status === "true";
    }
    if (filters.premiumUnlocked && filters.premiumUnlocked !== "all") {
        query.premiumUnlocked = filters.premiumUnlocked === "true";
    }
    return (0, infinitePaginate_1.infinitePaginate)(auth_model_1.User, query, skip, limit);
});
const getAllUsersForChat = (userId_1, conversationId_1, keyword_1, ...args_1) => __awaiter(void 0, [userId_1, conversationId_1, keyword_1, ...args_1], void 0, function* (userId, conversationId, keyword, skip = 0, limit = 20) {
    const currentUserId = new mongoose_1.Types.ObjectId(userId);
    // 1. Build the base query
    const query = {
        _id: { $ne: currentUserId },
        isDeleted: { $ne: true },
    };
    if (conversationId) {
        const group = yield conversation_model_1.Conversation.findById(conversationId).select("members");
        if (!group) {
            throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Group not found");
        }
        query._id = { $ne: currentUserId, $nin: group.members };
    }
    if (keyword) {
        query.$or = [
            { name: { $regex: keyword, $options: "i" } },
            { email: { $regex: keyword, $options: "i" } },
        ];
    }
    // 2. Build the Aggregation Pipeline
    const pipeline = [{ $match: query }];
    if (!keyword) {
        pipeline.push({ $sample: { size: limit } });
    }
    else {
        pipeline.push({ $sort: { name: 1 } });
        pipeline.push({ $skip: skip });
        pipeline.push({ $limit: limit });
    }
    // 3. Join with Conversation to check status based on `requestedBy`
    // 3. Join with Conversation to check status
    pipeline.push({
        $lookup: {
            from: "conversations",
            let: { otherUserId: "$_id" },
            pipeline: [
                {
                    $match: {
                        isGroup: false,
                        // 👈 Ensure we are comparing strings to strings
                        $expr: {
                            $and: [
                                // Current user is in members (converted to string)
                                {
                                    $in: [
                                        { $toString: currentUserId },
                                        { $map: { input: "$members", as: "m", in: { $toString: "$$m" } } }
                                    ]
                                },
                                // Other user is in members (converted to string)
                                {
                                    $in: [
                                        { $toString: "$$otherUserId" },
                                        { $map: { input: "$members", as: "m", in: { $toString: "$$m" } } }
                                    ]
                                },
                            ],
                        },
                    },
                },
                // 👈 Sort by updatedAt to ensure we pick the most recent conversation
                { $sort: { updatedAt: -1 } },
                // 👈 Project only the status
                { $project: { messageRequestStatus: 1 } },
            ],
            as: "existingChat",
        },
    }, {
        $addFields: {
            // Get the actual status from the most recent conversation
            latestStatus: { $arrayElemAt: ["$existingChat.messageRequestStatus", 0] },
        },
    }, {
        $addFields: {
            // 👈 If status is "accepted", isConnected is true. Otherwise false.
            isConnected: { $eq: ["$latestStatus", "accepted"] },
            // 👈 If latestStatus exists, return it. Otherwise return "none"
            connectionStatus: {
                $cond: {
                    if: { $ifNull: ["$latestStatus", false] },
                    then: "$latestStatus",
                    else: "none"
                }
            },
        },
    }, {
        $project: {
            _id: 1,
            name: 1,
            email: 1,
            profilePicture: 1,
            isConnected: 1,
            connectionStatus: 1,
        },
    });
    const [users, total] = yield Promise.all([
        auth_model_1.User.aggregate(pipeline),
        auth_model_1.User.countDocuments(query),
    ]);
    return {
        data: users,
        meta: {
            total,
            filteredTotal: total,
            skip,
            limit,
            totalPages: Math.ceil(total / limit),
            hasMore: keyword ? skip + users.length < total : false,
        },
    };
});
const getSingleUserById = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield auth_model_1.User.findById(userId);
    return result;
});
const getMe = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findById(userId);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    const result = yield auth_model_1.User.findById(userId);
    return result;
});
// Suspend user - actual operation on User model
const suspendUser = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findByIdAndUpdate(userId, { isSuspended: true, suspensionReason: payload.suspensionReason });
    if (!user)
        throw new Error("User not found");
    return {};
});
const updateProfile = (userId, payload, file) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findById(userId);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    let profilePicture = user.profilePicture;
    /* HANDLE IMAGE UPDATE */
    if (file) {
        // Only try to delete if we have an existing image AND it's a cloudinary URL
        if (user.profilePicture && user.profilePicture.includes("cloudinary")) {
            const publicId = (0, deleteImageFromCloudinary_1.extractPublicId)(user.profilePicture);
            if (publicId) {
                yield (0, deleteImageFromCloudinary_1.deleteImageFromCloudinary)(publicId);
            }
        }
        /* UPLOAD NEW IMAGE */
        const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(`profile-${Date.now()}`, file.path);
        profilePicture = secure_url;
    }
    // 👈 Clean the payload to remove empty strings or undefined values
    // This prevents FormData from accidentally overwriting required DB fields
    const cleanPayload = Object.keys(payload).reduce((acc, key) => {
        if (payload[key] !== undefined && payload[key] !== "" && payload[key] !== "null") {
            acc[key] = payload[key];
        }
        return acc;
    }, {});
    const updatedUser = yield auth_model_1.User.findByIdAndUpdate(userId, Object.assign(Object.assign({}, cleanPayload), { profilePicture }), { new: true, runValidators: true } // 👈 runValidators ensures schema rules are applied
    );
    return updatedUser;
});
// Activate user back
const withdrawSuspension = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findByIdAndUpdate(userId, { isSuspended: false, suspensionReason: null });
    if (!user)
        throw new Error("User not found");
    return {};
});
// Activate user back
const deleteAccount = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findByIdAndUpdate(userId, { isDeleted: true, accountDeleteReason: payload.accountDeleteReason });
    if (!user)
        throw new Error("User not found");
    return user;
});
// Activate user back
const restoreUsersDeletedAccount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findByIdAndUpdate(userId, { isDeleted: false, accountDeleteReason: null });
    if (!user)
        throw new Error("User not found");
    return user;
});
const assignPagesToUser = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findById(payload.userId);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    const result = yield auth_model_1.User.findByIdAndUpdate(payload.userId, { assignedPages: payload.pages }, { new: true, runValidators: true });
    return result;
});
// Change user role (For admin)
const saveUserPushToken = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findById(payload === null || payload === void 0 ? void 0 : payload.userId);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    const result = yield auth_model_1.User.findByIdAndUpdate(payload.userId, { expoPushToken: payload.expoPushToken }, {
        new: true,
        runValidators: true,
    });
    return result;
});
const getUserStats = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid user ID.");
    }
    const userObjectId = new mongoose_1.default.Types.ObjectId(userId);
    // Run all queries in parallel
    const [user, savedCounts, totalQuizTaken] = yield Promise.all([
        // 1. Coins from User model
        auth_model_1.User.findById(userObjectId).select("coins premiumUnlocked isSubscribedUser plan").lean(),
        // 2. Saved items counts (total + by type)
        savedItem_model_1.SavedItem.aggregate([
            { $match: { userId: userObjectId } },
            {
                $group: {
                    _id: "$itemType",
                    count: { $sum: 1 },
                },
            },
        ]),
        // 3. Total quizzes taken (completed QuizProgress records)
        quizProgress_model_1.QuizProgress.countDocuments({
            userId: userObjectId,
            isCompleted: true,
        }),
    ]);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    // Normalize saved items counts
    const savedCountsMap = {};
    savedCounts.forEach((item) => {
        savedCountsMap[item._id] = item.count;
    });
    const totalSavedItems = savedCounts.reduce((sum, item) => sum + item.count, 0);
    return {
        coins: user.coins || 0,
        isLifetimePremiumMembershipUnlocked: user.premiumUnlocked || false,
        isSubscribedUser: user.isSubscribedUser || false,
        subscribedPlan: user.plan || null,
        savedItems: {
            total: totalSavedItems,
            books: savedCountsMap["book"] || 0,
            audioBooks: savedCountsMap["audioBook"] || 0,
        },
        totalQuizTaken,
    };
});
exports.UserServices = {
    getAllUsers,
    getAllUsersForChat,
    getMe,
    suspendUser,
    withdrawSuspension,
    getSingleUserById,
    updateProfile,
    deleteAccount,
    restoreUsersDeletedAccount,
    assignPagesToUser,
    saveUserPushToken,
    getUserStats,
};
