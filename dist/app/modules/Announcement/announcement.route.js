"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnnouncementRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlewares/auth"));
const auth_constants_1 = require("../auth/auth.constants");
const announcement_controller_1 = require("./announcement.controller");
const router = express_1.default.Router();
// Public route (App fetches the active marquee text)
router.get("/active", announcement_controller_1.AnnouncementControllers.getActiveAnnouncements);
// Admin routes
router.post("/add", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), announcement_controller_1.AnnouncementControllers.addAnnouncement);
router.get("/", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), announcement_controller_1.AnnouncementControllers.getAllAnnouncements);
router.patch("/update/:id", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), announcement_controller_1.AnnouncementControllers.updateAnnouncement);
router.patch("/status/:id", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), announcement_controller_1.AnnouncementControllers.toggleAnnouncementStatus);
router.delete("/delete/:id", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), announcement_controller_1.AnnouncementControllers.deleteAnnouncement);
router.get("/:id", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), announcement_controller_1.AnnouncementControllers.getSingleAnnouncementById);
exports.AnnouncementRoutes = router;
