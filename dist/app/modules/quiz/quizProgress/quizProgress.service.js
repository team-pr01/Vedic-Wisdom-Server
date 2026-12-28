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
exports.QuizProgressServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const quizProgress_model_1 = require("./quizProgress.model");
const quiz_model_1 = __importDefault(require("../quiz.model"));
const AppError_1 = __importDefault(require("../../../errors/AppError"));
const auth_model_1 = require("../../auth/auth.model");
// Get User Progress
const getMyProgress = (quizId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const progress = yield quizProgress_model_1.QuizProgress.findOne({ quizId, userId });
    if (!progress)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Progress not found. Start the quiz first.");
    return progress;
});
const getMyAllProgress = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield quizProgress_model_1.QuizProgress.find({ userId })
        .populate({
        path: "quizId",
        select: "name type levels isLeaderboardPublished",
    })
        .sort({ updatedAt: -1 }); // Optional: Show most recently played first
    return result;
});
// Get Leaderboard
const getLeaderboard = (quizId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    // 1. Fetch the Quiz to get the Prize pool
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    // 2. Fetch completed participants
    const completed = yield quizProgress_model_1.QuizProgress.find({ quizId, isCompleted: true })
        .populate("userId", "name profilePicture")
        .lean();
    // Check if the admin has published the leaderboard (or saved ranks exist)
    const useSavedRanks = quiz.isLeaderboardPublished === true ||
        completed.some((c) => c.rank !== null && c.rank !== undefined);
    // Sort: by saved rank if available, otherwise by score/time
    const sorted = useSavedRanks
        ? completed.sort((a, b) => { var _a, _b; return ((_a = a.rank) !== null && _a !== void 0 ? _a : Infinity) - ((_b = b.rank) !== null && _b !== void 0 ? _b : Infinity); })
        : completed.sort((a, b) => {
            var _a, _b, _c, _d;
            return ((_a = b.totalScore) !== null && _a !== void 0 ? _a : 0) - ((_b = a.totalScore) !== null && _b !== void 0 ? _b : 0) ||
                ((_c = a.overallTimeTaken) !== null && _c !== void 0 ? _c : 0) - ((_d = b.overallTimeTaken) !== null && _d !== void 0 ? _d : 0);
        });
    // Top 10
    const topUsers = sorted.slice(0, 10);
    const prizeKeys = [
        "firstPrize",
        "secondPrize",
        "thirdPrize",
        "fourthPrize",
        "fifthPrize",
        "sixthPrize",
        "seventhPrize",
        "eighthPrize",
        "ninthPrize",
        "tenthPrize",
    ];
    // 3. Format the Top 10 list with final rank
    const leaderboard = topUsers.map((entry, index) => {
        var _a, _b, _c;
        const rank = useSavedRanks ? ((_a = entry.rank) !== null && _a !== void 0 ? _a : index + 1) : index + 1;
        const prizeKey = prizeKeys[rank - 1];
        const prizeAmount = Number(((_b = quiz.prize) === null || _b === void 0 ? void 0 : _b[prizeKey]) || 0);
        const user = entry.userId;
        return {
            rank,
            userId: (user === null || user === void 0 ? void 0 : user._id) || null,
            name: (user === null || user === void 0 ? void 0 : user.name) || "Unknown",
            profilePicture: (user === null || user === void 0 ? void 0 : user.profilePicture) || null,
            quizId: entry.quizId,
            prizeAmount,
            currency: ((_c = quiz.prize) === null || _c === void 0 ? void 0 : _c.currency) || "৳",
            isRewardClaimed: entry.isRewardClaimed || false,
            // 👇 New field
            paymentStatus: entry.paymentStatus || "pending",
        };
    });
    // 4. Find the current user's rank
    let yourRank = null;
    let yourPrize = 0;
    let yourIsRewardClaimed = false;
    let yourPaymentStatus = null; // 👈 New
    const userProgress = completed.find((entry) => { var _a; return String((_a = entry.userId) === null || _a === void 0 ? void 0 : _a._id) === String(userId); });
    if (userProgress) {
        if (useSavedRanks && userProgress.rank) {
            // Use the saved/published rank
            yourRank = userProgress.rank;
        }
        else {
            // Auto-calculate rank
            yourRank =
                (yield quizProgress_model_1.QuizProgress.countDocuments({
                    quizId,
                    isCompleted: true,
                    $or: [
                        { totalScore: { $gt: userProgress.totalScore } },
                        {
                            totalScore: userProgress.totalScore,
                            overallTimeTaken: { $lt: userProgress.overallTimeTaken },
                        },
                    ],
                })) + 1;
        }
        if (yourRank && yourRank <= 10) {
            const yourPrizeKey = prizeKeys[yourRank - 1];
            yourPrize = Number(((_a = quiz.prize) === null || _a === void 0 ? void 0 : _a[yourPrizeKey]) || 0);
        }
        yourIsRewardClaimed = userProgress.isRewardClaimed || false;
        // 👇 New field
        yourPaymentStatus = userProgress.paymentStatus || "pending";
    }
    return {
        leaderboard,
        yourRank,
        yourPrize,
        yourIsRewardClaimed,
        yourPaymentStatus, // 👈 New
        currency: ((_b = quiz.prize) === null || _b === void 0 ? void 0 : _b.currency) || "BDT",
    };
});
const getLeaderboardForAdmin = (quizId) => __awaiter(void 0, void 0, void 0, function* () {
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    const completed = yield quizProgress_model_1.QuizProgress.find({ quizId, isCompleted: true })
        .populate("userId", "name profilePicture email phoneNumber")
        .lean();
    // Total participants (all QuizProgress records for this quiz)
    const totalParticipants = yield quizProgress_model_1.QuizProgress.countDocuments({ quizId });
    // If any record already has a saved rank, respect rank ordering.
    const hasSavedRanks = completed.some((c) => c.rank !== null && c.rank !== undefined);
    const sorted = hasSavedRanks
        ? completed.sort((a, b) => { var _a, _b; return ((_a = a.rank) !== null && _a !== void 0 ? _a : Infinity) - ((_b = b.rank) !== null && _b !== void 0 ? _b : Infinity); })
        : completed.sort((a, b) => {
            var _a, _b, _c, _d;
            return ((_a = b.totalScore) !== null && _a !== void 0 ? _a : 0) - ((_b = a.totalScore) !== null && _b !== void 0 ? _b : 0) ||
                ((_c = a.overallTimeTaken) !== null && _c !== void 0 ? _c : 0) - ((_d = b.overallTimeTaken) !== null && _d !== void 0 ? _d : 0);
        });
    const top10 = sorted.slice(0, 10);
    const prizeKeys = [
        "firstPrize",
        "secondPrize",
        "thirdPrize",
        "fourthPrize",
        "fifthPrize",
        "sixthPrize",
        "seventhPrize",
        "eighthPrize",
        "ninthPrize",
        "tenthPrize",
    ];
    const leaderboard = top10.map((entry, index) => {
        var _a, _b, _c, _d, _e;
        const rank = hasSavedRanks ? ((_a = entry.rank) !== null && _a !== void 0 ? _a : index + 1) : index + 1;
        const prizeKey = prizeKeys[rank - 1];
        const user = entry.userId;
        return {
            progressId: entry._id,
            rank,
            userId: (user === null || user === void 0 ? void 0 : user._id) || null,
            name: (user === null || user === void 0 ? void 0 : user.name) || "Unknown",
            email: (user === null || user === void 0 ? void 0 : user.email) || "",
            phoneNumber: (user === null || user === void 0 ? void 0 : user.phoneNumber) || "",
            profilePicture: (user === null || user === void 0 ? void 0 : user.profilePicture) || null,
            quizId: entry.quizId,
            totalScore: (_b = entry.totalScore) !== null && _b !== void 0 ? _b : 0,
            overallTimeTaken: (_c = entry.overallTimeTaken) !== null && _c !== void 0 ? _c : 0,
            // Reward / Payment fields from QuizProgress
            prizeAmount: Number(((_d = quiz.prize) === null || _d === void 0 ? void 0 : _d[prizeKey]) || 0),
            prizeAmountWon: Number(entry.prizeAmountWon || 0),
            coinAmountWon: Number(entry.coinAmountWon || 0),
            currency: ((_e = quiz.prize) === null || _e === void 0 ? void 0 : _e.currency) || "৳",
            isRewardClaimed: entry.isRewardClaimed || false,
            rewardClaimMethod: entry.rewardClaimMethod || null,
            paymentDetails: entry.paymentDetails || null,
            rewardClaimedAt: entry.rewardClaimedAt || null,
            paymentStatus: entry.paymentStatus || "pending",
            isAddedManually: entry.isAddedManually || false,
        };
    });
    return {
        quizId: quiz._id,
        quizName: quiz.name,
        status: quiz.status,
        type: quiz.type,
        participationDeadline: quiz.participationDeadline,
        isLeaderboardPublished: quiz.isLeaderboardPublished,
        prize: quiz.prize,
        totalParticipants,
        totalCompleted: completed.length,
        leaderboard,
    };
});
// Claim Reward
const claimReward = (quizId, userId, rewardClaimMethod, paymentDetails) => __awaiter(void 0, void 0, void 0, function* () {
    const progress = yield quizProgress_model_1.QuizProgress.findOne({ quizId, userId });
    if (!progress)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Progress not found");
    if (progress.isRewardClaimed) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Reward already claimed");
    }
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    // Calculate Rank dynamically (or you can run a CRON job to assign ranks)
    const rank = (yield quizProgress_model_1.QuizProgress.countDocuments({
        quizId,
        isCompleted: true,
        $or: [
            { totalScore: { $gt: progress.totalScore } },
            { totalScore: progress.totalScore, overallTimeTaken: { $lt: progress.overallTimeTaken } },
        ],
    })) + 1;
    if (rank > 10) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "You are not within the top 10 to claim a reward.");
    }
    // Get prize amount based on rank
    const prizeKey = `prize${["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][rank - 1]}`;
    const prizeAmount = quiz.prize[prizeKey] || 0;
    progress.rank = rank;
    progress.prizeAmountWon = prizeAmount;
    progress.isRewardClaimed = true;
    progress.rewardClaimMethod = rewardClaimMethod;
    if (rewardClaimMethod === "coins") {
        // Add coins to user
        yield auth_model_1.User.findByIdAndUpdate(userId, { $inc: { coins: prizeAmount } });
    }
    else if (rewardClaimMethod === "payment" && paymentDetails) {
        progress.paymentDetails = paymentDetails;
    }
    yield progress.save();
    return progress;
});
const submitPaymentDetails = (quizId, userId, paymentDetails) => __awaiter(void 0, void 0, void 0, function* () {
    const progress = yield quizProgress_model_1.QuizProgress.findOne({ quizId, userId });
    if (!progress) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz progress not found");
    }
    // Ensure they are actually a winner and haven't claimed it yet
    if (!progress.isCompleted || !progress.rank || progress.rank > 10) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "You are not eligible for a prize.");
    }
    if (progress.isRewardClaimed) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Reward has already been claimed.");
    }
    // Update progress with payment details
    progress.paymentDetails = paymentDetails;
    progress.isRewardClaimed = true;
    progress.rewardClaimMethod = "payment";
    yield progress.save();
    return progress;
});
const submitCoinRequest = (quizId, userId, coinAmountWon) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const progress = yield quizProgress_model_1.QuizProgress.findOne({ quizId, userId });
    if (!progress) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz progress not found");
    }
    if (!progress.isCompleted) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "You have not completed the quiz yet.");
    }
    if (progress.isRewardClaimed) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Reward has already been claimed.");
    }
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    // 1. Determine rank
    // ✅ Use the saved/published rank if it exists; otherwise compute dynamically
    let rank = (_a = progress.rank) !== null && _a !== void 0 ? _a : null;
    if (!rank) {
        rank =
            (yield quizProgress_model_1.QuizProgress.countDocuments({
                quizId,
                isCompleted: true,
                $or: [
                    { totalScore: { $gt: progress.totalScore } },
                    {
                        totalScore: progress.totalScore,
                        overallTimeTaken: { $lt: progress.overallTimeTaken },
                    },
                ],
            })) + 1;
    }
    if (rank > 10) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "You are not within the top 10 to claim a reward.");
    }
    // 2. Prize amount from the rank
    const prizeKeys = [
        "firstPrize",
        "secondPrize",
        "thirdPrize",
        "fourthPrize",
        "fifthPrize",
        "sixthPrize",
        "seventhPrize",
        "eighthPrize",
        "ninthPrize",
        "tenthPrize",
    ];
    const prizeKey = prizeKeys[rank - 1];
    const prizeAmount = Number(((_b = quiz.prize) === null || _b === void 0 ? void 0 : _b[prizeKey]) || 0);
    if (prizeAmount <= 0) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "No prize amount set for your rank.");
    }
    // 3. Validate coin amount
    const parsedCoinAmount = Number(coinAmountWon);
    if (!parsedCoinAmount || parsedCoinAmount <= 0) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Valid coinAmountWon is required.");
    }
    // 4. Save request — DO NOT overwrite an existing rank
    // progress.rank already holds the final rank (published or computed)
    if (!progress.rank) {
        progress.rank = rank;
    }
    progress.prizeAmountWon = prizeAmount;
    progress.coinAmountWon = parsedCoinAmount;
    progress.isRewardClaimed = true;
    progress.rewardClaimMethod = "coins";
    progress.rewardClaimedAt = new Date();
    yield progress.save();
    return progress;
});
// Common helper: save ranks for the quiz
const saveRanks = (quizId, leaderboard) => __awaiter(void 0, void 0, void 0, function* () {
    if (!Array.isArray(leaderboard) || leaderboard.length === 0) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Leaderboard data is required");
    }
    const bulkOps = leaderboard.map((entry, idx) => {
        var _a;
        const updateDoc = {
            $set: Object.assign({ rank: Number((_a = entry.rank) !== null && _a !== void 0 ? _a : idx + 1), isCompleted: true }, (entry.isAddedManually ? { isAddedManually: true } : {})),
            $setOnInsert: {
                quizId,
                userId: entry.userId,
                totalScore: 0,
                overallTimeTaken: 0,
                isRewardClaimed: false,
            },
        };
        // 👇 Only set isAddedManually on insert if NOT already in $set
        if (!entry.isAddedManually) {
            updateDoc.$setOnInsert.isAddedManually = false;
        }
        return {
            updateOne: {
                filter: { quizId, userId: entry.userId },
                update: updateDoc,
                upsert: true,
            },
        };
    });
    yield quizProgress_model_1.QuizProgress.bulkWrite(bulkOps);
});
// ---------------- SAVE DRAFT ----------------
const saveLeaderboardDraft = (quizId, leaderboard) => __awaiter(void 0, void 0, void 0, function* () {
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    yield saveRanks(quizId, leaderboard);
    // Do NOT change isLeaderboardPublished
    return { quizId, saved: true, published: quiz.isLeaderboardPublished };
});
// ---------------- PUBLISH LEADERBOARD ----------------
const publishLeaderboard = (quizId, leaderboard) => __awaiter(void 0, void 0, void 0, function* () {
    const quiz = yield quiz_model_1.default.findById(quizId);
    if (!quiz) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz not found");
    }
    yield saveRanks(quizId, leaderboard);
    quiz.isLeaderboardPublished = true;
    yield quiz.save();
    return { quizId, saved: true, published: true };
});
const removeWinnerFromLeaderboard = (quizId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!quizId || !userId) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "quizId and userId are required");
    }
    // Find the progress entry
    const progress = yield quizProgress_model_1.QuizProgress.findOne({ quizId, userId });
    if (!progress) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User is not in this quiz leaderboard");
    }
    // Only allow removing manually added winners
    if (!progress.isAddedManually) {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, "Only manually added winners can be removed");
    }
    yield quizProgress_model_1.QuizProgress.deleteOne({ _id: progress._id });
    // Re-arrange remaining ranks sequentially (only if the leaderboard was ranked)
    const remaining = yield quizProgress_model_1.QuizProgress.find({ quizId, isCompleted: true })
        .sort({ rank: 1 })
        .lean();
    const rankedRemaining = remaining.filter((r) => r.rank !== null && r.rank !== undefined);
    if (rankedRemaining.length > 0) {
        const bulkOps = rankedRemaining.map((r, idx) => ({
            updateOne: {
                filter: { _id: r._id },
                update: { $set: { rank: idx + 1 } },
            },
        }));
        yield quizProgress_model_1.QuizProgress.bulkWrite(bulkOps);
    }
    return {
        quizId,
        removedUserId: userId,
        message: "Manual winner removed successfully",
    };
});
const approvePaymentTransaction = (progressId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { rewardClaimMethod, paymentStatus } = payload || {};
    const progress = yield quizProgress_model_1.QuizProgress.findById(progressId);
    if (!progress) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Quiz progress not found");
    }
    if (!progress.isRewardClaimed) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "This reward has not been claimed yet");
    }
    // Determine the effective claim method
    const method = rewardClaimMethod || progress.rewardClaimMethod;
    if (!method) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "rewardClaimMethod is required");
    }
    const isCoin = method === "coin" || method === "coins";
    const isPayment = method === "payment";
    // ---------- COIN ----------
    if (isCoin) {
        const coinAmount = Number(progress.coinAmountWon || 0);
        if (coinAmount <= 0) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Coin amount to credit is invalid");
        }
        // Prevent double-crediting if already approved
        if (progress.paymentStatus === "completed") {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "This coin reward has already been approved");
        }
        // Add coins to the user's wallet
        const updatedUser = yield auth_model_1.User.findByIdAndUpdate(progress.userId, { $inc: { coins: coinAmount } }, { new: true });
        if (!updatedUser) {
            throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
        }
        progress.rewardClaimMethod = "coins";
        progress.paymentStatus = "completed";
        yield progress.save();
        return {
            progressId: progress._id,
            userId: progress.userId,
            rewardClaimMethod: "coins",
            paymentStatus: progress.paymentStatus,
            coinsAdded: coinAmount,
            userTotalCoins: updatedUser.coins || 0,
        };
    }
    // ---------- PAYMENT ----------
    if (isPayment) {
        if (!paymentStatus ||
            !["pending", "processing", "completed"].includes(paymentStatus)) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Valid paymentStatus is required");
        }
        progress.rewardClaimMethod = "payment";
        progress.paymentStatus = paymentStatus;
        yield progress.save();
        return {
            progressId: progress._id,
            userId: progress.userId,
            rewardClaimMethod: "payment",
            paymentStatus: progress.paymentStatus,
        };
    }
    throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Unsupported rewardClaimMethod: ${method}`);
});
exports.QuizProgressServices = {
    getMyProgress,
    getMyAllProgress,
    getLeaderboard,
    getLeaderboardForAdmin,
    claimReward,
    submitPaymentDetails,
    submitCoinRequest,
    saveLeaderboardDraft,
    publishLeaderboard,
    removeWinnerFromLeaderboard,
    approvePaymentTransaction
};
