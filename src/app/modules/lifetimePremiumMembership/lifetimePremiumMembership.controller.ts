import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { LifetimePremiumMembershipServices } from "./lifetimePremiumMembership.service";

// User: submit
const submitApplication = catchAsync(async (req, res) => {
  const userId = req.user?.userId;
  const result = await LifetimePremiumMembershipServices.submitApplication(
    String(userId),
    req.body
  );

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Application submitted successfully",
    data: result,
  });
});

// User: my application
const getMyApplication = catchAsync(async (req, res) => {
  const userId = req.user?.userId;
  const result = await LifetimePremiumMembershipServices.getMyApplication(
    String(userId)
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Application fetched successfully",
    data: result,
  });
});

// Admin: list
const getAllApplications = catchAsync(async (req, res) => {
  const { status, keyword, skip = "0", limit = "10" } = req.query;

  const parsedSkip = Math.max(0, parseInt(String(skip), 10) || 0);
  const parsedLimit = Math.min(
    100,
    Math.max(1, parseInt(String(limit), 10) || 10)
  );

  const filters = {
    status: typeof status === "string" ? status : undefined,
    keyword: typeof keyword === "string" ? keyword : undefined,
  };

  const result = await LifetimePremiumMembershipServices.getAllApplications(
    filters,
    parsedSkip,
    parsedLimit
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Applications fetched successfully",
    data: {
      applications: result.data,
      meta: result.meta,
    },
  });
});

// Admin: single application (explicit name)
const getSingleMembershipApplicationById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result =
    await LifetimePremiumMembershipServices.getSingleMembershipApplicationById(
      id
    );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Application fetched successfully",
    data: result,
  });
});

// Admin: approve
const approveApplication = catchAsync(async (req, res) => {
  const { applicationId } = req.params;
  const result = await LifetimePremiumMembershipServices.approveApplication(
    applicationId,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Application approved successfully",
    data: result,
  });
});

// Admin: reject
const rejectApplication = catchAsync(async (req, res) => {
  const { applicationId } = req.params;
  const { reason } = req.body || {};

  const result = await LifetimePremiumMembershipServices.rejectApplication(
    applicationId,
    reason
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Application rejected successfully",
    data: result,
  });
});

// Admin: delete
const deleteApplication = catchAsync(async (req, res) => {
  const { applicationId } = req.params;
  const result =
    await LifetimePremiumMembershipServices.deleteApplication(applicationId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Application deleted successfully",
    data: result,
  });
});

export const LifetimePremiumMembershipControllers = {
  submitApplication,
  getMyApplication,
  getAllApplications,
  getSingleMembershipApplicationById,   
  approveApplication,
  rejectApplication,
  deleteApplication,
};