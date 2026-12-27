import express from "express";
import auth from "../../middlewares/auth";
import { SystemConfigurationControllers } from "./systemConfiguration.controller";
import { UserRole } from "../auth/auth.constants";

const router = express.Router();

router.get("/", SystemConfigurationControllers.getSystemConfiguration);

router.patch(
  "/toggle/:key",
  auth(UserRole.admin, UserRole.moderator),
  SystemConfigurationControllers.toggleServiceStatus
);

router.put(
  "/",
  auth(UserRole.admin, UserRole.moderator),
  SystemConfigurationControllers.updateSystemConfiguration
);

export const SystemConfigurationRoutes = router;