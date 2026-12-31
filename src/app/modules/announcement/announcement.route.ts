import express from "express";
import auth from "../../middlewares/auth";
import { UserRole } from "../auth/auth.constants";
import { AnnouncementControllers } from "./announcement.controller";


const router = express.Router();

// Public route (App fetches the active marquee text)
router.get("/active", AnnouncementControllers.getActiveAnnouncements);

// Admin routes
router.post(
  "/add",
  auth(UserRole.admin, UserRole.moderator),
  AnnouncementControllers.addAnnouncement
);

router.get(
  "/",
  auth(UserRole.admin, UserRole.moderator),
  AnnouncementControllers.getAllAnnouncements
);


router.patch(
  "/update/:id",
  auth(UserRole.admin, UserRole.moderator),
  AnnouncementControllers.updateAnnouncement
);

router.patch(
  "/status/:id",
  auth(UserRole.admin, UserRole.moderator),
  AnnouncementControllers.toggleAnnouncementStatus
);

router.delete(
  "/delete/:id",
  auth(UserRole.admin, UserRole.moderator),
  AnnouncementControllers.deleteAnnouncement
);

router.get(
  "/:id",
  auth(UserRole.admin, UserRole.moderator),
  AnnouncementControllers.getSingleAnnouncementById
);

export const AnnouncementRoutes = router;