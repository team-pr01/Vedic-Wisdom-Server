/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import Product from "./product.model";
import Vendor from "../vendor/vendor.model";
import AppError from "../../../errors/AppError";
import { sendImageToCloudinary } from "../../../utils/sendImageToCloudinary";
import { infinitePaginate } from "../../../utils/infinitePaginate";
import { User } from "../../auth/auth.model";
import { deleteImageFromCloudinary } from "../../../utils/deleteImageFromCloudinary";
import { CategoryServices } from "../../categories/categories.services";
import Categories from "../../categories/categories.model";

const addProduct = async (
    userId: any,
    payload: any,
    files: Express.Multer.File[]
) => {
    const user = await User.findById(userId).lean();

    // Checking if vendor is approved or not
    if (user?.role === "user") {
        const vendor = await Vendor.findOne({
            userId,
            status: "approved",
        });

        if (!vendor) {
            throw new AppError(httpStatus.FORBIDDEN, "Vendor not approved");
        }
    };

    let imageUrls: string[] = [];

    if (files.length) {
        const uploads = files.map(async (file, index) => {
            const { secure_url } = await sendImageToCloudinary(
                `product-${Date.now()}-${index}`,
                file.path
            );

            return secure_url;
        });

        imageUrls = await Promise.all(uploads);
    }

    console.log(user?.role);

    if (user?.role === "admin" || user?.role === "moderator") {
        payload.status = "approved";
    };

    const product = await Product.create({
        ...payload,
        imageUrls,
        addedBy: userId,
    });

    const category = await Categories.findOne({ category: payload?.category });
    if (!category) {
        const categoryPayload = {
            category: payload?.category,
            areaName: "Product"
        };
        await CategoryServices.addCategory(categoryPayload);
    };

    return product;
};

/* Get All Products */
const getAllProducts = async (
    filters: any = {},
    skip = 0,
    limit = 10
) => {

    const query: any = { status: "approved" };

    if (filters.category) {
        query.category = filters.category;
    }

    if (filters.keyword) {
        query.$text = {
            $search: filters.keyword,
        };
    }

    return infinitePaginate(Product, query, skip, limit, []);
};

/* GET ALL PRODUCTS FOR ADMIN (Includes all statuses, with filters) */
const getAllProductsForAdmin = async (
  filters: any = {},
  skip = 0,
  limit = 10
) => {
  const query: any = {};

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

  return infinitePaginate(
    Product,
    query,
    skip,
    limit,
    [
      {
        path: "reports.userId",
        select: "name email countryCode phoneNumber profilePicture",
      },
    ]
  );
};

/* Get Single Product */
const getSingleProductById = async (productId: string) => {

    const product = await Product.findById(productId).populate("addedBy", "name role");

    if (!product) {
        throw new AppError(httpStatus.NOT_FOUND, "Product not found");
    }

    return product;
};

// For Vendor
const getMyProducts = async (
    userId: string,
    filters: any = {},
    skip = 0,
    limit = 10
) => {

    const vendor = await Vendor.findOne({
        userId,
        status: "approved",
    }).lean();

    if (!vendor) {
        throw new AppError(
            httpStatus.FORBIDDEN,
            "Vendor not approved or not found"
        );
    }

    const query: any = {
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

    return infinitePaginate(Product, query, skip, limit);
};

const incrementProductClick = async (productId: string) => {
    const result = await Product.findByIdAndUpdate(
        productId,
        {
            $inc: { totalClicks: 1 },
        },
        {
            new: true,
            select: "totalClicks"
        }
    );

    if (!result) {
        throw new AppError(httpStatus.NOT_FOUND, "Product not found");
    }

    return result;
};


/* Update Product */
const updateProduct = async (
    productId: string,
    userId: any,
    payload: any,
    files: Express.Multer.File[]
) => {
    const product = await Product.findById(productId);

    if (!product) {
        throw new AppError(httpStatus.NOT_FOUND, "Product not found");
    }

    const user = await User.findById(userId).lean();

    // Checking if vendor is approved or not
    if (user?.role === "user") {
        const vendor = await Vendor.findOne({
            userId,
            status: "approved",
        });

        if (!vendor) {
            throw new AppError(httpStatus.FORBIDDEN, "Vendor not approved");
        }

        if (vendor.userId.toString() !== product.addedBy.toString()) {
            throw new AppError(httpStatus.FORBIDDEN, "Not allowed");
        }
    }

    // Parse removedImages / existingImages if sent as JSON strings via FormData
    let removedImages: string[] = [];
    if (payload.removedImages) {
        try {
            removedImages =
                typeof payload.removedImages === "string"
                    ? JSON.parse(payload.removedImages)
                    : payload.removedImages;
        } catch {
            removedImages = [];
        }
    }

    let existingImages: string[] = product.imageUrls || [];
    if (payload.existingImages) {
        try {
            existingImages =
                typeof payload.existingImages === "string"
                    ? JSON.parse(payload.existingImages)
                    : payload.existingImages;
        } catch {
            existingImages = product.imageUrls || [];
        }
    }

    // Remove images that user marked for removal
    let imageUrls: string[] = existingImages.filter(
        (url: string) => !removedImages.includes(url)
    );

    // Upload new files and append
    if (files?.length) {
        const uploads = files.map(async (file, index) => {
            const { secure_url } = await sendImageToCloudinary(
                `product-${Date.now()}-${index}`,
                file.path
            );
            return secure_url;
        });

        const uploadedImages = await Promise.all(uploads);
        imageUrls = [...imageUrls, ...uploadedImages];
    }

    // Remove helper fields before updating DB
    const { removedImages: _removed, existingImages: _existing, ...restPayload } =
        payload;

    const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        {
            ...restPayload,
            imageUrls,
        },
        { new: true, runValidators: true }
    );

    return updatedProduct;
};

const deleteProduct = async (productId: string, userId: string) => {

    const product = await Product.findById(productId);

    if (!product) {
        throw new AppError(httpStatus.NOT_FOUND, "Product not found");
    }

    if (userId.toString() !== product.addedBy.toString()) {
        throw new AppError(httpStatus.FORBIDDEN, "Not allowed");
    }

    /* Delete images from cloudinary */
    if (product.imageUrls?.length) {

        await Promise.all(
            product.imageUrls.map(async (url: string) => {

                const publicId = url.split("/").pop()?.split(".")[0];

                if (publicId) {
                    await deleteImageFromCloudinary(publicId);
                }

            })
        );

    }

    await Product.findByIdAndDelete(productId);

    return true;
};

const reportProduct = async (
  productId: string,
  userId: string,
  reportText: string
) => {
  if (!reportText?.trim()) {
    throw new AppError(httpStatus.BAD_REQUEST, "Report reason is required");
  }

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  // Check if this user already reported this product
  const alreadyReported = product.reports?.some(
    (r: any) => r.userId.toString() === userId.toString()
  );

  if (alreadyReported) {
    throw new AppError(
      httpStatus.CONFLICT,
      "You have already reported this product"
    );
  }

  // Push the new report
  product.reports = product.reports || [];
  product.reports.push({
    userId: user._id as any,
    report: reportText.trim(),
    createdAt: new Date(),
  });

  await product.save();

  return {
    _id: product._id,
    totalReports: product.reports.length,
  };
};


export const ProductServices = {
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