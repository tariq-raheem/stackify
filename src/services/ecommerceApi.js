import { freeApiRequest } from './freeApiClient.js'

/**
 * Complete FreeAPI E-Commerce + Auth + Seed client
 * Spec: https://freeapi.app/docs#tag/ecommerce
 */

export const authApi = {
  register: ({ email, username, password, role = 'USER' }) =>
    freeApiRequest('/users/register', {
      method: 'POST',
      auth: false,
      body: { email, username, password, role },
    }),

  login: ({ username, password }) =>
    freeApiRequest('/users/login', {
      method: 'POST',
      auth: false,
      body: { username, password },
    }),

  logout: () =>
    freeApiRequest('/users/logout', {
      method: 'POST',
    }),

  getCurrentUser: () => freeApiRequest('/users/current-user'),

  refreshToken: (refreshToken) =>
    freeApiRequest('/users/refresh-token', {
      method: 'POST',
      auth: false,
      body: { refreshToken },
    }),
}

export const profileApi = {
  getProfile: () => freeApiRequest('/ecommerce/profile'),

  updateProfile: ({ firstName, lastName, countryCode, phoneNumber }) =>
    freeApiRequest('/ecommerce/profile', {
      method: 'PATCH',
      body: { firstName, lastName, countryCode, phoneNumber },
    }),

  getMyOrders: ({ page = 1, limit = 10 } = {}) =>
    freeApiRequest('/ecommerce/profile/my-orders', {
      query: { page, limit },
    }),
}

export const productsApi = {
  getAll: ({ page = 1, limit = 20 } = {}) =>
    freeApiRequest('/ecommerce/products', {
      auth: false,
      query: { page, limit },
    }),

  getById: (productId) =>
    freeApiRequest(`/ecommerce/products/${encodeURIComponent(productId)}`, {
      auth: false,
    }),

  getByCategory: (categoryId, { page = 1, limit = 20 } = {}) =>
    freeApiRequest(`/ecommerce/products/category/${encodeURIComponent(categoryId)}`, {
      auth: false,
      query: { page, limit },
    }),

  create: (formData) =>
    freeApiRequest('/ecommerce/products', {
      method: 'POST',
      body: formData,
    }),

  update: (productId, formData) =>
    freeApiRequest(`/ecommerce/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: formData,
    }),

  remove: (productId) =>
    freeApiRequest(`/ecommerce/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    }),

  removeSubImage: (productId, subImageId) =>
    freeApiRequest(
      `/ecommerce/products/remove/subimage/${encodeURIComponent(productId)}/${encodeURIComponent(subImageId)}`,
      { method: 'PATCH' },
    ),
}

export const categoriesApi = {
  getAll: ({ page = 1, limit = 50 } = {}) =>
    freeApiRequest('/ecommerce/categories', {
      auth: false,
      query: { page, limit },
    }),

  getById: (categoryId) =>
    freeApiRequest(`/ecommerce/categories/${encodeURIComponent(categoryId)}`, {
      auth: false,
    }),

  create: ({ name }) =>
    freeApiRequest('/ecommerce/categories', {
      method: 'POST',
      body: { name },
    }),

  update: (categoryId, { name }) =>
    freeApiRequest(`/ecommerce/categories/${encodeURIComponent(categoryId)}`, {
      method: 'PATCH',
      body: { name },
    }),

  remove: (categoryId) =>
    freeApiRequest(`/ecommerce/categories/${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
    }),
}

export const cartApi = {
  getCart: () => freeApiRequest('/ecommerce/cart'),

  addOrUpdateItem: (productId, quantity = 1) =>
    freeApiRequest(`/ecommerce/cart/item/${encodeURIComponent(productId)}`, {
      method: 'POST',
      body: { quantity },
    }),

  removeItem: (productId) =>
    freeApiRequest(`/ecommerce/cart/item/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    }),

  clearCart: () =>
    freeApiRequest('/ecommerce/cart/clear', {
      method: 'DELETE',
    }),
}

