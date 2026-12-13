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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TempleServices = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const infinitePaginate_1 = require("../../utils/infinitePaginate");
const temple_model_1 = require("./temple.model");
const sendImageToCloudinary_1 = require("../../utils/sendImageToCloudinary");
const addTemple = (user_1, payload_1, ...args_1) => __awaiter(void 0, [user_1, payload_1, ...args_1], void 0, function* (user, payload, files = []) {
    if (!payload) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid payload");
    }
    /* ---------------- PARSE VIDEO URLS ---------------- */
    let videoUrls = [];
    if (payload.videoUrls) {
        try {
            const parsedVideoUrls = typeof payload.videoUrls === 'string'
                ? JSON.parse(payload.videoUrls)
                : payload.videoUrls;
            // Convert YouTube URLs to embed URLs
            if (Array.isArray(parsedVideoUrls)) {
                videoUrls = parsedVideoUrls.map((url) => {
                    return convertToEmbedUrl(url);
                });
            }
            else {
                videoUrls = [];
            }
        }
        catch (error) {
            videoUrls = [];
        }
    }
    /* ---------------- IMAGE VALIDATION ---------------- */
    if (files.length > 10) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Maximum 10 images allowed");
    }
    /* ---------------- UPLOAD IMAGES ---------------- */
    let imageUrls = [];
    if (files.length > 0) {
        const uploadPromises = files.map((file, index) => __awaiter(void 0, void 0, void 0, function* () {
            const imageName = `${payload.templeName || "temple"}-${Date.now()}-${index}`;
            const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, file.path);
            return secure_url;
        }));
        imageUrls = yield Promise.all(uploadPromises);
    }
    /* ---------------- STATUS ---------------- */
    const status = user.role === "admin" ? "approved" : "pending";
    /* ---------------- FINAL DATA ---------------- */
    const templeData = {
        basicInfo: {
            templeName: payload.templeName,
            mainDeity: payload.mainDeity,
            description: payload.description
        },
        socialMedia: {
            facebook: payload.facebook || "",
            youtube: payload.youtube || "",
            instagram: payload.instagram || "",
            linkedin: payload.linkedin || ""
        },
        location: {
            address: payload.address,
            city: payload.city,
            state: payload.state,
            country: payload.country,
            googleMapUrl: payload.googleMapUrl || ""
        },
        otherInfo: {
            establishedYear: payload.establishedYear ? Number(payload.establishedYear) : null,
            visitingHours: payload.visitingHours || "",
            phoneNumber: payload.phoneNumber || "",
            email: payload.email || "",
            website: payload.website || ""
        },
        category: payload.category,
        media: {
            imageUrls: imageUrls || [],
            videoUrls: videoUrls || []
        },
        createdBy: user.userId,
        status,
    };
    console.log("Final Temple Data:", JSON.stringify(templeData, null, 2));
    return temple_model_1.Temple.create(templeData);
});
// Helper function to convert YouTube URLs to embed URLs
function convertToEmbedUrl(url) {
    // If it's already an embed URL, return as is
    if (url.includes('youtube.com/embed/')) {
        return url;
    }
    // Extract video ID from various YouTube URL formats
    const patterns = [
        /(?:youtube\.com\/watch\?v=)([\w-]+)/,
        /(?:youtu\.be\/)([\w-]+)/,
        /(?:youtube\.com\/shorts\/)([\w-]+)/,
        /(?:youtube\.com\/v\/)([\w-]+)/,
        /(?:youtube\.com\/embed\/)([\w-]+)/,
    ];
    let videoId = null;
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
            videoId = match[1];
            break;
        }
    }
    // If no video ID found, return original URL
    if (!videoId) {
        return url;
    }
    // Return embed URL
    return `https://www.youtube.com/embed/${videoId}`;
}
const splitMulti = (value) => value ? value.split(",").map((v) => v.trim()) : [];
const getAllTemples = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const filteredQuery = { status: { $regex: "^approved$", $options: "i" } };
    /* -------- SEARCH (TEXT INDEX) -------- */
    if (filters.keyword) {
        filteredQuery.$text = { $search: filters.keyword };
    }
    /* -------- COUNTRY -------- */
    if (filters.country) {
        const countries = splitMulti(filters.country);
        filteredQuery["location.country"] =
            countries.length === 1
                ? { $regex: `^${countries[0]}$`, $options: "i" }
                : {
                    $in: countries.map((c) => new RegExp(`^${c}$`, "i")),
                };
    }
    /* -------- CITY -------- */
    if (filters.city) {
        const cities = splitMulti(filters.city);
        filteredQuery["location.city"] =
            cities.length === 1
                ? { $regex: `^${cities[0]}$`, $options: "i" }
                : {
                    $in: cities.map((c) => new RegExp(`^${c}$`, "i")),
                };
    }
    /* -------- CATEGORY -------- */
    if (filters.category) {
        const categories = splitMulti(filters.category);
        filteredQuery.category =
            categories.length === 1
                ? categories[0]
                : { $in: categories };
    }
    /* -------- STATUS (ADMIN) -------- */
    if (filters.status) {
        filteredQuery.status = {
            $regex: `^${filters.status}$`,
            $options: "i",
        };
    }
    return (0, infinitePaginate_1.infinitePaginate)(temple_model_1.Temple, filteredQuery, skip, limit, [
        { path: "category", select: "name" },
        { path: "createdBy", select: "name email" },
    ]);
});
const getAllCategorizedTemples = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    // 1. Build the filtered query exactly like the original API
    const filteredQuery = { status: { $regex: "^approved$", $options: "i" } };
    /* -------- SEARCH (TEXT INDEX) -------- */
    if (filters.keyword) {
        filteredQuery.$text = { $search: filters.keyword };
    }
    /* -------- COUNTRY -------- */
    if (filters.country) {
        const countries = splitMulti(filters.country);
        filteredQuery["location.country"] =
            countries.length === 1
                ? { $regex: `^${countries[0]}$`, $options: "i" }
                : { $in: countries.map((c) => new RegExp(`^${c}$`, "i")) };
    }
    /* -------- CITY -------- */
    if (filters.city) {
        const cities = splitMulti(filters.city);
        filteredQuery["location.city"] =
            cities.length === 1
                ? { $regex: `^${cities[0]}$`, $options: "i" }
                : { $in: cities.map((c) => new RegExp(`^${c}$`, "i")) };
    }
    /* -------- CATEGORY (If specific category is requested) -------- */
    if (filters.category) {
        const categories = splitMulti(filters.category);
        filteredQuery.category =
            categories.length === 1
                ? categories[0]
                : { $in: categories };
    }
    /* -------- STATUS (ADMIN) -------- */
    if (filters.status) {
        filteredQuery.status = {
            $regex: `^${filters.status}$`,
            $options: "i",
        };
    }
    // 2. Fetch the paginated data using the existing `infinitePaginate`
    // Note: We populate the category to get its name for grouping
    const result = yield (0, infinitePaginate_1.infinitePaginate)(temple_model_1.Temple, filteredQuery, skip, limit, [
        { path: "category", select: "name" },
        { path: "createdBy", select: "name email" },
    ]);
    // 3. Group the fetched temples by their category name
    const categorizedData = result.data.reduce((acc, temple) => {
        // Use the populated category name, or "Uncategorized" if missing
        const categoryName = (temple === null || temple === void 0 ? void 0 : temple.category) || "Uncategorized";
        if (!acc[categoryName]) {
            acc[categoryName] = [];
        }
        acc[categoryName].push(temple);
        return acc;
    }, {});
    // 4. Return the grouped data with the original pagination meta
    return {
        data: categorizedData,
        meta: result.meta,
    };
});
//    GET SINGLE
const getSingleTempleById = (templeId) => __awaiter(void 0, void 0, void 0, function* () {
    const temple = yield temple_model_1.Temple.findById(templeId)
        .populate("category", "name")
        .populate("createdBy", "name email");
    if (!temple) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Temple not found");
    }
    return temple;
});
//    UPDATE
const updateTemple = (templeId_1, user_1, payload_1, ...args_1) => __awaiter(void 0, [templeId_1, user_1, payload_1, ...args_1], void 0, function* (templeId, user, payload, files = []) {
    var _a, _b;
    console.log(payload);
    const temple = yield temple_model_1.Temple.findById(templeId);
    if (!temple) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Temple not found");
    }
    // Authorization
    if (temple.createdBy.toString() !== user.userId &&
        user.role !== "admin") {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, "Not authorized");
    }
    /* ---------------- HANDLE IMAGE UPLOAD ---------------- */
    let imageUrls = ((_a = temple.media) === null || _a === void 0 ? void 0 : _a.imageUrls) || [];
    if (files.length > 0) {
        if (files.length + imageUrls.length > 10) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Maximum 10 images allowed");
        }
        const uploadPromises = files.map((file, index) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b;
            const imageName = `${((_a = payload.basicInfo) === null || _a === void 0 ? void 0 : _a.templeName) ||
                ((_b = temple.basicInfo) === null || _b === void 0 ? void 0 : _b.templeName) ||
                "temple"}-${Date.now()}-${index}`;
            const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, file.path);
            return secure_url;
        }));
        const newImages = yield Promise.all(uploadPromises);
        imageUrls = [...imageUrls, ...newImages];
    }
    /* ---------------- PARSE VIDEO URLS ---------------- */
    // 👈 Parse videoUrls if it's a JSON string
    let parsedVideoUrls = ((_b = temple.media) === null || _b === void 0 ? void 0 : _b.videoUrls) || [];
    if (payload.videoUrls) {
        try {
            parsedVideoUrls = typeof payload.videoUrls === "string"
                ? JSON.parse(payload.videoUrls)
                : payload.videoUrls;
        }
        catch (err) {
            console.error("Invalid videoUrls format:", err);
        }
    }
    /* ---------------- BUILD UPDATE OBJECT ---------------- */
    // 👈 Destructure videoUrls out of payload so it doesn't conflict
    const { media } = payload, restPayload = __rest(payload, ["media"]);
    const updateData = Object.assign(Object.assign({}, restPayload), { media: Object.assign(Object.assign(Object.assign({}, temple.media), (media ? (typeof media === "string" ? JSON.parse(media) : media) : {})), { imageUrls, videoUrls: parsedVideoUrls }) });
    const updatedTemple = yield temple_model_1.Temple.findByIdAndUpdate(templeId, updateData, { new: true, runValidators: true });
    return updatedTemple;
});
//    UPDATE STATUS
const updateTempleStatus = (templeId, status) => __awaiter(void 0, void 0, void 0, function* () {
    return temple_model_1.Temple.findByIdAndUpdate(templeId, { status }, { new: true });
});
//    DELETE
const deleteTemple = (templeId) => __awaiter(void 0, void 0, void 0, function* () {
    const temple = yield temple_model_1.Temple.findById(templeId);
    if (!temple) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Temple not found");
    }
    ;
    return temple_model_1.Temple.findByIdAndDelete(templeId);
});
// ADD EVENT
const addEvent = (templeId_1, eventPayload_1, ...args_1) => __awaiter(void 0, [templeId_1, eventPayload_1, ...args_1], void 0, function* (templeId, eventPayload, files = []) {
    if (!eventPayload) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Event data is required");
    }
    const temple = yield temple_model_1.Temple.findById(templeId);
    if (!temple) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Temple not found");
    }
    if (files.length > 5) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Maximum 5 images allowed for event");
    }
    let imageUrls = [];
    if (files.length > 0) {
        const uploadPromises = files.map((file, index) => __awaiter(void 0, void 0, void 0, function* () {
            const imageName = `${eventPayload.name}-${Date.now()}-${index}`;
            const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, file.path);
            return secure_url;
        }));
        imageUrls = yield Promise.all(uploadPromises);
    }
    const newEvent = Object.assign(Object.assign({}, eventPayload), { imageUrls });
    temple.event = temple.event || [];
    temple.event.push(newEvent);
    yield temple.save();
    return temple;
});
// UPDATE EVENT
const updateEvent = (templeId_1, eventId_1, eventPayload_1, ...args_1) => __awaiter(void 0, [templeId_1, eventId_1, eventPayload_1, ...args_1], void 0, function* (templeId, eventId, eventPayload, files = []) {
    const temple = yield temple_model_1.Temple.findById(templeId);
    if (!temple) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Temple not found");
    }
    // Ensure event is an array
    if (!Array.isArray(temple.event)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Invalid event structure");
    }
    const eventIndex = temple.event.findIndex((ev) => ev._id.toString() === eventId);
    if (eventIndex === -1) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Event not found");
    }
    const existingEvent = temple.event[eventIndex];
    /* ---------------- PARTIAL FIELD UPDATE ---------------- */
    if ((eventPayload === null || eventPayload === void 0 ? void 0 : eventPayload.name) !== undefined) {
        existingEvent.name = eventPayload.name;
    }
    if ((eventPayload === null || eventPayload === void 0 ? void 0 : eventPayload.date) !== undefined) {
        existingEvent.date = eventPayload.date;
    }
    if ((eventPayload === null || eventPayload === void 0 ? void 0 : eventPayload.description) !== undefined) {
        existingEvent.description = eventPayload.description;
    }
    /* ---------------- IMAGE UPDATE (REPLACE ONLY IF NEW FILES) ---------------- */
    if (files.length > 0) {
        if (files.length > 5) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Maximum 5 images allowed for event");
        }
        const uploadPromises = files.map((file, index) => __awaiter(void 0, void 0, void 0, function* () {
            const imageName = `${existingEvent.name}-${Date.now()}-${index}`;
            const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(imageName, file.path);
            return secure_url;
        }));
        existingEvent.imageUrls = yield Promise.all(uploadPromises);
    }
    yield temple.save();
    return temple;
});
// DELETE EVENT
const deleteEvent = (templeId, eventId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const temple = yield temple_model_1.Temple.findById(templeId);
    if (!temple) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Temple not found");
    }
    temple.event = (_a = temple.event) === null || _a === void 0 ? void 0 : _a.filter((ev) => ev._id.toString() !== eventId);
    yield temple.save();
    return temple;
});
exports.TempleServices = {
    addTemple,
    getAllTemples,
    getAllCategorizedTemples,
    getSingleTempleById,
    updateTemple,
    updateTempleStatus,
    deleteTemple,
    addEvent,
    updateEvent,
    deleteEvent,
};
