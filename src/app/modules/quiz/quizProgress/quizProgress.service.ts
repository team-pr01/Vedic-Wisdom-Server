/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { QuizProgress } from "./quizProgress.model";
import Quiz from "../quiz.model";
import AppError from "../../../errors/AppError";
import { User } from "../../auth/auth.model";

// Get User Progress
const getMyProgress = async (quizId: string, userId: string) => {
    const progress = await QuizProgress.findOne({ quizId, userId });
    if (!progress) throw new AppError(httpStatus.NOT_FOUND, "Progress not found. Start the quiz first.");
    return progress;
};

const getMyAllProgress = async (userId: string) => {
  const result = await QuizProgress.find({ userId })
    .populate({
      path: "quizId",
      select: "name type levels isLeaderboardPublished",
    })
    .sort({ updatedAt: -1 }); // Optional: Show most recently played first

  return result;
};

// Get Leaderboard
const getLeaderboard = async (quizId: string, userId: string) => {
  // 1. Fetch the Quiz to get the Prize pool
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  // 2. Fetch completed participants
  const completed = await QuizProgress.find({ quizId, isCompleted: true })
    .populate("userId", "name profilePicture")
    .lean();

  // Check if the admin has published the leaderboard (or saved ranks exist)
  const useSavedRanks =
    quiz.isLeaderboardPublished === true ||
    completed.some((c) => c.rank !== null && c.rank !== undefined);

  // Sort: by saved rank if available, otherwise by score/time
  const sorted = useSavedRanks
    ? completed.sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity))
    : completed.sort(
        (a, b) =>
          (b.totalScore ?? 0) - (a.totalScore ?? 0) ||
          (a.overallTimeTaken ?? 0) - (b.overallTimeTaken ?? 0)
      );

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
    const rank = useSavedRanks ? (entry.rank ?? index + 1) : index + 1;
    const prizeKey = prizeKeys[rank - 1] as keyof typeof quiz.prize;
    const prizeAmount = Number(quiz.prize?.[prizeKey] || 0);
    const user = entry.userId as any;

    return {
      rank,
      userId: user?._id || null,
      name: user?.name || "Unknown",
      profilePicture: user?.profilePicture || null,
      quizId: entry.quizId,
      prizeAmount,
      currency: quiz.prize?.currency || "৳",
      isRewardClaimed: entry.isRewardClaimed || false,
      paymentStatus: entry.paymentStatus || "pending",
    };
  });

  // 4. Find the current user's rank
  let yourRank: number | null = null;
  let yourPrize = 0;
  let yourIsRewardClaimed = false;
  let yourPaymentStatus: string | null = null; // 👈 New

  const userProgress = completed.find(
    (entry: any) => String(entry.userId?._id) === String(userId)
  );

  if (userProgress) {
    if (useSavedRanks && userProgress.rank) {
      // Use the saved/published rank
      yourRank = userProgress.rank;
    } else {
      // Auto-calculate rank
      yourRank =
        (await QuizProgress.countDocuments({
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
      const yourPrizeKey = prizeKeys[yourRank - 1] as keyof typeof quiz.prize;
      yourPrize = Number(quiz.prize?.[yourPrizeKey] || 0);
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
    currency: quiz.prize?.currency || "BDT",
  };
};

const getLeaderboardForAdmin = async (quizId: string) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  const completed = await QuizProgress.find({ quizId, isCompleted: true })
    .populate("userId", "name profilePicture email phoneNumber")
    .lean();

  // Total participants (all QuizProgress records for this quiz)
  const totalParticipants = await QuizProgress.countDocuments({ quizId });

  // If any record already has a saved rank, respect rank ordering.
  const hasSavedRanks = completed.some(
    (c) => c.rank !== null && c.rank !== undefined
  );

  const sorted = hasSavedRanks
    ? completed.sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity))
    : completed.sort(
        (a, b) =>
          (b.totalScore ?? 0) - (a.totalScore ?? 0) ||
          (a.overallTimeTaken ?? 0) - (b.overallTimeTaken ?? 0)
      );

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
    const rank = hasSavedRanks ? (entry.rank ?? index + 1) : index + 1;
    const prizeKey = prizeKeys[rank - 1] as keyof typeof quiz.prize;
    const user = entry.userId as any;

    return {
      progressId: entry._id,
      rank,
      userId: user?._id || null,
      name: user?.name || "Unknown",
      email: user?.email || "",
      phoneNumber: user?.phoneNumber || "",
      profilePicture: user?.profilePicture || null,
      quizId: entry.quizId,
      totalScore: entry.totalScore ?? 0,
      overallTimeTaken: entry.overallTimeTaken ?? 0,

      // Reward / Payment fields from QuizProgress
      prizeAmount: Number(quiz.prize?.[prizeKey] || 0),
      prizeAmountWon: Number(entry.prizeAmountWon || 0),
      coinAmountWon: Number(entry.coinAmountWon || 0),
      currency: quiz.prize?.currency || "৳",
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
};

// Claim Reward
const claimReward = async (
    quizId: string,
    userId: string,
    rewardClaimMethod: "coins" | "payment",
    paymentDetails?: { method: string; accountNumber: string }
) => {
    const progress = await QuizProgress.findOne({ quizId, userId });
    if (!progress) throw new AppError(httpStatus.NOT_FOUND, "Progress not found");

    if (progress.isRewardClaimed) {
        throw new AppError(httpStatus.BAD_REQUEST, "Reward already claimed");
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");

    // Calculate Rank dynamically (or you can run a CRON job to assign ranks)
    const rank = await QuizProgress.countDocuments({
        quizId,
        isCompleted: true,
        $or: [
            { totalScore: { $gt: progress.totalScore } },
            { totalScore: progress.totalScore, overallTimeTaken: { $lt: progress.overallTimeTaken } },
        ],
    }) + 1;

    if (rank > 10) {
        throw new AppError(httpStatus.BAD_REQUEST, "You are not within the top 10 to claim a reward.");
    }

    // Get prize amount based on rank
    const prizeKey = `prize${["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][rank - 1]}`;
    const prizeAmount = (quiz.prize as any)[prizeKey] || 0;

    progress.rank = rank;
    progress.prizeAmountWon = prizeAmount;
    progress.isRewardClaimed = true;
    progress.rewardClaimMethod = rewardClaimMethod;

    if (rewardClaimMethod === "coins") {
        // Add coins to user
        await User.findByIdAndUpdate(userId, { $inc: { coins: prizeAmount } });
    } else if (rewardClaimMethod === "payment" && paymentDetails) {
        progress.paymentDetails = paymentDetails;
    }

    await progress.save();
    return progress;
};

const submitPaymentDetails = async (
  quizId: string,
  userId: string,
  paymentDetails: {
    method: string;
    accountName?: string;
    branchName?: string;
    routingNumber?: string;
    accountNumber: string;
  }
) => {
  const progress = await QuizProgress.findOne({ quizId, userId });

  if (!progress) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz progress not found");
  }

  // Ensure they are actually a winner and haven't claimed it yet
  if (!progress.isCompleted || !progress.rank || progress.rank > 10) {
    throw new AppError(httpStatus.BAD_REQUEST, "You are not eligible for a prize.");
  }

  if (progress.isRewardClaimed) {
    throw new AppError(httpStatus.BAD_REQUEST, "Reward has already been claimed.");
  }

  // Update progress with payment details
  progress.paymentDetails = paymentDetails;
  progress.isRewardClaimed = true;
  progress.rewardClaimMethod = "payment";

  await progress.save();

  return progress;
};

const submitCoinRequest = async (
  quizId: string,
  userId: string,
  coinAmountWon: number
) => {
  const progress = await QuizProgress.findOne({ quizId, userId });

  if (!progress) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz progress not found");
  }

  if (!progress.isCompleted) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You have not completed the quiz yet."
    );
  }

  if (progress.isRewardClaimed) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Reward has already been claimed."
    );
  }

  const quiz = await Quiz.findById(quizId);
  if (!quiz) throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");

  // 1. Determine rank
  // ✅ Use the saved/published rank if it exists; otherwise compute dynamically
  let rank: number | null = progress.rank ?? null;

  if (!rank) {
    rank =
      (await QuizProgress.countDocuments({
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
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "You are not within the top 10 to claim a reward."
    );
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
  const prizeKey = prizeKeys[rank - 1] as keyof typeof quiz.prize;
  const prizeAmount = Number(quiz.prize?.[prizeKey] || 0);

  if (prizeAmount <= 0) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "No prize amount set for your rank."
    );
  }

  // 3. Validate coin amount
  const parsedCoinAmount = Number(coinAmountWon);
  if (!parsedCoinAmount || parsedCoinAmount <= 0) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Valid coinAmountWon is required."
    );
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

  await progress.save();

  return progress;
};

