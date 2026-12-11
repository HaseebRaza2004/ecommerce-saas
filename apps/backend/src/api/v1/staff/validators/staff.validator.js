import { AppError } from "../../../../core/errors/AppError.js";
import {
  normalizeEmailCanonical,
  normalizePhoneE164,
} from "../../../../utils/identityNormalizer.util.js";
import { sanitizePermissionOverrides } from "../../../../core/security/permissions.registry.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_STAFF_ROLES = new Set([
  "store_manager",
  "cashier",
  "delivery_rider",
]);

const cleanStr = (val, max = 150) =>
  typeof val === "string"
    ? val
        .replace(/[<>'"`;(){}]/g, "")
        .trim()
        .slice(0, max)
    : "";

export const validateStaffIdParam = (id) => {
  if (typeof id !== "string" || !UUID_REGEX.test(id)) {
    throw new AppError("Invalid staff member ID format.", 400);
  }
  return id;
};

export const validateCreateStaffInput = (body) => {
  if (!body || typeof body !== "object") {
    throw new AppError("Invalid staff creation payload.", 400);
  }

  const name = cleanStr(body.name, 150);
  const email = normalizeEmailCanonical(body.email);
  const phone = normalizePhoneE164(body.phone);
  const password = typeof body.password === "string" ? body.password : "";
  const role = VALID_STAFF_ROLES.has(body.role) ? body.role : "cashier";

  if (name.length < 2 || !email || !phone) {
    throw new AppError(
      "Staff full name, valid email, and valid phone number are required.",
      400,
    );
  }
  if (password.length < 8 || password.length > 128) {
    throw new AppError("Password must be between 8 and 128 characters.", 400);
  }

  let branchId = null;
  if (body.branchId) {
    if (typeof body.branchId !== "string" || !UUID_REGEX.test(body.branchId)) {
      throw new AppError("Invalid branchId UUID format.", 400);
    }
    branchId = body.branchId;
  }

  const permissions = body.permissions
    ? sanitizePermissionOverrides(body.permissions)
    : {};
  return { name, email, phone, password, role, branchId, permissions };
};

export const validateUpdateStaffInput = (body) => {
  if (!body || typeof body !== "object") {
    throw new AppError("Invalid staff update payload.", 400);
  }

  const updates = {};

  if (body.name !== undefined) {
    const name = cleanStr(body.name, 150);
    if (name.length < 2)
      throw new AppError("Staff name must be at least 2 characters.", 400);
    updates.name = name;
  }

  if (body.phone !== undefined) {
    const phone = normalizePhoneE164(body.phone);
    if (!phone)
      throw new AppError(
        "Please provide a valid international phone number.",
        400,
      );
    updates.phone = phone;
  }

  if (body.role !== undefined) {
    if (!VALID_STAFF_ROLES.has(body.role)) {
      throw new AppError(
        "Invalid role. Allowed: store_manager, cashier, delivery_rider.",
        400,
      );
    }
    updates.role = body.role;
  }

  if (body.branchId !== undefined) {
    if (body.branchId === null || body.branchId === "") {
      updates.branchId = null;
    } else if (
      typeof body.branchId === "string" &&
      UUID_REGEX.test(body.branchId)
    ) {
      updates.branchId = body.branchId;
    } else {
      throw new AppError("Invalid branchId UUID format.", 400);
    }
  }

  if (body.permissions !== undefined) {
    if (
      typeof body.permissions !== "object" ||
      Array.isArray(body.permissions) ||
      !body.permissions
    ) {
      throw new AppError(
        "Permissions must be a valid key-value boolean object.",
        400,
      );
    }
    updates.permissions = sanitizePermissionOverrides(body.permissions);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(
      "Provide at least one field (name, phone, role, branchId, permissions) to update.",
      400,
    );
  }

  return updates;
};

export const validateStaffStatusInput = (body) => {
  if (!body || typeof body.isActive !== "boolean") {
    throw new AppError(
      "Field 'isActive' must be a strict boolean (true or false).",
      400,
    );
  }
  return { isActive: body.isActive };
};