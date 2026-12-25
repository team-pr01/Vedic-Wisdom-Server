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
exports.ProductServices = void 0;
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_1 = __importDefault(require("http-status"));
const product_model_1 = __importDefault(require("./product.model"));
const vendor_model_1 = __importDefault(require("../vendor/vendor.model"));
const AppError_1 = __importDefault(require("../../../errors/AppError"));
const sendImageToCloudinary_1 = require("../../../utils/sendImageToCloudinary");
const infinitePaginate_1 = require("../../../utils/infinitePaginate");
const auth_model_1 = require("../../auth/auth.model");
const deleteImageFromCloudinary_1 = require("../../../utils/deleteImageFromCloudinary");
const categories_services_1 = require("../../categories/categories.services");
const categories_model_1 = __importDefault(require("../../categories/categories.model"));
const addProduct = (userId, payload, files) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findById(userId).lean();
    // Checking if vendor is approved or not
    if ((user === null || user === void 0 ? void 0 : user.role) === "user") {
        const vendor = yield vendor_model_1.default.findOne({
            userId,
            status: "approved",
        });
        if (!vendor) {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, "Vendor not approved");
        }
    }
    ;
    let imageUrls = [];
    if (files.length) {
        const uploads = files.map((file, index) => __awaiter(void 0, void 0, void 0, function* () {
            const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(`product-${Date.now()}-${index}`, file.path);
            return secure_url;
        }));
        imageUrls = yield Promise.all(uploads);
    }
    console.log(user === null || user === void 0 ? void 0 : user.role);
    if ((user === null || user === void 0 ? void 0 : user.role) === "admin" || (user === null || user === void 0 ? void 0 : user.role) === "moderator") {
        payload.status = "approved";
    }
    ;
    const product = yield product_model_1.default.create(Object.assign(Object.assign({}, payload), { imageUrls, addedBy: userId }));
    const category = yield categories_model_1.default.findOne({ category: payload === null || payload === void 0 ? void 0 : payload.category });
    if (!category) {
        const categoryPayload = {
            category: payload === null || payload === void 0 ? void 0 : payload.category,
            areaName: "Product"
        };
        yield categories_services_1.CategoryServices.addCategory(categoryPayload);
    }
    ;
    return product;
});
/* Get All Products */
const getAllProducts = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = { status: "approved" };
    if (filters.category) {
        query.category = filters.category;
    }
    if (filters.keyword) {
        query.$text = {
            $search: filters.keyword,
        };
    }
    return (0, infinitePaginate_1.infinitePaginate)(product_model_1.default, query, skip, limit, []);
});
/* GET ALL PRODUCTS FOR ADMIN (Includes all statuses, with filters) */
const getAllProductsForAdmin = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (filters = {}, skip = 0, limit = 10) {
    const query = {};
    // Status filter (pending | approved | rejected)
    if (filters.status) {
        query.status = filters.status;
    }
    // Category filter (case-insensitive)
    if (filters.category) {
        query.category = {
            $regex: `^${filters.category.trim()}$`,
            $options: "i",
        };
    }
    // Keyword search
    if (filters.keyword) {
        query.$text = {
            $search: filters.keyword,
        };
    }
    return (0, infinitePaginate_1.infinitePaginate)(product_model_1.default, query, skip, limit, [
        {
            path: "reports.userId",
            select: "name email countryCode phoneNumber profilePicture",
        },
    ]);
});
/* Get Single Product */
const getSingleProductById = (productId) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield product_model_1.default.findById(productId).populate("addedBy", "name role");
    if (!product) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Product not found");
    }
    return product;
});
// For Vendor
const getMyProducts = (userId_1, ...args_1) => __awaiter(void 0, [userId_1, ...args_1], void 0, function* (userId, filters = {}, skip = 0, limit = 10) {
    const vendor = yield vendor_model_1.default.findOne({
        userId,
        status: "approved",
    }).lean();
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, "Vendor not approved or not found");
    }
    const query = {
        addedBy: userId,
    };
    if (filters.category) {
        query.category = filters.category;
    }
    if (filters.keyword) {
        query.$text = {
            $search: filters.keyword,
        };
    }
    return (0, infinitePaginate_1.infinitePaginate)(product_model_1.default, query, skip, limit);
});
const incrementProductClick = (productId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_model_1.default.findByIdAndUpdate(productId, {
        $inc: { totalClicks: 1 },
    }, {
        new: true,
        select: "totalClicks"
    });
    if (!result) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Product not found");
    }
    return result;
});
/* Update Product */
const updateProduct = (productId, userId, payload, files) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield product_model_1.default.findById(productId);
    if (!product) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Product not found");
    }
    const user = yield auth_model_1.User.findById(userId).lean();
    // Checking if vendor is approved or not
    if ((user === null || user === void 0 ? void 0 : user.role) === "user") {
        const vendor = yield vendor_model_1.default.findOne({
            userId,
            status: "approved",
        });
        if (!vendor) {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, "Vendor not approved");
        }
        if (vendor.userId.toString() !== product.addedBy.toString()) {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, "Not allowed");
        }
    }
    // Parse removedImages / existingImages if sent as JSON strings via FormData
    let removedImages = [];
    if (payload.removedImages) {
        try {
            removedImages =
                typeof payload.removedImages === "string"
                    ? JSON.parse(payload.removedImages)
                    : payload.removedImages;
        }
        catch (_a) {
            removedImages = [];
        }
    }
    let existingImages = product.imageUrls || [];
    if (payload.existingImages) {
        try {
            existingImages =
                typeof payload.existingImages === "string"
                    ? JSON.parse(payload.existingImages)
                    : payload.existingImages;
        }
        catch (_b) {
            existingImages = product.imageUrls || [];
        }
    }
    // Remove images that user marked for removal
    let imageUrls = existingImages.filter((url) => !removedImages.includes(url));
    // Upload new files and append
    if (files === null || files === void 0 ? void 0 : files.length) {
        const uploads = files.map((file, index) => __awaiter(void 0, void 0, void 0, function* () {
            const { secure_url } = yield (0, sendImageToCloudinary_1.sendImageToCloudinary)(`product-${Date.now()}-${index}`, file.path);
            return secure_url;
        }));
        const uploadedImages = yield Promise.all(uploads);
        imageUrls = [...imageUrls, ...uploadedImages];
    }
    // Remove helper fields before updating DB
    const { removedImages: _removed, existingImages: _existing } = payload, restPayload = __rest(payload, ["removedImages", "existingImages"]);
    const updatedProduct = yield product_model_1.default.findByIdAndUpdate(productId, Object.assign(Object.assign({}, restPayload), { imageUrls }), { new: true, runValidators: true });
    return updatedProduct;
});
const deleteProduct = (productId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const product = yield product_model_1.default.findById(productId);
    if (!product) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Product not found");
    }
    if (userId.toString() !== product.addedBy.toString()) {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, "Not allowed");
    }
    /* Delete images from cloudinary */
    if ((_a = product.imageUrls) === null || _a === void 0 ? void 0 : _a.length) {
        yield Promise.all(product.imageUrls.map((url) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            const publicId = (_a = url.split("/").pop()) === null || _a === void 0 ? void 0 : _a.split(".")[0];
            if (publicId) {
                yield (0, deleteImageFromCloudinary_1.deleteImageFromCloudinary)(publicId);
            }
        })));
    }
    yield product_model_1.default.findByIdAndDelete(productId);
    return true;
});
const reportProduct = (productId, userId, reportText) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (!(reportText === null || reportText === void 0 ? void 0 : reportText.trim())) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, "Report reason is required");
    }
    // Check if user exists
    const user = yield auth_model_1.User.findById(userId);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    // Check if product exists
    const product = yield product_model_1.default.findById(productId);
    if (!product) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, "Product not found");
    }
    // Check if this user already reported this product
    const alreadyReported = (_a = product.reports) === null || _a === void 0 ? void 0 : _a.some((r) => r.userId.toString() === userId.toString());
    if (alreadyReported) {
        throw new AppError_1.default(http_status_1.default.CONFLICT, "You have already reported this product");
    }
    // Push the new report
    product.reports = product.reports || [];
    product.reports.push({
        userId: user._id,
        report: reportText.trim(),
        createdAt: new Date(),
    });
    yield product.save();
    return {
        _id: product._id,
        totalReports: product.reports.length,
    };
});
exports.ProductServices = {
    addProduct,
    getAllProducts,
    getAllProductsForAdmin,
    getSingleProductById,
    getMyProducts,
    incrementProductClick,
    updateProduct,
    deleteProduct,
    reportProduct,
};
