import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { CartContext } from '../hooks/useCart'
import { buildVariantKey } from '../utils/format'

const CART_STORAGE_KEY = 'stackify_cart_v1'
const WISHLIST_STORAGE_KEY = 'stackify_wishlist_v1'
const FREE_SHIPPING_THRESHOLD = 150
const FLAT_SHIPPING_RATE = 12
const TAX_RATE = 0.08

function readStoredJson(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function initState() {
  return {
    items: readStoredJson(CART_STORAGE_KEY, []),
    wishlist: readStoredJson(WISHLIST_STORAGE_KEY, []),
    isCartOpen: false,
    isWishlistOpen: false,
    toasts: [],
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, variant, quantity = 1 } = action.payload
      const key = buildVariantKey(product.id, variant)
      const existing = state.items.find((item) => item.key === key)
      const maxStock = product.stock || 99

      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, maxStock)
        return {
          ...state,
          items: state.items.map((item) =>
            item.key === key ? { ...item, quantity: nextQty, maxStock } : item,
          ),
        }
      }

      const newItem = {
        key,
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price: product.price,
        image: product.images?.[0] || '',
        category: product.category,
        variant: {
          color: variant?.color || product.variants?.colors?.[0]?.name || 'Obsidian',
          size: variant?.size || product.variants?.sizes?.[0] || 'Standard',
        },
        quantity: Math.min(Math.max(1, quantity), maxStock),
        maxStock,
      }

      return {
        ...state,
        items: [...state.items, newItem],
      }
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => item.key !== action.payload),
      }

    case 'UPDATE_QUANTITY': {
      const { key, quantity } = action.payload
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.key !== key),
        }
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(quantity, item.maxStock || 99) }
            : item,
        ),
      }
    }

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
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
  const [state, dispatch] = useReducer(cartReducer, undefined, initState)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items))
    } catch {
      // Ignore storage quota errors
    }
  }, [state.items])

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

  const showToast = useCallback(
    (message, tone = 'default') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      dispatch({ type: 'ADD_TOAST', payload: { id, message, tone } })
      window.setTimeout(() => {
        dispatch({ type: 'DISMISS_TOAST', payload: id })
      }, 3200)
    },
    [],
  )

  const addItem = useCallback(
    (product, variant, quantity = 1, options = { openDrawer: true }) => {
      if (!product || product.stock <= 0) {
        showToast('This item is currently out of stock.', 'error')
        return
      }
      dispatch({ type: 'ADD_ITEM', payload: { product, variant, quantity } })
      if (options.openDrawer) {
        dispatch({ type: 'SET_CART_OPEN', payload: true })
      } else {
        showToast(`Added ${product.title} to your bag`, 'success')
      }
    },
    [showToast],
  )

  const removeItem = useCallback(
    (key) => {
      dispatch({ type: 'REMOVE_ITEM', payload: key })
      showToast('Removed item from bag')
    },
    [showToast],
  )

  const updateQuantity = useCallback((key, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { key, quantity } })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' })
  }, [])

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
    const subtotal = Number(
      state.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2),
    )
    const shipping =
      subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_RATE
    const tax = Number((subtotal * TAX_RATE).toFixed(2))
    const total = Number((subtotal + shipping + tax).toFixed(2))
    const amountToFreeShipping = Math.max(0, Number((FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)))

    return {
      itemCount,
      subtotal,
      shipping,
      tax,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping,
    }
  }, [state.items])

  const value = useMemo(
    () => ({
      items: state.items,
      wishlist: state.wishlist,
      isCartOpen: state.isCartOpen,
      isWishlistOpen: state.isWishlistOpen,
      toasts: state.toasts,
      ...summary,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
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
      state.isCartOpen,
      state.isWishlistOpen,
      state.toasts,
      summary,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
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
