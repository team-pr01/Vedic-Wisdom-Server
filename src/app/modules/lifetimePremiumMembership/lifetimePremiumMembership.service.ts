/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { isValidObjectId } from "mongoose";
import AppError from "../../errors/AppError";
import { infinitePaginate } from "../../utils/infinitePaginate";
import { User } from "../auth/auth.model";
import { LifetimePremiumMembership } from "./lifetimePremiumMembership.mode";

// User: submit application
const submitApplication = async (userId: string, payload: any) => {
    if (!isValidObjectId(userId)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid user id");
    }

    const existingUser = await User.findById(userId);
    if (!existingUser) {
        throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }

    // One application per user (adjust if re-applying after rejection is allowed)
    const existing = await LifetimePremiumMembership.findOne({ userId });
    if (existing) {
        if (existing.status === "pending") {
            throw new AppError(
                httpStatus.CONFLICT,
                "You already have a pending application"
            );
        }
        if (existing.status === "approved") {
            throw new AppError(
                httpStatus.CONFLICT,
                "Lifetime premium is already unlocked for your account"
            );
        }
    }

    const result = await LifetimePremiumMembership.create({
        userId,
        videoSummary: payload.videoSummary,
        quizScore: payload.quizScore,
    });
    return result;
};

// User: view own application status
const getMyApplication = async (userId: string) => {
    if (!isValidObjectId(userId)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid user id");
    }
    const result = await LifetimePremiumMembership.findOne({ userId });
    return result;
};

// Admin: list all applications
const getAllApplications = async (
    filters: any = {},
    skip = 0,
    limit = 10
) => {
    const query: any = {};

    if (filters.status) {
        query.status = filters.status;
    }
    if (filters.keyword) {
        const users = await User.find({
            $or: [
                { email: { $regex: filters.keyword, $options: "i" } },
                { name: { $regex: filters.keyword, $options: "i" } },
            ],
        }).select("_id");
        query.userId = { $in: users.map((u) => u._id) };
    }

    return infinitePaginate(
        LifetimePremiumMembership,
        query,
        skip,
        limit,
        [
            {
                path: "userId",
                select: "name email phoneNumber profilePicture _id role referralCode referralCount",
            },
        ]
    );
};

// Admin: get single application (explicit name)
const getSingleMembershipApplicationById = async (applicationId: string) => {
  if (!isValidObjectId(applicationId)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid application id");
  }

  const result = await LifetimePremiumMembership.findById(applicationId).populate(
    "userId"
  );
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Application not found");
  }

  return result;
};

// Admin: approve
const approveApplication = async (applicationId: string) => {
    if (!isValidObjectId(applicationId)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid application id");
    }

    const application = await LifetimePremiumMembership.findById(applicationId);
    if (!application) {
        throw new AppError(httpStatus.NOT_FOUND, "Application not found");
    }
    if (application.status === "approved") {
        throw new AppError(httpStatus.CONFLICT, "Application already approved");
    }

    application.status = "approved";
    application.rejectionReason = null;
    application.reviewedAt = new Date();
    await application.save();

    // unlock premium on the user profile
    await User.findByIdAndUpdate(application.userId, {
        premiumUnlocked: true,
    });

    return application;
};

// Admin: reject
const rejectApplication = async (
    applicationId: string,
    reason?: string
) => {
    if (!isValidObjectId(applicationId)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid application id");
    }

    const application = await LifetimePremiumMembership.findById(applicationId);
    if (!application) {
        throw new AppError(httpStatus.NOT_FOUND, "Application not found");
    }
    if (application.status === "rejected") {
        throw new AppError(httpStatus.CONFLICT, "Application already rejected");
    }

    application.status = "rejected";
    application.rejectionReason = reason || null;
    application.reviewedAt = new Date();
    await application.save();

    // unlock premium on the user profile
    await User.findByIdAndUpdate(application.userId, {
        premiumUnlocked: false,
    });

    return application;
};

// Admin: delete
const deleteApplication = async (applicationId: string) => {
    if (!isValidObjectId(applicationId)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid application id");
    }
    const result = await LifetimePremiumMembership.findByIdAndDelete(applicationId);
    if (!result) {
        throw new AppError(httpStatus.NOT_FOUND, "Application not found");
    }
    return result;
};

export const LifetimePremiumMembershipServices = {
    submitApplication,
    getMyApplication,
    getAllApplications,
    getSingleMembershipApplicationById,
    approveApplication,
    rejectApplication,
    deleteApplication,
};