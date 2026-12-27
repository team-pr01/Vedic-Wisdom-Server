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
exports.EmergencyServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const emergency_model_1 = __importDefault(require("./emergency.model"));
const emergency_model_2 = __importDefault(require("./emergency.model"));
const sendNotificationToMultipleUsers_1 = require("../../utils/sendNotificationToMultipleUsers");
const infinitePaginate_1 = require("../../utils/infinitePaginate");
const forwardMessageToOthers = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { emergencyMessageId, userIds } = payload;
    const emergencyMessage = yield emergency_model_2.default.findById(emergencyMessageId).populate("userId");
    if (!emergencyMessage) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Emergency message not found");
    }
    ;
    const title = "Emergency alert on your area";
    const message = (emergencyMessage === null || emergencyMessage === void 0 ? void 0 : emergencyMessage.message) || "";
    const data = {
        name: ((_a = emergencyMessage === null || emergencyMessage === void 0 ? void 0 : emergencyMessage.userId) === null || _a === void 0 ? void 0 : _a.name) || "",
        location: (emergencyMessage === null || emergencyMessage === void 0 ? void 0 : emergencyMessage.location) || "",
        phoneNumber: (emergencyMessage === null || emergencyMessage === void 0 ? void 0 : emergencyMessage.phoneNumber) || ((_b = emergencyMessage === null || emergencyMessage === void 0 ? void 0 : emergencyMessage.userId) === null || _b === void 0 ? void 0 : _b.phoneNumber) || "",
    };
    yield (0, sendNotificationToMultipleUsers_1.sendNotificationToMultipleUsers)(userIds, title, message, data);
    yield emergency_model_2.default.updateOne({ _id: emergencyMessageId }, { $set: { status: "forwarded" } });
    return {};
});
// Create emergency post (For user)
const postEmergency = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield emergency_model_2.default.create(payload);
    //FInding Admins and Moderators
    // const adminsAndModerators = await User.find({
    //   role: { $in: ["admin", "moderator"] },
    // }).select("_id");
    // Sending Notification
    // const notificationPromises = adminsAndModerators.map((admin) =>
    //   sendSingleNotification(
    //     admin._id as unknown as Types.ObjectId,
    //     "Emergency Alert 🚨",
    //     `A new emergency has been reported from ${payload?.location || ""}.`,
    //     `/dashboard/emergency/${result._id}`
    //   )
    // );
    // await Promise.all(notificationPromises);
    return result;
});
const getAllEmergencyPosts = (keyword_1, status_1, ...args_1) => __awaiter(void 0, [keyword_1, status_1, ...args_1], void 0, function* (keyword, status, skip = 0, limit = 10) {
    const query = {};
    if (keyword) {
        query.message = { $regex: keyword, $options: "i" };
    }
    if (status) {
        query.status = status;
    }
    return (0, infinitePaginate_1.infinitePaginate)(emergency_model_2.default, query, skip, limit, [
        {
            path: "userId",
            select: "name email profilePicture phoneNumber countryCode city state country",
        },
    ]);
});
// Get single emergency post by id
const getSingleEmergencyPostById = (emergencyId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield emergency_model_2.default.findById(emergencyId);
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Emergency post not found");
    }
    return result;
});
// Change emergency post status
const changeEmergencyPostStatus = (emergencyId, status) => __awaiter(void 0, void 0, void 0, function* () {
    const emergencyPost = yield emergency_model_2.default.findById(emergencyId);
    if (!emergencyPost) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Emergency post not found");
    }
    const updateData = { status };
    if (status === "resolved") {
        updateData.resolvedAt = new Date();
    }
    else {
        updateData.resolvedAt = null; // optional reset
    }
    const result = yield emergency_model_2.default.findByIdAndUpdate(emergencyId, updateData, {
        new: true,
        runValidators: true,
    });
    return result;
});
// Update emergency post
const updateEmergencyPost = (emergencyId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const existingPost = yield emergency_model_2.default.findById(emergencyId);
    if (!existingPost) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Emergency post not found");
    }
    const result = yield emergency_model_2.default.findByIdAndUpdate(emergencyId, payload, {
        new: true,
        runValidators: true,
    });
    return result;
});
// Delete product by id
const deleteEmergencyPost = (emergencyId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield emergency_model_1.default.findByIdAndDelete(emergencyId);
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Emergency post not found");
    }
    return {};
});
exports.EmergencyServices = {
    forwardMessageToOthers,
    postEmergency,
    getAllEmergencyPosts,
    getSingleEmergencyPostById,
    updateEmergencyPost,
    changeEmergencyPostStatus,
    deleteEmergencyPost,
};
