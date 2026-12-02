import crypto from "crypto";
import { redisClient } from "../../config/redis.client.js";
import { AppError } from "../errors/AppError.js";

const OTP_TTL_SEC = 300; // 5 minutes
const RESEND_COOLDOWN_SEC = 60;
const DAILY_CAP = 5;
const MAX_VERIFY_ATTEMPTS = 3;
const DAILY_KEY_TTL_SEC = 90000; // 25 hours

const getPepper = () => {
  const pepper = process.env.OTP_PEPPER_SECRET || process.env.JWT_SECRET;
  if (!pepper) {
    if (process.env.NODE_ENV === "production") {
      throw new AppError("Server OTP security configuration missing.", 500);
    }
    return "dev_only_local_otp_pepper";
  }
  return pepper;
};

const getUtcDateStamp = () => new Date().toISOString().slice(0, 10);

const hashOtp = (code, scopeKey) =>
  crypto
    .createHmac("sha256", getPepper())
    .update(`${scopeKey}:${code}`)
    .digest("hex");

/**
 * 📤 Issue Single-Use 6-Digit OTP (Atomic Cooldown + Date-Stamped Daily Cap)
 */
export const issueOtpService = async (scopeKey) => {
  const cooldownKey = `otp:cd:${scopeKey}`;
  const dailyKey = `otp:day:${getUtcDateStamp()}:${scopeKey}`;
  const codeKey = `otp:code:${scopeKey}`;
  const attemptKey = `otp:att:${scopeKey}`;

  const dailyCountRaw = await redisClient.get(dailyKey);
  if (Number(dailyCountRaw || 0) >= DAILY_CAP) {
    throw new AppError(
      "Daily verification code limit reached. Please try again tomorrow.",
      429,
    );
  }

  const lockAcquired = await redisClient.set(
    cooldownKey,
    "1",
    "EX",
    RESEND_COOLDOWN_SEC,
    "NX",
  );
  if (!lockAcquired) {
    throw new AppError(
      "Please wait 60 seconds before requesting another verification code.",
      429,
    );
  }

  const dailyCount = await redisClient.incr(dailyKey);
  if (dailyCount === 1 || (await redisClient.ttl(dailyKey)) === -1) {
    await redisClient.expire(dailyKey, DAILY_KEY_TTL_SEC);
  }

  if (dailyCount > DAILY_CAP) {
    await redisClient.del(cooldownKey);
    throw new AppError(
      "Daily verification code limit reached. Please try again tomorrow.",
      429,
    );
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  const pipeline = redisClient.pipeline();
  pipeline.set(codeKey, hashOtp(otpCode, scopeKey), "EX", OTP_TTL_SEC);
  pipeline.del(attemptKey);
  const results = await pipeline.exec();

  if (!results || results.some(([err]) => err)) {
    await rollbackOtpIssueService(scopeKey);
    throw new AppError("Failed to initialize verification code.", 500);
  }

  return { otpCode, expiresInSeconds: OTP_TTL_SEC };
};

/**
 * ↩️ Rollback Cooldown & Daily Quota When External Gateway (Meta/Email) Fails to Send
 */
export const rollbackOtpIssueService = async (scopeKey) => {
  const cooldownKey = `otp:cd:${scopeKey}`;
  const dailyKey = `otp:day:${getUtcDateStamp()}:${scopeKey}`;
  const codeKey = `otp:code:${scopeKey}`;

  await Promise.all([redisClient.del(cooldownKey), redisClient.del(codeKey)]);
  const current = Number((await redisClient.get(dailyKey)) || 0);
  if (current > 1) {
    await redisClient.decr(dailyKey);
  } else if (current === 1) {
    await redisClient.del(dailyKey);
  }
};

/**
 * ✅ Verify & Burn OTP (Atomic Single-Use, Timing-Safe Comparison, 3-Attempt Lock)
 */
export const verifyAndBurnOtpService = async (scopeKey, inputOtp) => {
  if (!inputOtp || !/^\d{6}$/.test(String(inputOtp).trim())) {
    throw new AppError("A valid 6-digit verification code is required.", 400);
  }

  const codeKey = `otp:code:${scopeKey}`;
  const attemptKey = `otp:att:${scopeKey}`;

  const storedHash = await redisClient.get(codeKey);
  if (!storedHash) {
    throw new AppError(
      "Verification code expired or invalid. Please request a new code.",
      401,
    );
  }

  const attempts = await redisClient.incr(attemptKey);
  if (attempts === 1) await redisClient.expire(attemptKey, OTP_TTL_SEC);
  if (attempts > MAX_VERIFY_ATTEMPTS) {
    await redisClient.del(codeKey);
    throw new AppError(
      "Too many wrong attempts. Code invalidated — please request a new one.",
      429,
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

  const burned = await redisClient.del(codeKey);
  await redisClient.del(attemptKey);
  if (burned !== 1) {
    throw new AppError(
      "Verification code has already been used. Please request a new code.",
      401,
    );
  }

  return true;
};