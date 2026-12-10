import { Types } from "mongoose";

export interface THeroBanner {
  _id?: Types.ObjectId;
  imageUrl: string;
  isActive: boolean;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}