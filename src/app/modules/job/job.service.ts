/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import mongoose from "mongoose";
import AppError from "../../errors/AppError";
import Job from "./job.model";
import { infinitePaginate } from "../../utils/infinitePaginate";
import { sendImageToCloudinary } from "../../utils/sendImageToCloudinary";
import Application from "./applications/application.model";

/* Post Job */
const postJob = async (
    payload: any,
    user: any,
    file: Express.Multer.File | undefined,
) => {
    if (typeof payload?.company === "string") {
        payload.company = JSON.parse(payload.company);
    }

    if (typeof payload?.salary === "string") {
        payload.salary = JSON.parse(payload.salary);
    }

    if (typeof payload?.responsibilities === "string") {
        payload.responsibilities = JSON.parse(payload.responsibilities);
    }

    if (typeof payload?.qualifications === "string") {
        payload.qualifications = JSON.parse(payload.qualifications);
    }

    if (typeof payload?.requiredSkills === "string") {
        payload.requiredSkills = JSON.parse(payload.requiredSkills);
    }

    let uploadedUrl = "";

    // Upload to Cloudinary
    if (file) {
        const imageName = `job-${Date.now()}`;
        const path = file.path;

        const { secure_url } = await sendImageToCloudinary(imageName, path);
        uploadedUrl = secure_url;
    }

    // Attach file based on hiring type
    if (payload.company) {
        payload.company = {
            ...payload.company,
            logo: uploadedUrl,
        };
    }

    payload.postedBy = user?.userId;

    const result = await Job.create(payload);
    return result;
};

const buildJobQuery = (filters: any = {}, baseQuery: any = {}) => {
    const query: any = { ...baseQuery };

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
    const applyMulti = (key: string, raw: any) => {
        if (!raw) return;
        const values =
            typeof raw === "string"
                ? raw.split(",").map((item: string) => item.trim()).filter(Boolean)
                : raw;

        if (values.length === 1) {
            query[key] = values[0];
        } else if (values.length > 1) {
            query[key] = { $in: values };
        }
    };

    applyMulti("jobType", filters.jobType);
    applyMulti("workMode", filters.workMode);
    applyMulti("experienceLevel", filters.experienceLevel);
    applyMulti("category", filters.category);

    return query;
};

const getAllJobs = async (
    filters: any = {},
    skip = 0,
    limit = 10
) => {
    const query = buildJobQuery(filters);

    return infinitePaginate(
        Job,
        query,
        skip,
        limit,
        [
            {
                path: "postedBy",
                select: "name email",
            },
        ]
    );
};

const getAllJobsForAdmin = async (
  filters: any = {},
  skip = 0,
  limit = 10
) => {
  const query = buildJobQuery(filters, {});

  if (filters.status) {
    query.status = filters.status;
  }

  delete query.isActive;

  return infinitePaginate(
    Job,
    query,
    skip,
    limit,
    [
      {
        path: "postedBy",
        select: "name email",
      },
    ]
  );
};

const getAllActiveJobs = async (
    filters: any = {},
    skip = 0,
    limit = 10
) => {
    const query = buildJobQuery(filters, { status: "active" });

    return infinitePaginate(
        Job,
        query,
        skip,
        limit,
        [
            {
                path: "postedBy",
                select: "name email",
            },
        ]
    );
};

/* Get Single Job */
const getSingleJobById = async (jobId: string) => {
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
        throw new AppError(httpStatus.BAD_REQUEST, "Invalid job ID");
    }

    const result = await Job.findById(jobId);
    if (!result) {
        throw new AppError(httpStatus.NOT_FOUND, "Job not found");
    }

    return result;
};

const getMyPostedJobs = async (
    userId: string,
    filters: any = {},
    skip = 0,
    limit = 10
) => {
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // ----- list query (respects status filter) -----
    const query: any = { postedBy: userObjectId };
    if (
    filters.status &&
    filters.status.toString().toLowerCase() !== "all"
) {
    query.status = filters.status.toString().toLowerCase();
}

    // ----- stats over ALL posted jobs (no status filter) -----
    const statusRows = await Job.aggregate([
        { $match: { postedBy: userObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const grouped: Record<string, number> = {};
    statusRows.forEach((row) => {
        grouped[row._id] = row.count;
    });

    const stats = {
        totalPosted: statusRows.reduce((sum, r) => sum + r.count, 0),
        active: grouped["active"] ?? 0,
        pending: grouped["pending"] ?? 0,
        rejected: grouped["rejected"] ?? 0,
        closed: grouped["closed"] ?? 0,
    };

    // ----- paginated list -----
    const listResult = await infinitePaginate(
        Job,
        query,
        skip,
        limit,
        [
            {
                path: "postedBy",
                select: "name email",
            },
        ]
    );

    return {
        ...listResult,
        stats,
    };
};

/* Update Job */
const updateJob = async (
  jobId: string,
  payload: any,
  file?: Express.Multer.File
) => {
  const existing = await Job.findById(jobId);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, "Job not found");
  }

  // 1. Parse JSON-stringified nested fields from FormData
  const parsedPayload: any = { ...payload };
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
      } catch {
        // ignore invalid JSON
      }
    }
  });

  // 2. Upload new company logo if file is provided
  let uploadedUrl: string | undefined;
  if (file) {
    const imageName = `job-${Date.now()}`;
    const path = file.path;
    const { secure_url } = await sendImageToCloudinary(imageName, path);
    uploadedUrl = secure_url;
  }

  // 3. Merge logo into company object (NOT dot-notation key)
  if (uploadedUrl) {
    parsedPayload.company = {
      ...(parsedPayload.company || existing.company || {}),
      logo: uploadedUrl,
    };
  }

  // 4. Update with $set so nested fields merge properly
  const result = await Job.findByIdAndUpdate(
    jobId,
    { $set: parsedPayload },
    {
      new: true,
      runValidators: true,
    }
  );

  return result;
};

/* Delete Job */
const deleteJob = async (
    jobId: string,
    userId: string,
    userRole: string
) => {
    const existing = await Job.findById(jobId);

    if (!existing) {
        throw new AppError(httpStatus.NOT_FOUND, "Job not found");
    }

    // Admin & Moderator can delete any job
    if (userRole === "admin" || userRole === "moderator") {
        return await Job.findByIdAndDelete(jobId);
    }

    // Normal user → only own job
    if (existing.postedBy.toString() !== userId) {
        throw new AppError(
            httpStatus.FORBIDDEN,
            "You are not allowed to delete this job"
        );
    }

    await Application.deleteMany({ jobId });
    await Job.findByIdAndDelete(jobId);

    return {}
};

/* Update Status */
const updateStatus = async (jobId: string, status: string) => {

    const result = await Job.findByIdAndUpdate(jobId, { status }, { new: true });
    if (!result) throw new AppError(httpStatus.NOT_FOUND, "Job not found");

    return result;
};

export const JobServices = {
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