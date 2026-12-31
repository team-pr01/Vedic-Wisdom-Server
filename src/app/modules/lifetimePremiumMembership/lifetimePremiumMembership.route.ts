import express from "express";
import { LifetimePremiumMembershipControllers } from "./lifetimePremiumMembership.controller";
import auth from "../../middlewares/auth";
import { UserRole } from "../auth/auth.constants";

const router = express.Router();

// ----- User routes -----
router.post(
  "/submit-application",
  auth(UserRole.user, UserRole.admin, UserRole.moderator),
  LifetimePremiumMembershipControllers.submitApplication
);

router.get(
  "/my-application",
  auth(),
  LifetimePremiumMembershipControllers.getMyApplication
);

// ----- Admin routes -----
router.get(
  "/applications",
  auth(UserRole.admin, UserRole.moderator),
  LifetimePremiumMembershipControllers.getAllApplications
);

router.get(
  "/application/:id",
  auth(UserRole.admin, UserRole.moderator),
  LifetimePremiumMembershipControllers.getSingleMembershipApplicationById
);

router.patch(
  "/application/approve/:applicationId",
  auth(UserRole.admin, UserRole.moderator),
  LifetimePremiumMembershipControllers.approveApplication
);

router.patch(
  "/application/reject/:applicationId",
  auth(UserRole.admin, UserRole.moderator),
  LifetimePremiumMembershipControllers.rejectApplication
);

router.delete(
  "/application/delete/:applicationId",
  auth(UserRole.admin, UserRole.moderator),
  LifetimePremiumMembershipControllers.deleteApplication
);

export const LifetimePremiumMembershipRoutes = router;