/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { HeroBanner } from "./heroBanner.model";
import { sendImageToCloudinary } from "../../utils/sendImageToCloudinary";
import AppError from "../../errors/AppError";
import { deleteImageFromCloudinary, extractPublicId } from "../../utils/deleteImageFromCloudinary";

// Add a new hero banner
const addHeroBanner = async (file: Express.Multer.File | undefined) => {
  if (!file) {
    throw new AppError(httpStatus.BAD_REQUEST, "Image file is required");
  }

  const imageName = `hero-banner-${Date.now()}`;
  const path = file.path;

  const { secure_url } = await sendImageToCloudinary(imageName, path);

  const result = await HeroBanner.create({ imageUrl: secure_url });
  return result;
};

// Get all active banners (for App)
const getActiveHeroBanners = async () => {
  const banners = await HeroBanner.find({ isActive: true })
    .sort({ order: 1, createdAt: -1 })
    .lean();

  return banners;
};

// Get all banners (for Admin panel)
const getAllHeroBanners = async () => {
  const banners = await HeroBanner.find()
    .sort({ order: 1, createdAt: -1 })
    .lean();

  return banners;
};

// Delete a banner
const deleteHeroBanner = async (bannerId: string) => {
  const existing = await HeroBanner.findById(bannerId);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, "Hero banner not found");
  }

  // Delete from Cloudinary
  if (existing.imageUrl) {
    const publicId = extractPublicId(existing.imageUrl);
    await deleteImageFromCloudinary(publicId);
  }

  await HeroBanner.findByIdAndDelete(bannerId);
  return { success: true, message: "Hero banner deleted" };
};

// Toggle active status (optional)
const toggleHeroBannerStatus = async (bannerId: string, isActive: boolean) => {
  const existing = await HeroBanner.findById(bannerId);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, "Hero banner not found");
  }

  const result = await HeroBanner.findByIdAndUpdate(
    bannerId,
    { isActive },
    { new: true }
  );

  return result;
};

export const HeroBannerServices = {
  addHeroBanner,
  getActiveHeroBanners,
  getAllHeroBanners,
  deleteHeroBanner,
  toggleHeroBannerStatus,
};