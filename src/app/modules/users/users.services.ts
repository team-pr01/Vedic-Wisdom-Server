/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../errors/AppError";
import { User } from "../auth/auth.model";
import { infinitePaginate } from "../../utils/infinitePaginate";
import { deleteImageFromCloudinary, extractPublicId } from "../../utils/deleteImageFromCloudinary";
import { sendImageToCloudinary } from "../../utils/sendImageToCloudinary";
import mongoose, { Types } from "mongoose";
import { Conversation } from "../conversation/conversation.model";
import { SavedItem } from "../savedItem/savedItem.model";
import { QuizProgress } from "../quiz/quizProgress/quizProgress.model";
// import AppError from "../../errors/AppError";
// import httpStatus from "http-status";
// import { sendImageToCloudinary } from "../../utils/sendImageToCloudinary";
// import mongoose from "mongoose";
// import { calculateProfileSections } from "../../utils/calculateTutorProfileSections";

const getAllUsers = async (
  filters: any = {},
  skip = 0,
  limit = 10
) => {
  const query: any = {};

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
  if (filters.role) query.role = filters.role;
  if (filters.country) query.country = filters.country;
  if (filters.state) query.state = filters.state;
  if (filters.city) query.city = filters.city;
  if (filters.area) query.area = filters.area;

  /* STATUS LOGIC */
  if (filters.status && filters.status !== "all") {
    query.isSuspended = filters.status === "true";
  }

  if (filters.premiumUnlocked && filters.premiumUnlocked !== "all") {
    query.premiumUnlocked = filters.premiumUnlocked === "true";
  }

  return infinitePaginate(User, query, skip, limit);
};

const getAllUsersForChat = async (
  userId: string,
  conversationId?: string,
  keyword?: string,
  skip = 0,
  limit = 20
) => {
  const currentUserId = new Types.ObjectId(userId);

  // 1. Build the base query
  const query: any = {
    _id: { $ne: currentUserId },
    isDeleted: { $ne: true },
  };

  if (conversationId) {
    const group = await Conversation.findById(conversationId).select("members");
    if (!group) {
      throw new AppError(httpStatus.NOT_FOUND, "Group not found");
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
  const pipeline: any[] = [{ $match: query }];

  if (!keyword) {
    pipeline.push({ $sample: { size: limit } });
  } else {
    pipeline.push({ $sort: { name: 1 } });
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: limit });
  }

  // 3. Join with Conversation to check status based on `requestedBy`
  // 3. Join with Conversation to check status
  pipeline.push(
    {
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
    },
    {
      $addFields: {
        // Get the actual status from the most recent conversation
        latestStatus: { $arrayElemAt: ["$existingChat.messageRequestStatus", 0] },
      },
    },
    {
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
    },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        profilePicture: 1,
        isConnected: 1,
        connectionStatus: 1,
      },
    }
  );

  const [users, total] = await Promise.all([
    User.aggregate(pipeline),
    User.countDocuments(query),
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
};

const getSingleUserById = async (userId: string) => {
  const result = await User.findById(userId);
  return result;
};

const getMe = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  const result = await User.findById(userId);

  return result;
};

// Suspend user - actual operation on User model
const suspendUser = async (userId: string, payload: any) => {
  const user = await User.findByIdAndUpdate(userId, { isSuspended: true, suspensionReason: payload.suspensionReason });
  if (!user) throw new Error("User not found");

  return {};
};

const updateProfile = async (
  userId: string,
  payload: any,
  file?: Express.Multer.File
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  let profilePicture = user.profilePicture;

  /* HANDLE IMAGE UPDATE */
  if (file) {
    // Only try to delete if we have an existing image AND it's a cloudinary URL
    if (user.profilePicture && user.profilePicture.includes("cloudinary")) {
      const publicId = extractPublicId(user.profilePicture);
      if (publicId) {
        await deleteImageFromCloudinary(publicId);
      }
    }

    /* UPLOAD NEW IMAGE */
    const { secure_url } = await sendImageToCloudinary(
      `profile-${Date.now()}`,
      file.path
    );

    profilePicture = secure_url;
  }

  // 👈 Clean the payload to remove empty strings or undefined values
  // This prevents FormData from accidentally overwriting required DB fields
  const cleanPayload = Object.keys(payload).reduce((acc: any, key) => {
    if (payload[key] !== undefined && payload[key] !== "" && payload[key] !== "null") {
      acc[key] = payload[key];
    }
    return acc;
  }, {});

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      ...cleanPayload,
      profilePicture,
    },
    { new: true, runValidators: true } // 👈 runValidators ensures schema rules are applied
  );

  return updatedUser;
};

// Activate user back
const withdrawSuspension = async (userId: string) => {
  const user = await User.findByIdAndUpdate(userId, { isSuspended: false, suspensionReason: null });
  if (!user) throw new Error("User not found");

  return {};
};

// Activate user back
const deleteAccount = async (userId: string, payload: any) => {
  const user = await User.findByIdAndUpdate(userId, { isDeleted: true, accountDeleteReason: payload.accountDeleteReason });
  if (!user) throw new Error("User not found");

  return user;
};

// Activate user back
const restoreUsersDeletedAccount = async (userId: string) => {
  const user = await User.findByIdAndUpdate(userId, { isDeleted: false, accountDeleteReason: null });
  if (!user) throw new Error("User not found");

  return user;
};


const assignPagesToUser = async (payload: {
  userId: string;
  pages: string[];
}) => {
  const user = await User.findById(payload.userId);
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  const result = await User.findByIdAndUpdate(
    payload.userId,
    { assignedPages: payload.pages },
    { new: true, runValidators: true }
  );

  return result;
};

// Change user role (For admin)
const saveUserPushToken = async (payload: any) => {
  const user = await User.findById(payload?.userId);
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  const result = await User.findByIdAndUpdate(
    payload.userId,
    { expoPushToken: payload.expoPushToken },
    {
      new: true,
      runValidators: true,
    }
  );

  return result;
};

const getUserStats = async (userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid user ID.");
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);

  // Run all queries in parallel
  const [user, savedCounts, totalQuizTaken] = await Promise.all([
    // 1. Coins from User model
    User.findById(userObjectId).select("coins premiumUnlocked isSubscribedUser plan").lean(),

    // 2. Saved items counts (total + by type)
    SavedItem.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: "$itemType",
          count: { $sum: 1 },
        },
      },
    ]),

    // 3. Total quizzes taken (completed QuizProgress records)
    QuizProgress.countDocuments({
      userId: userObjectId,
      isCompleted: true,
    }),
  ]);

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  // Normalize saved items counts
  const savedCountsMap: Record<string, number> = {};
  savedCounts.forEach((item: any) => {
    savedCountsMap[item._id] = item.count;
  });

  const totalSavedItems = savedCounts.reduce(
    (sum: number, item: any) => sum + item.count,
    0
  );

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
};

export const UserServices = {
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
