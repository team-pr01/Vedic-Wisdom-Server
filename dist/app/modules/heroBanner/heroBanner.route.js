"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroBannerRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlewares/auth"));
const heroBanner_controller_1 = require("./heroBanner.controller");
const auth_constants_1 = require("../auth/auth.constants");
const sendImageToCloudinary_1 = require("../../utils/sendImageToCloudinary");
const router = express_1.default.Router();
// Public route (App fetches carousel)
router.get("/active", heroBanner_controller_1.HeroBannerControllers.getActiveHeroBanners);
// Admin routes
router.post("/add", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), sendImageToCloudinary_1.upload.single("file"), heroBanner_controller_1.HeroBannerControllers.addHeroBanner);
router.get("/", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), heroBanner_controller_1.HeroBannerControllers.getAllHeroBanners);
router.patch("/status/:id", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), heroBanner_controller_1.HeroBannerControllers.toggleHeroBannerStatus);
router.delete("/delete/:id", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), heroBanner_controller_1.HeroBannerControllers.deleteHeroBanner);
exports.HeroBannerRoutes = router;
