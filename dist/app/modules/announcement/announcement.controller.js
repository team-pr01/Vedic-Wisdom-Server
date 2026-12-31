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
exports.AnnouncementControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const announcement_service_1 = require("./announcement.service");
// Add announcement
const addAnnouncement = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_service_1.AnnouncementServices.addAnnouncement(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: "Announcement added successfully",
        data: result,
    });
}));
// Get active announcements (for App)
const getActiveAnnouncements = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_service_1.AnnouncementServices.getActiveAnnouncements();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Active announcements fetched successfully",
        data: result,
    });
}));
// Get all announcements (for Admin)
const getAllAnnouncements = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { skip = "0", limit = "10" } = req.query;
    const result = yield announcement_service_1.AnnouncementServices.getAllAnnouncements(Number(skip), Number(limit));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Announcements fetched successfully",
        data: {
            announcements: result.data,
            meta: result.meta,
        },
    });
}));
const getSingleAnnouncementById = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield announcement_service_1.AnnouncementServices.getSingleAnnouncementById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Ayurveda fetched successfully.",
        data: result,
    });
}));
// Update announcement
const updateAnnouncement = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield announcement_service_1.AnnouncementServices.updateAnnouncement(id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Announcement updated successfully",
        data: result,
    });
}));
// Delete announcement
const deleteAnnouncement = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield announcement_service_1.AnnouncementServices.deleteAnnouncement(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Announcement deleted successfully",
        data: result,
    });
}));
// Toggle status
const toggleAnnouncementStatus = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
        throw new Error("isActive must be a boolean");
    }
    const result = yield announcement_service_1.AnnouncementServices.toggleAnnouncementStatus(id, isActive);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: `Announcement ${isActive ? "activated" : "deactivated"}`,
        data: result,
    });
}));
exports.AnnouncementControllers = {
    addAnnouncement,
    getActiveAnnouncements,
    getAllAnnouncements,
    getSingleAnnouncementById,
    updateAnnouncement,
    deleteAnnouncement,
    toggleAnnouncementStatus,
};
