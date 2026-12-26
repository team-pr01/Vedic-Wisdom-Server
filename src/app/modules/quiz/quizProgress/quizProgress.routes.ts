import express from "express";
import { UserRole } from "../../auth/auth.constants";
import auth from "../../../middlewares/auth";
import { QuizProgressControllers } from "./quizProgress.controller";

const router = express.Router();

// All routes here require the user to be logged in
router.use(auth(UserRole.user, UserRole.admin, UserRole.moderator));

// For getting all progress
router.get(
    "/my-progress",
    auth(UserRole.user, UserRole.admin, UserRole.moderator),
    QuizProgressControllers.getMyAllProgress
);

// Submit Payment Details for Prize
router.post(
    "/submit-payment-details/:quizId",
    auth(UserRole.user, UserRole.admin, UserRole.moderator),
    QuizProgressControllers.submitPaymentDetails
);

router.post(
  "/submit-coin-request/:quizId",
  auth(UserRole.user, UserRole.admin, UserRole.moderator),
  QuizProgressControllers.submitCoinRequest
);

// Get user's current progress on a quiz
router.get("/:quizId/progress", QuizProgressControllers.getMyProgress);

// Get leaderboard for a quiz (Can be public, but auth doesn't hurt)
router.get("/:quizId/leaderboard", QuizProgressControllers.getLeaderboard);

router.get(
  "/:quizId/leaderboard/admin",
  auth(UserRole.admin, UserRole.moderator),
  QuizProgressControllers.getLeaderboardForAdmin
);

router.patch(
  "/:quizId/leaderboard/save-draft",
  auth(UserRole.admin, UserRole.moderator),
  QuizProgressControllers.saveLeaderboardDraft
);

router.patch(
  "/:quizId/leaderboard/publish",
  auth(UserRole.admin, UserRole.moderator),
  QuizProgressControllers.publishLeaderboard
);

router.delete(
  "/:quizId/leaderboard/winner/remove/:userId",
  auth(UserRole.admin, UserRole.moderator),
  QuizProgressControllers.removeWinnerFromLeaderboard
);

router.patch(
  "/:progressId/approve-payment-transaction",
 auth(UserRole.admin, UserRole.moderator),
  QuizProgressControllers.approvePaymentTransaction
);

// Claim reward (Coins or Payment)
router.post("/:quizId/claim-reward", QuizProgressControllers.claimReward);




export const QuizProgressRoutes = router;