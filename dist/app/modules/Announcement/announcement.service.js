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
exports.AnnouncementServices = void 0;
const announcement_model_1 = require("./announcement.model");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const http_status_1 = __importDefault(require("http-status"));
// Add announcement
const addAnnouncement = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_model_1.Announcement.create(payload);
    return result;
});
// Get active announcements (for App)
const getActiveAnnouncements = () => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_model_1.Announcement.find({ isActive: true }).sort({
        createdAt: -1,
    });
    return result;
});
// Get all announcements (for Admin)
const getAllAnnouncements = () => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_model_1.Announcement.find().sort({ createdAt: -1 });
    return result;
});
// Update announcement
const updateAnnouncement = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_model_1.Announcement.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    });
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Announcement not found");
    }
    return result;
});
// Delete announcement
const deleteAnnouncement = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_model_1.Announcement.findByIdAndDelete(id);
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Announcement not found");
    }
    return result;
});
// Toggle status
const toggleAnnouncementStatus = (id, isActive) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield announcement_model_1.Announcement.findByIdAndUpdate(id, { isActive }, { new: true });
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Announcement not found");
    }
    return result;
});
exports.AnnouncementServices = {
    addAnnouncement,
    getActiveAnnouncements,
    getAllAnnouncements,
    updateAnnouncement,
    deleteAnnouncement,
    toggleAnnouncementStatus,
};
