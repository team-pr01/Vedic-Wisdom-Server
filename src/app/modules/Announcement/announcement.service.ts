import AppError from "../../errors/AppError";
import httpStatus from "http-status";
import { TAnnouncement } from "./announcement.interface";
import { Announcement } from "./announcement.model";
import { infinitePaginate } from "../../utils/infinitePaginate";


// Add announcement
const addAnnouncement = async (payload: TAnnouncement) => {
  const result = await Announcement.create(payload);
  return result;
};

// Get active announcements (for App)
const getActiveAnnouncements = async () => {
  const result = await Announcement.find({ isActive: true }).sort({
    createdAt: -1,
  });
  return result;
};

const getSingleAnnouncementById = async (id: string) => {
  const result = await Announcement.findById(id);
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Announcement not found");
  }
  return result;
};

// Get all announcements (for Admin)
const getAllAnnouncements = async (skip = 0, limit = 10) => {
  return infinitePaginate(
    Announcement,
    {},
    skip,
    limit,
    [],
  );
};

// Update announcement
const updateAnnouncement = async (
  id: string,
  payload: Partial<TAnnouncement>
) => {
  const result = await Announcement.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Announcement not found");
  }

  return result;
};

// Delete announcement
const deleteAnnouncement = async (id: string) => {
  const result = await Announcement.findByIdAndDelete(id);

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Announcement not found");
  }

  return result;
};

// Toggle status
const toggleAnnouncementStatus = async (id: string, isActive: boolean) => {
  const result = await Announcement.findByIdAndUpdate(
    id,
    { isActive },
    { new: true }
  );

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Announcement not found");
  }

  return result;
};

export const AnnouncementServices = {
  addAnnouncement,
  getActiveAnnouncements,
  getAllAnnouncements,
  getSingleAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  toggleAnnouncementStatus,
};