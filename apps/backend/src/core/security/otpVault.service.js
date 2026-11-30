import crypto from "crypto";
import { redisClient } from "../../config/redis.client.js";
import { AppError } from "../errors/AppError.js";

const OTP_TTL_SEC = 300; // 5 minutes
const RESEND_COOLDOWN_SEC = 60;
const DAILY_CAP = 5;

const hashOtp = (code, scopeKey) => {
  const pepper =
    process.env.OTP_PEPPER_SECRET ||
    process.env.JWT_SECRET ||
    "otp_pepper_2026";
  return crypto
    .createHmac("sha256", pepper)
    .update(`${scopeKey}:${code}`)
    .digest("hex");
};

// Issue OTP (Single-Use, HMAC-Peppered, Timing-Safe Comparison)
export const issueOtpService = async (scopeKey) => {
  const cooldownKey = `otp:cd:${scopeKey}`;
  const dailyKey = `otp:day:${scopeKey}`;
  const codeKey = `otp:code:${scopeKey}`;
  const attemptKey = `otp:att:${scopeKey}`;

  const [inCooldown, dailyCountRaw] = await Promise.all([
    redisClient.get(cooldownKey),
    redisClient.get(dailyKey),
  ]);

  if (inCooldown) {
    throw new AppError(
      "Please wait 60 seconds before requesting another verification code.",
      429,
    );
  }
  if (Number(dailyCountRaw || 0) >= DAILY_CAP) {
    throw new AppError(
      "Daily verification code limit reached. Please try again tomorrow.",
      429,
    );
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  const pipeline = redisClient.pipeline();
  pipeline.set(codeKey, hashOtp(otpCode, scopeKey), "EX", OTP_TTL_SEC);
  pipeline.set(cooldownKey, "1", "EX", RESEND_COOLDOWN_SEC);
  pipeline.del(attemptKey);
  pipeline.incr(dailyKey);
  pipeline.call("EXPIRE", dailyKey, 86400, "NX");
  await pipeline.exec();

  return { otpCode, expiresInSeconds: OTP_TTL_SEC };
};

// Verify and Burn OTP (Single-Use, HMAC-Peppered, Timing-Safe Comparison)
export const verifyAndBurnOtpService = async (scopeKey, inputOtp) => {
  if (!inputOtp || !/^\d{6}$/.test(String(inputOtp).trim())) {
    throw new AppError("A valid 6-digit verification code is required.", 400);
  }

  const codeKey = `otp:code:${scopeKey}`;
  const attemptKey = `otp:att:${scopeKey}`;

  const [storedHash, attempts] = await Promise.all([
    redisClient.get(codeKey),
    redisClient.incr(attemptKey),
  ]);

  if (attempts === 1) await redisClient.expire(attemptKey, OTP_TTL_SEC);
  if (attempts > 3) {
    await redisClient.del(codeKey);
    throw new AppError(
      "Too many wrong attempts. Code invalidated — please request a new one.",
      429,
    );
  }

  if (!storedHash) {
    throw new AppError(
      "Verification code expired or invalid. Please request a new code.",
      401,
    );
  }

  const expectedBuf = Buffer.from(storedHash, "hex");
  const actualBuf = Buffer.from(
    hashOtp(String(inputOtp).trim(), scopeKey),
    "hex",
  );
  const isValid =
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!isValid) {
    throw new AppError("Invalid verification code.", 401);
  }

  // Burn OTP immediately so it can NEVER be reused
  await Promise.all([redisClient.del(codeKey), redisClient.del(attemptKey)]);
  return true;
};