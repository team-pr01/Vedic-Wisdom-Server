"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroBannerControllers = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const heroBanner_service_1 = require("./heroBanner.service");
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
// Add hero banner
const addHeroBanner = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const file = req.file;
    const result = yield heroBanner_service_1.HeroBannerServices.addHeroBanner(file);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: "Hero banner added successfully",
        data: result,
    });
}));
// Get active banners (for App)
const getActiveHeroBanners = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield heroBanner_service_1.HeroBannerServices.getActiveHeroBanners();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Hero banners fetched successfully",
        data: result,
    });
}));
// Get all banners (for Admin)
const getAllHeroBanners = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield heroBanner_service_1.HeroBannerServices.getAllHeroBanners();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "All hero banners fetched successfully",
        data: result,
    });
}));
// Delete banner
const deleteHeroBanner = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield heroBanner_service_1.HeroBannerServices.deleteHeroBanner(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Hero banner deleted successfully",
        data: result,
    });
}));
// Toggle status
const toggleHeroBannerStatus = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
        throw new Error("isActive must be a boolean");
    }
    const result = yield heroBanner_service_1.HeroBannerServices.toggleHeroBannerStatus(id, isActive);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: `Hero banner ${isActive ? "activated" : "deactivated"}`,
        data: result,
    });
}));
exports.HeroBannerControllers = {
    addHeroBanner,
    getActiveHeroBanners,
    getAllHeroBanners,
    deleteHeroBanner,
    toggleHeroBannerStatus,
};
