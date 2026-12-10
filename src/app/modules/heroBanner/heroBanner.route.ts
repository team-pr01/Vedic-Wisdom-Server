import express from "express";
import auth from "../../middlewares/auth";
import { HeroBannerControllers } from "./heroBanner.controller";
import { UserRole } from "../auth/auth.constants";
import { upload } from "../../utils/sendImageToCloudinary";

const router = express.Router();

// Public route (App fetches carousel)
router.get("/active", HeroBannerControllers.getActiveHeroBanners);

// Admin routes
router.post(
    "/add",
    auth(UserRole.admin, UserRole.moderator),
    upload.single("file"),
    HeroBannerControllers.addHeroBanner
);

router.get(
    "/",
    auth(UserRole.admin, UserRole.moderator),
    HeroBannerControllers.getAllHeroBanners
);

router.patch(
    "/status/:id",
    auth(UserRole.admin, UserRole.moderator),
    HeroBannerControllers.toggleHeroBannerStatus
);

router.delete(
    "/delete/:id",
    auth(UserRole.admin, UserRole.moderator),
    HeroBannerControllers.deleteHeroBanner
);

export const HeroBannerRoutes = router;