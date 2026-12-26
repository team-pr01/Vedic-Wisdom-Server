"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuizProgressRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_constants_1 = require("../../auth/auth.constants");
const auth_1 = __importDefault(require("../../../middlewares/auth"));
const quizProgress_controller_1 = require("./quizProgress.controller");
const router = express_1.default.Router();
// All routes here require the user to be logged in
router.use((0, auth_1.default)(auth_constants_1.UserRole.user, auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator));
// For getting all progress
router.get("/my-progress", (0, auth_1.default)(auth_constants_1.UserRole.user, auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.getMyAllProgress);
// Submit Payment Details for Prize
router.post("/submit-payment-details/:quizId", (0, auth_1.default)(auth_constants_1.UserRole.user, auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.submitPaymentDetails);
router.post("/submit-coin-request/:quizId", (0, auth_1.default)(auth_constants_1.UserRole.user, auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.submitCoinRequest);
// Get user's current progress on a quiz
router.get("/:quizId/progress", quizProgress_controller_1.QuizProgressControllers.getMyProgress);
// Get leaderboard for a quiz (Can be public, but auth doesn't hurt)
router.get("/:quizId/leaderboard", quizProgress_controller_1.QuizProgressControllers.getLeaderboard);
router.get("/:quizId/leaderboard/admin", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.getLeaderboardForAdmin);
router.patch("/:quizId/leaderboard/save-draft", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.saveLeaderboardDraft);
router.patch("/:quizId/leaderboard/publish", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.publishLeaderboard);
router.delete("/:quizId/leaderboard/winner/remove/:userId", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.removeWinnerFromLeaderboard);
router.patch("/:progressId/approve-payment-transaction", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), quizProgress_controller_1.QuizProgressControllers.approvePaymentTransaction);
// Claim reward (Coins or Payment)
router.post("/:quizId/claim-reward", quizProgress_controller_1.QuizProgressControllers.claimReward);
exports.QuizProgressRoutes = router;
