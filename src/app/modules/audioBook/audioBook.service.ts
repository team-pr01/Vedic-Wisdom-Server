/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import { sendImageToCloudinary } from "../../utils/sendImageToCloudinary";
import AudioBook from "./audioBook.model";
import { infinitePaginate } from "../../utils/infinitePaginate";
import AppError from "../../errors/AppError";
import { deleteImageFromCloudinary, extractPublicId } from "../../utils/deleteImageFromCloudinary";
import AudioTrack from "./audioTrack/audioTrack.model";

/* ADD AUDIOBOOK */
const addAudioBook = async (
    payload: any,
    file?: Express.Multer.File
) => {

    let thumbnailUrl = "";

    if (file) {
        const { secure_url } = await sendImageToCloudinary(
            `audiobook-thumb-${Date.now()}`,
            file.path
        );

        thumbnailUrl = secure_url;
    }

    const audioBook = await AudioBook.create({
        ...payload,
        thumbnailUrl,
    });

    return audioBook;
};

/* GET ALL AUDIOBOOKS (Excluding New Arrivals & Most Popular) */
const getAllAudioBooks = async (
    filters: any = {},
    skip = 0,
    limit = 10
) => {
    const query: any = {};

    // Exclude books that are in "new arrivals" (last 15 days)
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);

    // Exclude new arrivals (created within last 15 days)
    query.$and = [
        { createdAt: { $lt: fifteenDaysAgo } }, // Not new arrival
        {
            $or: [
                { soldCount: { $eq: 0 } } // Or soldCount is 0
            ]
        }
    ];

    // Text search
    if (filters.keyword) {
        query.$text = { $search: filters.keyword };
    }

    // Premium filter
    if (filters.isPremium !== undefined) {
        query.isPremium = filters.isPremium;
    }

    // Category filter
    if (filters.category) {
        query.category = filters.category;
    }

    return infinitePaginate(AudioBook, query, skip, limit);
};

/* GET NEW ARRIVALS - Books added in the last 15 days */
const getNewArrivals = async (
    filters: any = {},
    skip = 0,
    limit = 10
) => {
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);

    const query: any = {
        createdAt: { $gte: fifteenDaysAgo }, // Only books from last 15 days
    };

    // Text search
    if (filters.keyword) {
        query.$text = { $search: filters.keyword };
    }

    // Premium filter
    if (filters.isPremium !== undefined) {
        query.isPremium = filters.isPremium;
    }

    // Category filter
    if (filters.category) {
        query.category = filters.category;
    }

    // Sort by newest first
    return infinitePaginate(AudioBook, query, skip, limit, []);
};

/* GET MOST POPULAR AUDIOBOOKS - Based on soldCount */
const getMostPopularAudioBooks = async (
    filters: any = {},
    skip = 0,
    limit = 10
) => {
    const query: any = {
        soldCount: { $gt: 0 }, // Only books with at least 1 sale
    };

    // Text search
    if (filters.keyword) {
        query.$text = { $search: filters.keyword };
    }

    // Premium filter
    if (filters.isPremium !== undefined) {
        query.isPremium = filters.isPremium;
    }

    // Category filter
    if (filters.category) {
        query.category = filters.category;
    }

    // Sort by soldCount descending (most sold first)
    return infinitePaginate(AudioBook, query, skip, limit, []);
};

/* GET ALL AUDIOBOOKS FOR ADMIN (Includes all audiobooks, with filters) */
const getAllAudioBooksForAdmin = async (
  filters: any = {},
  skip = 0,
  limit = 10
) => {
  const query: any = {};

  // Keyword search (title / description / tags, or $text if indexed)
  if (filters.keyword) {
    query.$or = [
      { title: { $regex: filters.keyword, $options: "i" } },
      { description: { $regex: filters.keyword, $options: "i" } },
      { tags: { $elemMatch: { $regex: filters.keyword, $options: "i" } } },
    ];
  }

  // Premium filter
  if (
    filters.isPremium !== undefined &&
    filters.isPremium !== "" &&
    filters.isPremium !== null
  ) {
    if (filters.isPremium === "true" || filters.isPremium === true) {
      query.isPremium = true;
    } else if (filters.isPremium === "false" || filters.isPremium === false) {
      query.isPremium = false;
    }
  }

  // Category filter
  if (filters.category) {
    query.category = {
      $regex: `^${filters.category.trim()}$`,
      $options: "i",
    };
  }

  return infinitePaginate(AudioBook, query, skip, limit);
};


/* GET SINGLE AUDIOBOOK */
const getSingleAudioBook = async (audioBookId: string) => {

    const book = await AudioBook.findById(audioBookId);

    if (!book) {
        throw new AppError(httpStatus.NOT_FOUND, "AudioBook not found");
    }

    return book;
};

/* UPDATE AUDIOBOOK */
const updateAudioBook = async (
    audioBookId: string,
    payload: any,
    file?: Express.Multer.File
) => {

    const book = await AudioBook.findById(audioBookId);

    if (!book) {
        throw new AppError(httpStatus.NOT_FOUND, "AudioBook not found");
    }

    let thumbnailUrl = book.thumbnailUrl;

    if (file) {

        if (book.thumbnailUrl) {
            const publicId = extractPublicId(book.thumbnailUrl);
            await deleteImageFromCloudinary(publicId);
        }

        const { secure_url } = await sendImageToCloudinary(
            `audiobook-thumb-${Date.now()}`,
            file.path
        );

        thumbnailUrl = secure_url;
    }

    const updatedBook = await AudioBook.findByIdAndUpdate(
        audioBookId,
        {
            ...payload,
            thumbnailUrl,
        },
        { new: true }
    );

    return updatedBook;
};

/* DELETE AUDIOBOOK */
const deleteAudioBook = async (audioBookId: string) => {

    const book = await AudioBook.findById(audioBookId);

    if (!book) {
        throw new AppError(httpStatus.NOT_FOUND, "AudioBook not found");
    }

    if (book.thumbnailUrl) {
        const publicId = extractPublicId(book.thumbnailUrl);
        await deleteImageFromCloudinary(publicId);
    }

    await AudioTrack.deleteMany({ audioBookId });

    await AudioBook.findByIdAndDelete(audioBookId);

    return true;
};


export const AudioBookServices = {
    addAudioBook,
    getAllAudioBooks,
    getNewArrivals,
    getMostPopularAudioBooks,
    getAllAudioBooksForAdmin,
    getSingleAudioBook,
    updateAudioBook,
    deleteAudioBook,
};