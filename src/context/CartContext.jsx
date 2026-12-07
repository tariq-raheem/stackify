import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { useAuth } from '../hooks/useAuth'
import { CartContext } from '../hooks/useCart'
import { cartApi, couponsApi } from '../services/ecommerceApi'

const WISHLIST_STORAGE_KEY = 'stackify_wishlist_v1'
const FREE_SHIPPING_THRESHOLD = 150

function readStoredWishlist() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function normalizeCartPayload(data) {
  const rawItems = Array.isArray(data?.items) ? data.items : []
  const items = rawItems.map((entry) => {
    const p = entry.product || {}
    return {
      key: entry._id || p._id,
      productId: p._id,
      slug: p._id,
      title: p.name || 'Product',
      price: Number(p.price) || 0,
      image: p.mainImage?.url || '',
      category: typeof p.category === 'object' ? p.category?.name : 'Catalog',
      quantity: Number(entry.quantity) || 1,
      maxStock: Number(p.stock) || 99,
    }
  })

  return {
    items,
    cartTotal: Number(data?.cartTotal) || 0,
    discountedTotal: Number(data?.discountedTotal ?? data?.cartTotal) || 0,
    appliedCoupon: data?.coupon || null,
  }
}

function initState() {
  return {
    items: [],
    cartTotal: 0,
    discountedTotal: 0,
    appliedCoupon: null,
    availableCoupons: [],
    cartLoading: false,
    wishlist: readStoredWishlist(),
    isCartOpen: false,
    isWishlistOpen: false,
    toasts: [],
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_CART_LOADING':
      return { ...state, cartLoading: action.payload }

    case 'HYDRATE_CART':
      return {
        ...state,
        items: action.payload.items,
        cartTotal: action.payload.cartTotal,
        discountedTotal: action.payload.discountedTotal,
        appliedCoupon: action.payload.appliedCoupon,
        cartLoading: false,
      }

    case 'SET_AVAILABLE_COUPONS':
      return { ...state, availableCoupons: action.payload }

    case 'RESET_REMOTE_CART':
      return {
        ...state,
        items: [],
        cartTotal: 0,
        discountedTotal: 0,
        appliedCoupon: null,
        availableCoupons: [],
        cartLoading: false,
      }

    case 'TOGGLE_WISHLIST': {
      const productId = action.payload
      const exists = state.wishlist.includes(productId)
      return {
        ...state,
        wishlist: exists
          ? state.wishlist.filter((id) => id !== productId)
          : [...state.wishlist, productId],
      }
    }

    case 'SET_CART_OPEN':
      return {
        ...state,
        isCartOpen: action.payload,
        isWishlistOpen: action.payload ? false : state.isWishlistOpen,
      }

    case 'SET_WISHLIST_OPEN':
      return {
        ...state,
        isWishlistOpen: action.payload,
        isCartOpen: action.payload ? false : state.isCartOpen,
      }

    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [...state.toasts.slice(-2), action.payload],
      }

    case 'DISMISS_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((toast) => toast.id !== action.payload),
      }

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated, openAuthModal } = useAuth()
  const [state, dispatch] = useReducer(cartReducer, undefined, initState)

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(state.wishlist))
    } catch {
      // Ignore storage quota errors
    }
  }, [state.wishlist])

  const dismissToast = useCallback((id) => {
    dispatch({ type: 'DISMISS_TOAST', payload: id })
  }, [])

  const showToast = useCallback((message, tone = 'default') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    dispatch({ type: 'ADD_TOAST', payload: { id, message, tone } })
    window.setTimeout(() => {
      dispatch({ type: 'DISMISS_TOAST', payload: id })
    }, 3200)
  }, [])

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      dispatch({ type: 'RESET_REMOTE_CART' })
      return
    }
    dispatch({ type: 'SET_CART_LOADING', payload: true })
    try {
      const [cartRes, couponsRes] = await Promise.all([
        cartApi.getCart(),
        couponsApi.getCustomerAvailable({ page: 1, limit: 20 }).catch(() => null),
      ])
      dispatch({
        type: 'HYDRATE_CART',
        payload: normalizeCartPayload(cartRes?.data),
      })
      if (couponsRes?.data?.coupons) {
        dispatch({ type: 'SET_AVAILABLE_COUPONS', payload: couponsRes.data.coupons })
      }
    } catch {
      dispatch({ type: 'SET_CART_LOADING', payload: false })
    }
  }, [isAuthenticated])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const addItem = useCallback(
    async (product, quantity = 1, options = { openDrawer: true }) => {
      if (!product || product.stock <= 0) {
        showToast('This item is currently out of stock.', 'error')
        return
      }
      if (!isAuthenticated) {
        showToast('Sign in to add items to your FreeAPI cart', 'default')
        openAuthModal()
        return
      }

      const existing = state.items.find((item) => item.productId === product.id)
      const nextQty = Math.min((existing?.quantity || 0) + quantity, product.stock || 99)

      try {
        const res = await cartApi.addOrUpdateItem(product.id, nextQty)
        dispatch({ type: 'HYDRATE_CART', payload: normalizeCartPayload(res?.data) })
        if (options.openDrawer) {
          dispatch({ type: 'SET_CART_OPEN', payload: true })
        } else {
          showToast(`Added ${product.title} to your FreeAPI cart`, 'success')
        }
      } catch (err) {
        showToast(err?.message || 'Failed to add item to cart', 'error')
      }
    },
    [isAuthenticated, openAuthModal, state.items, showToast],
  )

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (!isAuthenticated) return
      try {
        const res =
          quantity <= 0
            ? await cartApi.removeItem(productId)
            : await cartApi.addOrUpdateItem(productId, quantity)
        dispatch({ type: 'HYDRATE_CART', payload: normalizeCartPayload(res?.data) })
      } catch (err) {
        showToast(err?.message || 'Failed to update cart quantity', 'error')
      }
    },
    [isAuthenticated, showToast],
  )

  const removeItem = useCallback(
    async (productId) => {
      if (!isAuthenticated) return
      try {
        const res = await cartApi.removeItem(productId)
        dispatch({ type: 'HYDRATE_CART', payload: normalizeCartPayload(res?.data) })
        showToast('Removed item from cart')
      } catch (err) {
        showToast(err?.message || 'Failed to remove item', 'error')
      }
    },
    [isAuthenticated, showToast],
  )

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const res = await cartApi.clearCart()
      dispatch({ type: 'HYDRATE_CART', payload: normalizeCartPayload(res?.data) })
      showToast('Cleared cart')
    } catch (err) {
      showToast(err?.message || 'Failed to clear cart', 'error')
    }
  }, [isAuthenticated, showToast])

  const applyCoupon = useCallback(
    async (rawCode) => {
      if (!isAuthenticated) {
        openAuthModal()
        throw new Error('Sign in to apply a FreeAPI coupon.')
      }
      const code = (rawCode || '').trim()
      if (!code) throw new Error('Enter a coupon code.')

      const res = await couponsApi.apply(code)
      dispatch({ type: 'HYDRATE_CART', payload: normalizeCartPayload(res?.data) })
      showToast(`Applied coupon ${code}`, 'success')
      return res?.data
    },
    [isAuthenticated, openAuthModal, showToast],
  )

  const removeCoupon = useCallback(async () => {
    if (!isAuthenticated || !state.appliedCoupon?.couponCode) return
    try {
      const res = await couponsApi.removeApplied(state.appliedCoupon.couponCode)
      dispatch({ type: 'HYDRATE_CART', payload: normalizeCartPayload(res?.data) })
      showToast('Coupon removed')
    } catch (err) {
      showToast(err?.message || 'Failed to remove coupon', 'error')
    }
  }, [isAuthenticated, state.appliedCoupon, showToast])

  const toggleWishlist = useCallback(
    (product) => {
      const id = typeof product === 'string' ? product : product.id
      const title = typeof product === 'object' ? product.title : 'Item'
      const alreadySaved = state.wishlist.includes(id)
      dispatch({ type: 'TOGGLE_WISHLIST', payload: id })
      showToast(
        alreadySaved ? `Removed ${title} from saved items` : `Saved ${title} to wishlist`,
        alreadySaved ? 'default' : 'success',
      )
    },
    [state.wishlist, showToast],
  )

  const openCart = useCallback(() => dispatch({ type: 'SET_CART_OPEN', payload: true }), [])
  const closeCart = useCallback(() => dispatch({ type: 'SET_CART_OPEN', payload: false }), [])
  const openWishlist = useCallback(() => dispatch({ type: 'SET_WISHLIST_OPEN', payload: true }), [])
  const closeWishlist = useCallback(
    () => dispatch({ type: 'SET_WISHLIST_OPEN', payload: false }),
    [],
  )

  const summary = useMemo(() => {
    const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
    const subtotal = state.cartTotal
    const total = state.discountedTotal
    const discount = Math.max(0, Number((subtotal - total).toFixed(2)))
    const amountToFreeShipping = Math.max(
      0,
      Number((FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)),
    )

    return {
      itemCount,
      subtotal,
      discount,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping,
    }
  }, [state.items, state.cartTotal, state.discountedTotal])

  const value = useMemo(
    () => ({
      items: state.items,
      wishlist: state.wishlist,
      appliedCoupon: state.appliedCoupon,
      availableCoupons: state.availableCoupons,
      cartLoading: state.cartLoading,
      isCartOpen: state.isCartOpen,
      isWishlistOpen: state.isWishlistOpen,
      toasts: state.toasts,
      ...summary,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      refreshCart,
      applyCoupon,
      removeCoupon,
      toggleWishlist,
      openCart,
      closeCart,
      openWishlist,
      closeWishlist,
      showToast,
      dismissToast,
    }),
    [
      state.items,
      state.wishlist,
      state.appliedCoupon,
      state.availableCoupons,
      state.cartLoading,
      state.isCartOpen,
      state.isWishlistOpen,
      state.toasts,
      summary,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      refreshCart,
      applyCoupon,
      removeCoupon,
      toggleWishlist,
      openCart,
      closeCart,
      openWishlist,
      closeWishlist,
      showToast,
      dismissToast,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
