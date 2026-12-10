/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { HeroBannerServices } from "./heroBanner.service";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";

// Add hero banner
const addHeroBanner = catchAsync(async (req, res) => {
  const file = req.file;
  const result = await HeroBannerServices.addHeroBanner(file);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Hero banner added successfully",
    data: result,
  });
});

// Get active banners (for App)
const getActiveHeroBanners = catchAsync(async (req, res) => {
  const result = await HeroBannerServices.getActiveHeroBanners();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Hero banners fetched successfully",
    data: result,
  });
});

// Get all banners (for Admin)
const getAllHeroBanners = catchAsync(async (req, res) => {
  const result = await HeroBannerServices.getAllHeroBanners();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "All hero banners fetched successfully",
    data: result,
  });
});

// Delete banner
const deleteHeroBanner = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await HeroBannerServices.deleteHeroBanner(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Hero banner deleted successfully",
    data: result,
  });
});

// Toggle status
const toggleHeroBannerStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    throw new Error("isActive must be a boolean");
  }

  const result = await HeroBannerServices.toggleHeroBannerStatus(id, isActive);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Hero banner ${isActive ? "activated" : "deactivated"}`,
    data: result,
  });
});

export const HeroBannerControllers = {
  addHeroBanner,
  getActiveHeroBanners,
  getAllHeroBanners,
  deleteHeroBanner,
  toggleHeroBannerStatus,
};