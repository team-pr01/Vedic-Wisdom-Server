"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemConfigurationRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlewares/auth"));
const systemConfiguration_controller_1 = require("./systemConfiguration.controller");
const auth_constants_1 = require("../auth/auth.constants");
const router = express_1.default.Router();
router.get("/", systemConfiguration_controller_1.SystemConfigurationControllers.getSystemConfiguration);
router.patch("/toggle/:key", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), systemConfiguration_controller_1.SystemConfigurationControllers.toggleServiceStatus);
router.put("/", (0, auth_1.default)(auth_constants_1.UserRole.admin, auth_constants_1.UserRole.moderator), systemConfiguration_controller_1.SystemConfigurationControllers.updateSystemConfiguration);
exports.SystemConfigurationRoutes = router;
