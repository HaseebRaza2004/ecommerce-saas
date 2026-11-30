import { AppError } from "../../../../core/errors/AppError.js";

//  WeChat login is planned for China expansion and not enabled yet.
export const wechatProvider = {
  id: "wechat",
  type: "oauth_oidc",
  region: "CN",
  isEnabled: () => false,

  buildAuthUrl() {
    throw new AppError(
      "WeChat login is planned for China expansion and not enabled yet.",
      501,
    );
  },

  async exchangeCode() {
    throw new AppError("WeChat login is not enabled yet.", 501);
  },

  async verifyIdToken() {
    throw new AppError("WeChat login is not enabled yet.", 501);
  },
};