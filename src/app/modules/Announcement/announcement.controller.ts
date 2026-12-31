import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { AnnouncementServices } from "./announcement.service";

// Add announcement
const addAnnouncement = catchAsync(async (req, res) => {
  const result = await AnnouncementServices.addAnnouncement(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Announcement added successfully",
    data: result,
  });
});

// Get active announcements (for App)
const getActiveAnnouncements = catchAsync(async (req, res) => {
  const result = await AnnouncementServices.getActiveAnnouncements();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Active announcements fetched successfully",
    data: result,
  });
});

// Get all announcements (for Admin)
const getAllAnnouncements = catchAsync(async (req, res) => {
  const { skip = "0", limit = "10" } = req.query;

  const result = await AnnouncementServices.getAllAnnouncements(
    Number(skip),
    Number(limit)
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Announcements fetched successfully",
    data: {
      announcements: result.data,
      meta: result.meta,
    },
  });
});

const getSingleAnnouncementById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await AnnouncementServices.getSingleAnnouncementById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Ayurveda fetched successfully.",
    data: result,
  });
});

// Update announcement
const updateAnnouncement = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await AnnouncementServices.updateAnnouncement(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Announcement updated successfully",
    data: result,
  });
});

// Delete announcement
const deleteAnnouncement = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await AnnouncementServices.deleteAnnouncement(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Announcement deleted successfully",
    data: result,
  });
});

// Toggle status
const toggleAnnouncementStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    throw new Error("isActive must be a boolean");
  }

  const result = await AnnouncementServices.toggleAnnouncementStatus(
    id,
    isActive
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Announcement ${isActive ? "activated" : "deactivated"}`,
    data: result,
  });
});

export const AnnouncementControllers = {
  addAnnouncement,
  getActiveAnnouncements,
  getAllAnnouncements,
  getSingleAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  toggleAnnouncementStatus,
};