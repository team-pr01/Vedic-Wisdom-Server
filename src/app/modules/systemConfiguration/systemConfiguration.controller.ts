import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { SystemConfigurationServices } from "./systemConfiguration.service";

const getSystemConfiguration = catchAsync(async (req, res) => {
  const result = await SystemConfigurationServices.getSystemConfiguration();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "System configuration fetched successfully",
    data: result,
  });
});

const toggleServiceStatus = catchAsync(async (req, res) => {
  const { key } = req.params;
  const { isEnabled } = req.body;

  const result = await SystemConfigurationServices.toggleServiceStatus(
    key,
    Boolean(isEnabled),
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: `Service '${key}' ${
      isEnabled ? "enabled" : "disabled"
    } successfully`,
    data: result,
  });
});

const updateSystemConfiguration = catchAsync(async (req, res) => {
  const { services } = req.body;

  const result = await SystemConfigurationServices.updateSystemConfiguration(
    services,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "System configuration updated successfully",
    data: result,
  });
});

export const SystemConfigurationControllers = {
  getSystemConfiguration,
  toggleServiceStatus,
  updateSystemConfiguration,
};