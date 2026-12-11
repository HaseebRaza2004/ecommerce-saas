import { sendResponse } from "../../../utils/responseHandler.js";
import { sendTokenResponse } from "../../../utils/jwt.util.js";
import { extractClientIp } from "../../../utils/ip.util.js";
import {
  checkAccountLockout,
  recordFailedLogin,
  evaluateLoginAnomaly,
} from "../../../core/security/loginAnomaly.service.js";
import {
  DELEGATABLE_PERMISSIONS,
  ROLE_DEFAULT_PERMISSIONS,
} from "../../../core/security/permissions.registry.js";
import { validateLoginInput } from "../auth/console/validators/login.validator.js";
import { adminLoginService } from "../auth/console/services/loginAdmin.service.js";
import {
  validateStaffIdParam,
  validateCreateStaffInput,
  validateUpdateStaffInput,
  validateStaffStatusInput,
} from "./validators/staff.validator.js";
import { createStaffService } from "./services/createStaff.service.js";
import { updateStaffService } from "./services/updateStaff.service.js";
import { updateStaffStatusService } from "./services/updateStaffStatus.service.js";
import {
  getStaffListService,
  deleteStaffService,
} from "./services/manageStaff.service.js";

const buildActor = (req) => ({
  actorId: req.actorId,
  staffId: req.staffId,
  role: req.userRole,
});

export const getPermissionsCatalog = (req, res) => {
  return sendResponse(res, 200, "Staff permissions catalog fetched.", {
    delegatable_permissions: DELEGATABLE_PERMISSIONS,
    role_defaults: ROLE_DEFAULT_PERMISSIONS,
  });
};

export const createStaff = async (req, res, next) => {
  try {
    const cleanData = validateCreateStaffInput(req.body);
    const staff = await createStaffService(
      req.merchantId,
      req.userRole,
      cleanData,
    );
    return sendResponse(res, 201, "Staff account created successfully.", staff);
  } catch (error) {
    next(error);
  }
};

export const loginStaff = async (req, res, next) => {
  const ip = extractClientIp(req);
  let lockKey = null;
  try {
    const loginInput = validateLoginInput(req.body);
    lockKey = `console:${loginInput.identifier}`;
    await checkAccountLockout(lockKey);

    const result = await adminLoginService(loginInput);
    if (result.requires_store_selection) {
      return sendResponse(
        res,
        200,
        "Multiple stores found. Please select a store.",
        result,
      );
    }

    await evaluateLoginAnomaly(result.actor_id, ip, req.headers["user-agent"]);
    return await sendTokenResponse(
      result,
      200,
      res,
      "Staff logged in successfully.",
      req,
    );
  } catch (error) {
    if ((error.statusCode === 401 || error.status === 401) && lockKey) {
      await recordFailedLogin(lockKey, ip);
    }
    next(error);
  }
};

export const getStaffList = async (req, res, next) => {
  try {
    const list = await getStaffListService(req.merchantId);
    return sendResponse(res, 200, "Store staff list fetched.", list);
  } catch (error) {
    next(error);
  }
};

export const updateStaff = async (req, res, next) => {
  try {
    const staffId = validateStaffIdParam(req.params.id);
    const updates = validateUpdateStaffInput(req.body);
    const updated = await updateStaffService(
      req.merchantId,
      staffId,
      buildActor(req),
      updates,
    );
    return sendResponse(
      res,
      200,
      "Staff member updated successfully.",
      updated,
    );
  } catch (error) {
    next(error);
  }
};

export const updateStaffStatus = async (req, res, next) => {
  try {
    const staffId = validateStaffIdParam(req.params.id);
    const { isActive } = validateStaffStatusInput(req.body);
    const updated = await updateStaffStatusService(
      req.merchantId,
      staffId,
      buildActor(req),
      isActive,
    );
    const msg = isActive
      ? "Staff member unblocked and portal access restored."
      : "Staff member blocked and all active sessions terminated.";
    return sendResponse(res, 200, msg, updated);
  } catch (error) {
    next(error);
  }
};

export const deleteStaff = async (req, res, next) => {
  try {
    const staffId = validateStaffIdParam(req.params.id);
    const deleted = await deleteStaffService(
      req.merchantId,
      staffId,
      buildActor(req),
    );
    return sendResponse(res, 200, "Staff member removed.", deleted);
  } catch (error) {
    next(error);
  }
};