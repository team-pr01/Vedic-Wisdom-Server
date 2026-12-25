import { ObjectId } from "mongoose";

export type TProductReport = {
  userId: ObjectId | string;
  report: string;
  createdAt?: Date;
};

export type TProduct = {
  name: string;
  category: string;
  description: string;
  imageUrls: string[];
  link: string;
  rating?: number;
  soldCount?: number;
  priceCurrency: string;
  basePrice: number;
  discountedPrice?: number;
  totalClicks?: number;
  addedBy: ObjectId;
  status : "pending" | "approved" | "rejected";
  rejectionReason?: string;
  reports?: TProductReport[];
  createdAt?: Date;
  updatedAt?: Date;
};