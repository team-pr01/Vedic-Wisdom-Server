import { Types } from "mongoose";

export type TServiceKey =
    | "books"
    | "audio-books"
    | "news"
    | "quiz"
    | "course"
    | "video"
    | "ayurveda"
    | "food"
    | "vastu"
    | "consultation"
    | "project"
    | "vastu"
    | "yoga"
    | "temple"
    | "jyotish"
    | "shop"
    | "job"
    | "consultants"
    | "emergency";

export type TSystemService = {
    key: TServiceKey;
    label: string;
    description?: string;
    category?: string;
    isEnabled: boolean;
};

export type TSystemConfiguration = {
    _id?: Types.ObjectId;
    services: TSystemService[];
    updatedBy?: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
};