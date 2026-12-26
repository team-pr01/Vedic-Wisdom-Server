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
exports.JobServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const mongoose_1 = __importDefault(require("mongoose"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const job_model_1 = __importDefault(require("./job.model"));
const infinitePaginate_1 = require("../../utils/infinitePaginate");
const sendImageToCloudinary_1 = require("../../utils/sendImageToCloudinary");
const application_model_1 = __importDefault(require("./applications/application.model"));
/* Post Job */
const postJob = (payload, user, file) => __awaiter(void 0, void 0, void 0, function* () {
    if (typeof (payload === null || payload === void 0 ? void 0 : payload.company) === "string") {
        payload.company = JSON.parse(payload.company);
    }
    if (typeof (payload === null || payload === void 0 ? void 0 : payload.salary) === "string") {
        payload.salary = JSON.parse(payload.salary);
    }
    if (typeof (payload === null || payload === void 0 ? void 0 : payload.responsibilities) === "string") {
        payload.responsibilities = JSON.parse(payload.responsibilities);
    }
    if (typeof (payload === null || payload === void 0 ? void 0 : payload.qualifications) === "string") {
        payload.qualifications = JSON.parse(payload.qualifications);
    }
    if (typeof (payload === null || payload === void 0 ? void 0 : payload.requiredSkills) === "string") {
        payload.requiredSkills = JSON.parse(payload.requiredSkills);
    }
    let uploadedUrl = "";
    // Upload to Cloudinary
    if (file) {
        const imageName = `job-${Date.now()}`;
        const path = file.path;
        const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, path);
        uploadedUrl = secure_url;
    }
    // Attach file based on hiring type
    if (payload.company) {
        payload.company = Object.assign(Object.assign({}, payload.company), { logo: uploadedUrl });
    }
    payload.postedBy = user === null || user === void 0 ? void 0 : user.userId;
    const result = yield job_model_1.default.create(payload);
    return result;
});
const buildJobQuery = (filters = {}, baseQuery = {}) => {
    const query = Object.assign({}, baseQuery);
    // 🔍 Text Search
    if (filters.keyword) {
        query.$text = { $search: filters.keyword };
    }
    // Status (only override base if explicitly provided and not "all")
    if (filters.status && filters.status !== "all") {
        query.status = filters.status;
    }
    // City — nested under company.location
    if (filters.city) {
        query["company.location.city"] = {
            $regex: filters.city.trim(),
            $options: "i",
        };
    }
    // State — nested under company.location
    if (filters.state) {
        query["company.location.state"] = {
            $regex: filters.state.trim(),
            $options: "i",
        };
    }
    // Country — nested under company.location
    if (filters.country) {
        query["company.location.country"] = {
            $regex: filters.country.trim(),
            $options: "i",
        };
    }
    // ⏱ Recent jobs — only jobs posted within the last 7 days
    if (filters.sortBy === "recent") {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        query.createdAt = { $gte: sevenDaysAgo };
    }
    // Generic multi-value helper
    const applyMulti = (key, raw) => {
        if (!raw)
            return;
        const values = typeof raw === "string"
            ? raw.split(",").map((item) => item.trim()).filter(Boolean)
            : raw;
        if (values.length === 1) {
            query[key] = values[0];
        }
        else if (values.length > 1) {
            query[key] = { $in: values };
        }
    };
    applyMulti("jobType", filters.jobType);
    applyMulti("workMode", filters.workMode);
    applyMulti("experienceLevel", filters.experienceLevel);
    applyMulti("category", filters.category);
    return query;
};
const getAllJobs = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = buildJobQuery(filters);
    return (0, infinitePaginate_1.infinitePaginate)(job_model_1.default, query, skip, limit, [
        {
            path: "postedBy",
            select: "name email",
        },
    ]);
});
const getAllJobsForAdmin = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = buildJobQuery(filters, {});
    if (filters.status) {
        query.status = filters.status;
    }
    delete query.isActive;
    return (0, infinitePaginate_1.infinitePaginate)(job_model_1.default, query, skip, limit, [
        {
            path: "postedBy",
            select: "name email",
        },
    ]);
});
const getAllActiveJobs = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = buildJobQuery(filters, { status: "active" });
    return (0, infinitePaginate_1.infinitePaginate)(job_model_1.default, query, skip, limit, [
        {
            path: "postedBy",
            select: "name email",
        },
    ]);
});
/* Get Single Job */
const getSingleJobById = (jobId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!mongoose_1.default.Types.ObjectId.isValid(jobId)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid job ID");
    }
    const result = yield job_model_1.default.findById(jobId);
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Job not found");
    }
    return result;
});
const getMyPostedJobs = (userId_1, ...args_1) => __awaiter(void 0, [userId_1, ...args_1], void 0, function* (userId, filters = {}, skip = 0, limit = 10) {
    var _a, _b, _c, _d;
    const userObjectId = new mongoose_1.default.Types.ObjectId(userId);
    // ----- list query (respects status filter) -----
    const query = { postedBy: userObjectId };
    if (filters.status &&
        filters.status.toString().toLowerCase() !== "all") {
        query.status = filters.status.toString().toLowerCase();
    }
    // ----- stats over ALL posted jobs (no status filter) -----
    const statusRows = yield job_model_1.default.aggregate([
        { $match: { postedBy: userObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const grouped = {};
    statusRows.forEach((row) => {
        grouped[row._id] = row.count;
    });
    const stats = {
        totalPosted: statusRows.reduce((sum, r) => sum + r.count, 0),
        active: (_a = grouped["active"]) !== null && _a !== void 0 ? _a : 0,
        pending: (_b = grouped["pending"]) !== null && _b !== void 0 ? _b : 0,
        rejected: (_c = grouped["rejected"]) !== null && _c !== void 0 ? _c : 0,
        closed: (_d = grouped["closed"]) !== null && _d !== void 0 ? _d : 0,
    };
    // ----- paginated list -----
    const listResult = yield (0, infinitePaginate_1.infinitePaginate)(job_model_1.default, query, skip, limit, [
        {
            path: "postedBy",
            select: "name email",
        },
    ]);
    return Object.assign(Object.assign({}, listResult), { stats });
});
/* Update Job */
const updateJob = (jobId, payload, file) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield job_model_1.default.findById(jobId);
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Job not found");
    }
    // 1. Parse JSON-stringified nested fields from FormData
    const parsedPayload = Object.assign({}, payload);
    const jsonFields = [
        "salary",
        "company",
        "location",
        "requiredSkills",
        "responsibilities",
        "qualifications",
    ];
    jsonFields.forEach((field) => {
        if (typeof parsedPayload[field] === "string") {
            try {
                parsedPayload[field] = JSON.parse(parsedPayload[field]);
            }
            catch (_a) {
                // ignore invalid JSON
            }
        }
    });
    // 2. Upload new company logo if file is provided
    let uploadedUrl;
    if (file) {
        const imageName = `job-${Date.now()}`;
        const path = file.path;
        const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, path);
        uploadedUrl = secure_url;
    }
    // 3. Merge logo into company object (NOT dot-notation key)
    if (uploadedUrl) {
        parsedPayload.company = Object.assign(Object.assign({}, (parsedPayload.company || existing.company || {})), { logo: uploadedUrl });
    }
    // 4. Update with $set so nested fields merge properly
    const result = yield job_model_1.default.findByIdAndUpdate(jobId, { $set: parsedPayload }, {
        new: true,
        runValidators: true,
    });
    return result;
});
/* Delete Job */
const deleteJob = (jobId, userId, userRole) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield job_model_1.default.findById(jobId);
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Job not found");
    }
    // Admin & Moderator can delete any job
    if (userRole === "admin" || userRole === "moderator") {
        return yield job_model_1.default.findByIdAndDelete(jobId);
    }
    // Normal user → only own job
    if (existing.postedBy.toString() !== userId) {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, "You are not allowed to delete this job");
    }
    yield application_model_1.default.deleteMany({ jobId });
    yield job_model_1.default.findByIdAndDelete(jobId);
    return {};
});
/* Update Status */
const updateStatus = (jobId, status) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield job_model_1.default.findByIdAndUpdate(jobId, { status }, { new: true });
    if (!result)
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Job not found");
    return result;
});
exports.JobServices = {
    postJob,
    getAllJobs,
    getAllJobsForAdmin,
    getAllActiveJobs,
    getSingleJobById,
    getMyPostedJobs,
    updateJob,
    deleteJob,
    updateStatus,
};