export const couponsApi = {
  getAllAdmin: ({ page = 1, limit = 20 } = {}) =>
    freeApiRequest('/ecommerce/coupons', {
      query: { page, limit },
    }),

  getCustomerAvailable: ({ page = 1, limit = 20 } = {}) =>
    freeApiRequest('/ecommerce/coupons/customer/available', {
      query: { page, limit },
    }),

  getById: (couponId) =>
    freeApiRequest(`/ecommerce/coupons/${encodeURIComponent(couponId)}`),

  create: (payload) =>
    freeApiRequest('/ecommerce/coupons', {
      method: 'POST',
      body: payload,
    }),

  update: (couponId, payload) =>
    freeApiRequest(`/ecommerce/coupons/${encodeURIComponent(couponId)}`, {
      method: 'PATCH',
      body: payload,
    }),

  updateStatus: (couponId, isActive) =>
    freeApiRequest(`/ecommerce/coupons/status/${encodeURIComponent(couponId)}`, {
      method: 'PATCH',
      body: { isActive },
    }),

  remove: (couponId) =>
    freeApiRequest(`/ecommerce/coupons/${encodeURIComponent(couponId)}`, {
      method: 'DELETE',
    }),

  apply: (couponCode) =>
    freeApiRequest('/ecommerce/coupons/c/apply', {
      method: 'POST',
      body: { couponCode },
    }),

  removeApplied: (couponCode) =>
    freeApiRequest('/ecommerce/coupons/c/remove', {
      method: 'POST',
      body: { couponCode },
    }),
}

export const addressesApi = {
  getAll: ({ page = 1, limit = 20 } = {}) =>
    freeApiRequest('/ecommerce/addresses', {
      query: { page, limit },
    }),

  getById: (addressId) =>
    freeApiRequest(`/ecommerce/addresses/${encodeURIComponent(addressId)}`),

  create: ({ addressLine1, addressLine2 = '', city, state, pincode, country }) =>
    freeApiRequest('/ecommerce/addresses', {
      method: 'POST',
      body: { addressLine1, addressLine2, city, state, pincode, country },
    }),

  update: (addressId, payload) =>
    freeApiRequest(`/ecommerce/addresses/${encodeURIComponent(addressId)}`, {
      method: 'PATCH',
      body: payload,
    }),

  remove: (addressId) =>
    freeApiRequest(`/ecommerce/addresses/${encodeURIComponent(addressId)}`, {
      method: 'DELETE',
    }),
}

export const ordersApi = {
  getAdminOrders: ({ status, page = 1, limit = 20 } = {}) =>
    freeApiRequest('/ecommerce/orders/list/admin', {
      query: { status, page, limit },
    }),

  getById: (orderId) =>
    freeApiRequest(`/ecommerce/orders/${encodeURIComponent(orderId)}`),

  updateStatus: (orderId, status) =>
    freeApiRequest(`/ecommerce/orders/status/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      body: { status },
    }),

  createRazorpayOrder: (addressId) =>
    freeApiRequest('/ecommerce/orders/provider/razorpay', {
      method: 'POST',
      body: { addressId },
    }),

  verifyRazorpayPayment: ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) =>
    freeApiRequest('/ecommerce/orders/provider/razorpay/verify-payment', {
      method: 'POST',
      body: { razorpay_order_id, razorpay_payment_id, razorpay_signature },
    }),

  createPaypalOrder: (addressId) =>
    freeApiRequest('/ecommerce/orders/provider/paypal', {
      method: 'POST',
      body: { addressId },
    }),

  verifyPaypalPayment: (orderId) =>
    freeApiRequest('/ecommerce/orders/provider/paypal/verify-payment', {
      method: 'POST',
      body: { orderId },
    }),
}

export const seedApi = {
  getGeneratedCredentials: () =>
    freeApiRequest('/seed/generated-credentials', {
      auth: false,
    }),

  seedEcommerce: () =>
    freeApiRequest('/seed/ecommerce', {
      method: 'POST',
      auth: false,
    }),
}
