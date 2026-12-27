"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemConfigurationControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../utils/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utils/sendResponse"));
const systemConfiguration_service_1 = require("./systemConfiguration.service");
const getSystemConfiguration = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield systemConfiguration_service_1.SystemConfigurationServices.getSystemConfiguration();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "System configuration fetched successfully",
        data: result,
    });
}));
const toggleServiceStatus = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { key } = req.params;
    const { isEnabled } = req.body;
    const result = yield systemConfiguration_service_1.SystemConfigurationServices.toggleServiceStatus(key, Boolean(isEnabled));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: `Service '${key}' ${isEnabled ? "enabled" : "disabled"} successfully`,
        data: result,
    });
}));
const updateSystemConfiguration = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { services } = req.body;
    const result = yield systemConfiguration_service_1.SystemConfigurationServices.updateSystemConfiguration(services);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: "System configuration updated successfully",
        data: result,
    });
}));
exports.SystemConfigurationControllers = {
    getSystemConfiguration,
    toggleServiceStatus,
    updateSystemConfiguration,
};
