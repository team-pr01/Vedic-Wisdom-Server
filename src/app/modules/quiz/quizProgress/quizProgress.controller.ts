import httpStatus from "http-status";
import { QuizProgressServices } from "./quizProgress.service";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";

const getMyProgress = catchAsync(async (req, res) => {
  const { quizId } = req.params;
  const userId = req.user.userId;

  const result = await QuizProgressServices.getMyProgress(quizId, userId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Progress fetched successfully",
    data: result,
  });
});

const getMyAllProgress = catchAsync(async (req, res) => {
  const userId = req.user.userId;

  const result = await QuizProgressServices.getMyAllProgress(userId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "All progress fetched successfully",
    data: result,
  });
});

const getLeaderboard = catchAsync(async (req, res) => {
  const { quizId } = req.params;
  const userId = req.user.userId;

  const result = await QuizProgressServices.getLeaderboard(quizId, userId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leaderboard fetched successfully",
    data: result,
  });
});

const getLeaderboardForAdmin = catchAsync(async (req, res) => {
  const { quizId } = req.params;

  const result = await QuizProgressServices.getLeaderboardForAdmin(quizId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leaderboard fetched successfully",
    data: result,
  });
});

const claimReward = catchAsync(async (req, res) => {
  const { quizId } = req.params;
  const { rewardClaimMethod, paymentDetails } = req.body;
  const userId = req.user.userId;

  const result = await QuizProgressServices.claimReward(
    quizId,
    userId,
    rewardClaimMethod,
    paymentDetails
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Reward claimed successfully",
    data: result,
  });
});

const submitPaymentDetails = catchAsync(async (req, res) => {
  const { quizId } = req.params;
  const userId = req.user.userId;
  const { paymentDetails } = req.body;

  const result = await QuizProgressServices.submitPaymentDetails(
    quizId,
    userId,
    paymentDetails
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Payment details submitted successfully. Your reward will be processed shortly.",
    data: result,
  });
});

const submitCoinRequest = catchAsync(async (req, res) => {
  const { quizId } = req.params;
  const userId = req.user.userId;
  const { coinAmountWon } = req.body;

  const result = await QuizProgressServices.submitCoinRequest(quizId, userId, coinAmountWon);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Coin request submitted successfully. It will be processed by the admin.",
    data: result,
  });
});

const saveLeaderboardDraft = catchAsync(async (req, res) => {
  const { quizId } = req.params;
  const { leaderboard } = req.body;

  const result = await QuizProgressServices.saveLeaderboardDraft(quizId, leaderboard);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leaderboard draft saved successfully",
    data: result,
  });
});

const publishLeaderboard = catchAsync(async (req, res) => {
  const { quizId } = req.params;
  const { leaderboard } = req.body;

  const result = await QuizProgressServices.publishLeaderboard(quizId, leaderboard);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Leaderboard published successfully",
    data: result,
  });
});

const removeWinnerFromLeaderboard = catchAsync(async (req, res) => {
  const { quizId, userId } = req.params;

  const result = await QuizProgressServices.removeWinnerFromLeaderboard(
    quizId,
    userId
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Winner removed from leaderboard successfully",
    data: result,
  });
});

const approvePaymentTransaction = catchAsync(async (req, res) => {
  const { progressId } = req.params;
  const { rewardClaimMethod, paymentStatus } = req.body;

  const result = await QuizProgressServices.approvePaymentTransaction(
    progressId,
    { rewardClaimMethod, paymentStatus }
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Payment transaction updated successfully",
    data: result,
  });
});

export const QuizProgressControllers = {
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