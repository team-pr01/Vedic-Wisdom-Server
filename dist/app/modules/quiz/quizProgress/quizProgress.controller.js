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
exports.QuizProgressControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const quizProgress_service_1 = require("./quizProgress.service");
const catchAsync_1 = __importDefault(require("../../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../utils/sendResponse"));
const getMyProgress = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const userId = req.user.userId;
    const result = yield quizProgress_service_1.QuizProgressServices.getMyProgress(quizId, userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Progress fetched successfully",
        data: result,
    });
}));
const getMyAllProgress = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user.userId;
    const result = yield quizProgress_service_1.QuizProgressServices.getMyAllProgress(userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "All progress fetched successfully",
        data: result,
    });
}));
const getLeaderboard = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const userId = req.user.userId;
    const result = yield quizProgress_service_1.QuizProgressServices.getLeaderboard(quizId, userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Leaderboard fetched successfully",
        data: result,
    });
}));
const getLeaderboardForAdmin = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const result = yield quizProgress_service_1.QuizProgressServices.getLeaderboardForAdmin(quizId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Leaderboard fetched successfully",
        data: result,
    });
}));
const claimReward = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const { rewardClaimMethod, paymentDetails } = req.body;
    const userId = req.user.userId;
    const result = yield quizProgress_service_1.QuizProgressServices.claimReward(quizId, userId, rewardClaimMethod, paymentDetails);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Reward claimed successfully",
        data: result,
    });
}));
const submitPaymentDetails = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const userId = req.user.userId;
    const { paymentDetails } = req.body;
    const result = yield quizProgress_service_1.QuizProgressServices.submitPaymentDetails(quizId, userId, paymentDetails);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Payment details submitted successfully. Your reward will be processed shortly.",
        data: result,
    });
}));
const submitCoinRequest = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const userId = req.user.userId;
    const { coinAmountWon } = req.body;
    const result = yield quizProgress_service_1.QuizProgressServices.submitCoinRequest(quizId, userId, coinAmountWon);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Coin request submitted successfully. It will be processed by the admin.",
        data: result,
    });
}));
const saveLeaderboardDraft = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const { leaderboard } = req.body;
    const result = yield quizProgress_service_1.QuizProgressServices.saveLeaderboardDraft(quizId, leaderboard);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Leaderboard draft saved successfully",
        data: result,
    });
}));
const publishLeaderboard = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId } = req.params;
    const { leaderboard } = req.body;
    const result = yield quizProgress_service_1.QuizProgressServices.publishLeaderboard(quizId, leaderboard);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Leaderboard published successfully",
        data: result,
    });
}));
const removeWinnerFromLeaderboard = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { quizId, userId } = req.params;
    const result = yield quizProgress_service_1.QuizProgressServices.removeWinnerFromLeaderboard(quizId, userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Winner removed from leaderboard successfully",
        data: result,
    });
}));
const approvePaymentTransaction = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { progressId } = req.params;
    const { rewardClaimMethod, paymentStatus } = req.body;
    const result = yield quizProgress_service_1.QuizProgressServices.approvePaymentTransaction(progressId, { rewardClaimMethod, paymentStatus });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Payment transaction updated successfully",
        data: result,
    });
}));
exports.QuizProgressControllers = {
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
    approvePaymentTransaction,
};