// Common helper: save ranks for the quiz
const saveRanks = async (
  quizId: string,
  leaderboard: { userId: string; rank: number; isAddedManually?: boolean }[]
) => {
  if (!Array.isArray(leaderboard) || leaderboard.length === 0) {
    throw new AppError(httpStatus.BAD_REQUEST, "Leaderboard data is required");
  }

  const bulkOps = leaderboard.map((entry, idx) => {
    const updateDoc: any = {
      $set: {
        rank: Number(entry.rank ?? idx + 1),
        isCompleted: true,
        ...(entry.isAddedManually ? { isAddedManually: true } : {}),
      },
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

 await QuizProgress.bulkWrite(bulkOps);
};

// ---------------- SAVE DRAFT ----------------
const saveLeaderboardDraft = async (
  quizId: string,
  leaderboard: { userId: string; rank: number; isAddedManually?: boolean }[]
) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  await saveRanks(quizId, leaderboard);

  // Do NOT change isLeaderboardPublished
  return { quizId, saved: true, published: quiz.isLeaderboardPublished };
};

// ---------------- PUBLISH LEADERBOARD ----------------
const publishLeaderboard = async (
  quizId: string,
  leaderboard: { userId: string; rank: number; isAddedManually?: boolean }[]
) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz not found");
  }

  await saveRanks(quizId, leaderboard);

  quiz.isLeaderboardPublished = true;
  await quiz.save();

  return { quizId, saved: true, published: true };
};

