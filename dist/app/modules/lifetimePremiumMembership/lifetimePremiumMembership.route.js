"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LifetimePremiumMembershipRoutes = void 0;
const express_1 = __importDefault(require("express"));
const lifetimePremiumMembership_controller_1 = require("./lifetimePremiumMembership.controller");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const auth_constants_1 = require("../auth/auth.constants");
const router = express_1.default.Router();
// ----- User routes -----
router.post("/submit-application", (0, auth_1.default)(auth_constants_1.UserRole.user, auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), lifetimePremiumMembership_controller_1.LifetimePremiumMembershipControllers.submitApplication);
router.get("/my-application", (0, auth_1.default)(), lifetimePremiumMembership_controller_1.LifetimePremiumMembershipControllers.getMyApplication);
// ----- Admin routes -----
router.get("/applications", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), lifetimePremiumMembership_controller_1.LifetimePremiumMembershipControllers.getAllApplications);
router.get("/application/:id", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), lifetimePremiumMembership_controller_1.LifetimePremiumMembershipControllers.getSingleMembershipApplicationById);
router.patch("/application/approve/:applicationId", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), lifetimePremiumMembership_controller_1.LifetimePremiumMembershipControllers.approveApplication);
router.patch("/application/reject/:applicationId", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), lifetimePremiumMembership_controller_1.LifetimePremiumMembershipControllers.rejectApplication);
router.delete("/application/delete/:applicationId", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), lifetimePremiumMembership_controller_1.LifetimePremiumMembershipControllers.deleteApplication);
exports.LifetimePremiumMembershipRoutes = router;
