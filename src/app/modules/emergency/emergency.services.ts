/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from "http-status";
import AppError from "../../errors/AppError";
import Product from "./emergency.model";
import { TEmergency } from "./emergency.interface";
import Emergency from "./emergency.model";
import { sendNotificationToMultipleUsers } from "../../utils/sendNotificationToMultipleUsers";
import { infinitePaginate } from "../../utils/infinitePaginate";

const forwardMessageToOthers = async (payload: any) => {
  const { emergencyMessageId, userIds } = payload;

  const emergencyMessage = await Emergency.findById(emergencyMessageId).populate("userId") as any;

  if (!emergencyMessage) {
    throw new AppError(httpStatus.NOT_FOUND, "Emergency message not found");
  };


  const title = "Emergency alert on your area";
  const message = emergencyMessage?.message || "";
  const data = {
    name: emergencyMessage?.userId?.name || "",
    location: emergencyMessage?.location || "",
    phoneNumber: emergencyMessage?.phoneNumber || emergencyMessage?.userId?.phoneNumber || "",
  }

  await sendNotificationToMultipleUsers(
    userIds,
    title,
    message,
    data
  );
  await Emergency.updateOne(
    { _id: emergencyMessageId },
    { $set: { status: "forwarded" } }
  );

  return {};
};

// Create emergency post (For user)
const postEmergency = async (payload: TEmergency) => {
  const result = await Emergency.create(payload);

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
};

const getAllEmergencyPosts = async (
  keyword?: string,
  status?: string,
  skip = 0,
  limit = 10
) => {
  const query: any = {};

  if (keyword) {
    query.message = { $regex: keyword, $options: "i" };
  }

  if (status) {
    query.status = status;
  }

  return infinitePaginate(
    Emergency,
    query,
    skip,
    limit,
    [
      {
        path: "userId",
        select: "name email profilePicture phoneNumber countryCode city state country",
      },
    ]
  );
};

// Get single emergency post by id
const getSingleEmergencyPostById = async (emergencyId: string) => {
  const result = await Emergency.findById(emergencyId);
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Emergency post not found");
  }
  return result;
};

// Change emergency post status
const changeEmergencyPostStatus = async (
  emergencyId: string,
  status: "pending" | "processing" | "resolved"
) => {
  const emergencyPost = await Emergency.findById(emergencyId);
  if (!emergencyPost) {
    throw new AppError(httpStatus.NOT_FOUND, "Emergency post not found");
  }

  const updateData: any = { status };

if (status === "resolved") {
  updateData.resolvedAt = new Date();
} else {
  updateData.resolvedAt = null; // optional reset
}

const result = await Emergency.findByIdAndUpdate(emergencyId, updateData, {
  new: true,
  runValidators: true,
});

return result;
};

// Update emergency post
const updateEmergencyPost = async (
  emergencyId: string,
  payload: Partial<TEmergency>
) => {
  const existingPost = await Emergency.findById(emergencyId);

  if (!existingPost) {
    throw new AppError(httpStatus.NOT_FOUND, "Emergency post not found");
  }

  const result = await Emergency.findByIdAndUpdate(emergencyId, payload, {
    new: true,
    runValidators: true,
  });

  return result;
};

// Delete product by id
const deleteEmergencyPost = async (emergencyId: string) => {
  const result = await Product.findByIdAndDelete(emergencyId);
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, "Emergency post not found");
  }
  return {};
};

export const EmergencyServices = {
  forwardMessageToOthers,
  postEmergency,
  getAllEmergencyPosts,
  getSingleEmergencyPostById,
  updateEmergencyPost,
  changeEmergencyPostStatus,
  deleteEmergencyPost,
};