const removeWinnerFromLeaderboard = async (quizId: string, userId: string) => {
  if (!quizId || !userId) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "quizId and userId are required"
    );
  }

  // Find the progress entry
  const progress = await QuizProgress.findOne({ quizId, userId });

  if (!progress) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "User is not in this quiz leaderboard"
    );
  }

  // Only allow removing manually added winners
  if (!progress.isAddedManually) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Only manually added winners can be removed"
    );
  }

  await QuizProgress.deleteOne({ _id: progress._id });

  // Re-arrange remaining ranks sequentially (only if the leaderboard was ranked)
  const remaining = await QuizProgress.find({ quizId, isCompleted: true })
    .sort({ rank: 1 })
    .lean();

  const rankedRemaining = remaining.filter(
    (r) => r.rank !== null && r.rank !== undefined
  );

  if (rankedRemaining.length > 0) {
    const bulkOps = rankedRemaining.map((r, idx) => ({
      updateOne: {
        filter: { _id: r._id },
        update: { $set: { rank: idx + 1 } },
      },
    }));
    await QuizProgress.bulkWrite(bulkOps);
  }

  return {
    quizId,
    removedUserId: userId,
    message: "Manual winner removed successfully",
  };
};

const approvePaymentTransaction = async (
  progressId: string,
  payload: {
    rewardClaimMethod?: "coins" | "payment" | string;
    paymentStatus?: "pending" | "processing" | "completed";
  }
) => {
  const { rewardClaimMethod, paymentStatus } = payload || {};

  const progress = await QuizProgress.findById(progressId);
  if (!progress) {
    throw new AppError(httpStatus.NOT_FOUND, "Quiz progress not found");
  }

  if (!progress.isRewardClaimed) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "This reward has not been claimed yet"
    );
  }

  // Determine the effective claim method
  const method = rewardClaimMethod || progress.rewardClaimMethod;

  if (!method) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "rewardClaimMethod is required"
    );
  }

  const isCoin = method === "coin" || method === "coins";
  const isPayment = method === "payment";

  // ---------- COIN ----------
  if (isCoin) {
    const coinAmount = Number(progress.coinAmountWon || 0);

    if (coinAmount <= 0) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Coin amount to credit is invalid"
      );
    }

    // Prevent double-crediting if already approved
    if (progress.paymentStatus === "completed") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "This coin reward has already been approved"
      );
    }

    // Add coins to the user's wallet
    const updatedUser = await User.findByIdAndUpdate(
      progress.userId,
      { $inc: { coins: coinAmount } },
      { new: true }
    );

    if (!updatedUser) {
      throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }

    progress.rewardClaimMethod = "coins";
    progress.paymentStatus = "completed";
    await progress.save();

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
    if (
      !paymentStatus ||
      !["pending", "processing", "completed"].includes(paymentStatus)
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Valid paymentStatus is required"
      );
    }

    progress.rewardClaimMethod = "payment";
    progress.paymentStatus = paymentStatus;
    await progress.save();

    return {
      progressId: progress._id,
      userId: progress.userId,
      rewardClaimMethod: "payment",
      paymentStatus: progress.paymentStatus,
    };
  }

  throw new AppError(
    httpStatus.BAD_REQUEST,
    `Unsupported rewardClaimMethod: ${method}`
  );
};


export const QuizProgressServices = {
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