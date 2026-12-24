export const API_ENDPOINTS = Object.freeze({
  HEALTH: "/api/health",

  STOREFRONT: Object.freeze({
    BOOTSTRAP: "/api/v1/storefront/bootstrap",
  }),

  CATEGORIES: Object.freeze({
    TREE: "/api/v1/categories",
  }),

  PRODUCTS: Object.freeze({
    LIST: "/api/v1/products",
    DETAIL: (slugOrId) => `/api/v1/products/${encodeURIComponent(slugOrId)}`,
  }),

  CART: Object.freeze({
    QUOTE: "/api/v1/cart/quote",
  }),

  LOGISTICS: Object.freeze({
    CALCULATE_SHIPPING: "/api/v1/logistics/calculate-shipping",
  }),

  PAYMENTS: Object.freeze({
    CHECKOUT_OPTIONS: "/api/v1/payments/checkout-options",
    CURRENCY_QUOTE: "/api/v1/payments/currency-quote",
  }),

  ORDERS: Object.freeze({
    CHECKOUT: "/api/v1/orders/checkout",
    TRACK: "/api/v1/orders/track",
  }),

  REVIEWS: Object.freeze({
    BY_PRODUCT: (productId) =>
      `/api/v1/reviews/product/${encodeURIComponent(productId)}`,
    CREATE: "/api/v1/reviews",
  }),

  AUTH: Object.freeze({
    PROVIDERS: "/api/v1/auth/providers?target=storefront",
    EMAIL_SEND_OTP: "/api/v1/auth/customer/email/send-otp",
    REGISTER: "/api/v1/auth/customer/register",
    LOGIN: "/api/v1/auth/customer/login",
    FORGOT_PASSWORD: "/api/v1/auth/customer/password/forgot",
    RESET_PASSWORD: "/api/v1/auth/customer/password/reset",
    WHATSAPP_SEND_OTP: "/api/v1/auth/customer/whatsapp/send-otp",
    OMNI: "/api/v1/auth/customer/omni",
    OAUTH_START: (provider, domain) =>
      `/api/proxy/api/v1/auth/oauth/${encodeURIComponent(provider)}/start?target=storefront&domain=${encodeURIComponent(domain)}`,
    OAUTH_EXCHANGE: "/api/v1/auth/oauth/exchange",
    ME: "/api/v1/auth/customer/me",
    LOGOUT: "/api/v1/auth/customer/logout",
  }),
});