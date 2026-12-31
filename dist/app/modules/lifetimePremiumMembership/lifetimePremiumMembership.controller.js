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
exports.LifetimePremiumMembershipControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const lifetimePremiumMembership_service_1 = require("./lifetimePremiumMembership.service");
// User: submit
const submitApplication = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const result = yield lifetimePremiumMembership_service_1.LifetimePremiumMembershipServices.submitApplication(String(userId), req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: "Application submitted successfully",
        data: result,
    });
}));
// User: my application
const getMyApplication = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const result = yield lifetimePremiumMembership_service_1.LifetimePremiumMembershipServices.getMyApplication(String(userId));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Application fetched successfully",
        data: result,
    });
}));
// Admin: list
const getAllApplications = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { status, keyword, skip = "0", limit = "10" } = req.query;
    const parsedSkip = Math.max(0, parseInt(String(skip), 10) || 0);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 10));
    const filters = {
        status: typeof status === "string" ? status : undefined,
        keyword: typeof keyword === "string" ? keyword : undefined,
    };
    const result = yield lifetimePremiumMembership_service_1.LifetimePremiumMembershipServices.getAllApplications(filters, parsedSkip, parsedLimit);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Applications fetched successfully",
        data: {
            applications: result.data,
            meta: result.meta,
        },
    });
}));
// Admin: single application (explicit name)
const getSingleMembershipApplicationById = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield lifetimePremiumMembership_service_1.LifetimePremiumMembershipServices.getSingleMembershipApplicationById(id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Application fetched successfully",
        data: result,
    });
}));
// Admin: approve
const approveApplication = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { applicationId } = req.params;
    const result = yield lifetimePremiumMembership_service_1.LifetimePremiumMembershipServices.approveApplication(applicationId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Application approved successfully",
        data: result,
    });
}));
// Admin: reject
const rejectApplication = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { applicationId } = req.params;
    const { reason } = req.body || {};
    const result = yield lifetimePremiumMembership_service_1.LifetimePremiumMembershipServices.rejectApplication(applicationId, reason);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Application rejected successfully",
        data: result,
    });
}));
// Admin: delete
const deleteApplication = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { applicationId } = req.params;
    const result = yield lifetimePremiumMembership_service_1.LifetimePremiumMembershipServices.deleteApplication(applicationId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "Application deleted successfully",
        data: result,
    });
}));
exports.LifetimePremiumMembershipControllers = {
    submitApplication,
    getMyApplication,
    getAllApplications,
    getSingleMembershipApplicationById,
    approveApplication,
    rejectApplication,
    deleteApplication,
};
