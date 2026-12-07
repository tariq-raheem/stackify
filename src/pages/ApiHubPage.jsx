import { useState } from 'react'
import { Database, KeyRound, Play, RefreshCw, Server, Trash2 } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import {
  addressesApi,
  cartApi,
  categoriesApi,
  couponsApi,
  ordersApi,
  productsApi,
  profileApi,
  seedApi,
} from '../services/ecommerceApi'
import { getFreeApiBaseUrl, setFreeApiBaseUrl } from '../services/freeApiClient'
import { cn } from '../utils/format'

const TABS = [
  { id: 'products', label: 'Products' },
  { id: 'categories', label: 'Categories' },
  { id: 'cart', label: 'Cart' },
  { id: 'coupons', label: 'Coupons' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'orders', label: 'Orders & Pay' },
]

export function ApiHubPage() {
  const { isAuthenticated, user, openAuthModal } = useAuth()
  const { showToast } = useCart()

  const [activeTab, setActiveTab] = useState('products')
  const [baseUrlInput, setBaseUrlInput] = useState(() => getFreeApiBaseUrl())
  const [busy, setBusy] = useState(false)
  const [lastCall, setLastCall] = useState({ endpoint: 'Ready', status: 'idle', data: null })

  // Shared form states
  const [productId, setProductId] = useState('')
  const [subImageId, setSubImageId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '199',
    stock: '25',
    category: '',
    mainImage: null,
  })
  const [cartQty, setCartQty] = useState('1')
  const [couponCode, setCouponCode] = useState('')
  const [couponId, setCouponId] = useState('')
  const [couponForm, setCouponForm] = useState({
    name: 'Studio Sale',
    couponCode: 'STUDIO100',
    type: 'FLAT',
    discountValue: '100',
    minimumCartValue: '300',
  })
  const [addressId, setAddressId] = useState('')
  const [addressForm, setAddressForm] = useState({
    addressLine1: '742 Evergreen Terrace',
    addressLine2: 'Suite 4B',
    city: 'San Francisco',
    state: 'CA',
    pincode: '94107',
    country: 'United States',
  })
  const [orderId, setOrderId] = useState('')
  const [orderStatus, setOrderStatus] = useState('DELIVERED')
  const [razorpayVerify, setRazorpayVerify] = useState({
    razorpay_order_id: '',
    razorpay_payment_id: '',
    razorpay_signature: '',
  })
  const [paypalOrderId, setPaypalOrderId] = useState('')

  const runCall = async (label, fn) => {
    setBusy(true)
    try {
      const result = await fn()
      setLastCall({ endpoint: label, status: 'success', data: result })
      showToast(`${label} succeeded`, 'success')
      return result
    } catch (err) {
      setLastCall({
        endpoint: label,
        status: 'error',
        data: { message: err?.message, statusCode: err?.statusCode, details: err?.data },
      })
      showToast(err?.message || `${label} failed`, 'error')
      return null
    } finally {
      setBusy(false)
    }
  }

  const handleSaveBaseUrl = (event) => {
    event.preventDefault()
    setFreeApiBaseUrl(baseUrlInput)
    showToast('Updated FreeAPI base URL', 'success')
  }

  const buildProductFormData = () => {
    const fd = new FormData()
    if (productForm.name) fd.append('name', productForm.name)
    if (productForm.description) fd.append('description', productForm.description)
    if (productForm.price) fd.append('price', productForm.price)
    if (productForm.stock) fd.append('stock', productForm.stock)
    if (productForm.category) fd.append('category', productForm.category)
    if (productForm.mainImage) fd.append('mainImage', productForm.mainImage)
    return fd
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-5 border-b border-border-subtle pb-8 lg:flex-row lg:items-end">
        <div>
          <Badge tone="accent">STK // FreeAPI Ecommerce Hub</Badge>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl">
            Live E-Commerce API Console
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
            Connected to every endpoint from{' '}
            <span className="font-mono text-ink-primary">freeapi.app/docs#tag/ecommerce</span> —
            products, categories, cart, coupons, addresses, orders, Razorpay/PayPal, and seeding.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="md" onClick={openAuthModal}>
            <KeyRound className="h-4 w-4 text-accent" aria-hidden="true" />
            {isAuthenticated ? `@${user?.username} (${user?.role})` : 'Sign In / Register'}
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={busy}
            onClick={() => runCall('POST /seed/ecommerce', () => seedApi.seedEcommerce())}
          >
            <Database className="h-4 w-4" aria-hidden="true" />
            Seed Ecommerce DB
          </Button>
        </div>
      </div>

      {/* Environment Strip */}
      <div className="mt-6">
        <form
          onSubmit={handleSaveBaseUrl}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-border-subtle bg-surface p-4"
        >
          <Server className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <input
            type="url"
            value={baseUrlInput}
            onChange={(e) => setBaseUrlInput(e.target.value)}
            aria-label="FreeAPI Base URL"
            className="h-9 min-w-0 flex-1 rounded-xl border border-border-subtle bg-canvas px-3 font-mono text-xs text-ink-primary focus:border-accent focus:outline-none"
          />
          <Button type="submit" variant="dark" size="sm">
            Save URL
          </Button>
        </form>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'rounded-xl px-4 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer',
              activeTab === tab.id
                ? 'bg-ink-primary text-canvas'
                : 'border border-border-subtle bg-surface text-ink-secondary hover:text-ink-primary',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left Interactive Endpoint Controls */}
        <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-7">
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="dark"
                  size="sm"
                  loading={busy}
                  onClick={() =>
                    runCall('GET /ecommerce/products', () =>
                      productsApi.getAll({ page: 1, limit: 20 }),
                    )
                  }
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Get All Products
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!productId.trim()}
                  onClick={() =>
                    runCall(`GET /ecommerce/products/${productId}`, () =>
                      productsApi.getById(productId.trim()),
                    )
                  }
                >
                  Get By ID
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!categoryId.trim()}
                  onClick={() =>
                    runCall(`GET /ecommerce/products/category/${categoryId}`, () =>
                      productsApi.getByCategory(categoryId.trim()),
                    )
                  }
                >
                  Get By Category
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={!productId.trim()}
                  onClick={() =>
                    runCall(`DELETE /ecommerce/products/${productId}`, () =>
                      productsApi.remove(productId.trim()),
                    )
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <SmallInput
                  label="Product ID"
                  value={productId}
                  onChange={setProductId}
                  placeholder="649e792a..."
                />
                <SmallInput
                  label="Category ID"
                  value={categoryId}
                  onChange={setCategoryId}
                  placeholder="649e792a..."
                />
                <SmallInput
                  label="SubImage ID"
                  value={subImageId}
                  onChange={setSubImageId}
                  placeholder="subImageId"
                />
              </div>

              <Button
                variant="secondary"
                size="sm"
                disabled={!productId.trim() || !subImageId.trim()}
                onClick={() =>
                  runCall('PATCH /ecommerce/products/remove/subimage', () =>
                    productsApi.removeSubImage(productId.trim(), subImageId.trim()),
                  )
                }
              >
                Remove SubImage
              </Button>

              <div className="border-t border-border-subtle pt-4 space-y-3">
                <p className="font-mono text-xs font-semibold text-ink-primary uppercase">
                  Create / Update Product (Admin Multipart)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <SmallInput
                    label="Name"
                    value={productForm.name}
                    onChange={(v) => setProductForm((p) => ({ ...p, name: v }))}
                    placeholder="Monolith 75%"
                  />
                  <SmallInput
                    label="Category ObjectId"
                    value={productForm.category}
                    onChange={(v) => setProductForm((p) => ({ ...p, category: v }))}
                    placeholder="649865ab..."
                  />
                  <SmallInput
                    label="Price"
                    value={productForm.price}
                    onChange={(v) => setProductForm((p) => ({ ...p, price: v }))}
                  />
                  <SmallInput
                    label="Stock"
                    value={productForm.stock}
                    onChange={(v) => setProductForm((p) => ({ ...p, stock: v }))}
                  />
                </div>
                <SmallInput
                  label="Description"
                  value={productForm.description}
                  onChange={(v) => setProductForm((p) => ({ ...p, description: v }))}
                  placeholder="CNC aluminum mechanical keyboard"
                />
                <div>
                  <label className="mb-1 block text-xs text-ink-secondary">
                    Main Image File (Required for Create)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, mainImage: e.target.files?.[0] || null }))
                    }
                    className="text-xs text-ink-secondary"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    loading={busy}
                    onClick={() =>
                      runCall('POST /ecommerce/products', () =>
                        productsApi.create(buildProductFormData()),
                      )
                    }
                  >
                    Create Product
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!productId.trim()}
                    onClick={() =>
                      runCall(`PATCH /ecommerce/products/${productId}`, () =>
                        productsApi.update(productId.trim(), buildProductFormData()),
                      )
                    }
                  >
                    Update Product
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="dark"
                  size="sm"
                  loading={busy}
                  onClick={() =>
                    runCall('GET /ecommerce/categories', () => categoriesApi.getAll())
                  }
                >
                  Get All Categories
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!categoryId.trim()}
                  onClick={() =>
                    runCall(`GET /ecommerce/categories/${categoryId}`, () =>
                      categoriesApi.getById(categoryId.trim()),
                    )
                  }
                >
                  Get Category
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={!categoryId.trim()}
                  onClick={() =>
                    runCall(`DELETE /ecommerce/categories/${categoryId}`, () =>
                      categoriesApi.remove(categoryId.trim()),
                    )
                  }
                >
                  Delete
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <SmallInput
                  label="Category ID"
                  value={categoryId}
                  onChange={setCategoryId}
                  placeholder="649e792a..."
                />
                <SmallInput
                  label="Category Name"
                  value={categoryName}
                  onChange={setCategoryName}
                  placeholder="workspace"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!categoryName.trim()}
                  onClick={() =>
                    runCall('POST /ecommerce/categories', () =>
                      categoriesApi.create({ name: categoryName.trim() }),
                    )
                  }
                >
                  Create Category
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!categoryId.trim() || !categoryName.trim()}
                  onClick={() =>
                    runCall(`PATCH /ecommerce/categories/${categoryId}`, () =>
                      categoriesApi.update(categoryId.trim(), { name: categoryName.trim() }),
                    )
                  }
                >
                  Update Category
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'cart' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="dark"
                  size="sm"
                  onClick={() => runCall('GET /ecommerce/cart', () => cartApi.getCart())}
                >
                  Get User Cart
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => runCall('DELETE /ecommerce/cart/clear', () => cartApi.clearCart())}
                >
                  Clear Remote Cart
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <SmallInput
                  label="Product ID"
                  value={productId}
                  onChange={setProductId}
                  placeholder="649e792a..."
                />
                <SmallInput label="Quantity" value={cartQty} onChange={setCartQty} />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!productId.trim()}
                  onClick={() =>
                    runCall(`POST /ecommerce/cart/item/${productId}`, () =>
                      cartApi.addOrUpdateItem(productId.trim(), Number(cartQty) || 1),
                    )
                  }
                >
                  Add / Update Item
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!productId.trim()}
                  onClick={() =>
                    runCall(`DELETE /ecommerce/cart/item/${productId}`, () =>
                      cartApi.removeItem(productId.trim()),
                    )
                  }
                >
                  Remove Item
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="dark"
                  size="sm"
                  onClick={() =>
                    runCall('GET /ecommerce/coupons/customer/available', () =>
                      couponsApi.getCustomerAvailable(),
                    )
                  }
                >
                  Available Coupons
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    runCall('GET /ecommerce/coupons', () => couponsApi.getAllAdmin())
                  }
                >
                  All Coupons (Admin)
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SmallInput
                  label="Coupon Code"
                  value={couponCode}
                  onChange={setCouponCode}
                  placeholder="GET600"
                />
                <SmallInput
                  label="Coupon ID"
                  value={couponId}
                  onChange={setCouponId}
                  placeholder="649e7bfc..."
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!couponCode.trim()}
                  onClick={() =>
                    runCall('POST /ecommerce/coupons/c/apply', () =>
                      couponsApi.apply(couponCode.trim()),
                    )
                  }
                >
                  Apply Coupon
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!couponCode.trim()}
                  onClick={() =>
                    runCall('POST /ecommerce/coupons/c/remove', () =>
                      couponsApi.removeApplied(couponCode.trim()),
                    )
                  }
                >
                  Remove Applied
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!couponId.trim()}
                  onClick={() =>
                    runCall(`GET /ecommerce/coupons/${couponId}`, () =>
                      couponsApi.getById(couponId.trim()),
                    )
                  }
                >
                  Get By ID
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!couponId.trim()}
                  onClick={() =>
                    runCall(`PATCH /ecommerce/coupons/status/${couponId}`, () =>
                      couponsApi.updateStatus(couponId.trim(), true),
                    )
                  }
                >
                  Activate
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={!couponId.trim()}
                  onClick={() =>
                    runCall(`DELETE /ecommerce/coupons/${couponId}`, () =>
                      couponsApi.remove(couponId.trim()),
                    )
                  }
                >
                  Delete
                </Button>
              </div>

              <div className="border-t border-border-subtle pt-4 space-y-3">
                <p className="font-mono text-xs font-semibold text-ink-primary uppercase">
                  Create / Update Coupon (Admin)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <SmallInput
                    label="Name"
                    value={couponForm.name}
                    onChange={(v) => setCouponForm((c) => ({ ...c, name: v }))}
                  />
                  <SmallInput
                    label="Code"
                    value={couponForm.couponCode}
                    onChange={(v) => setCouponForm((c) => ({ ...c, couponCode: v }))}
                  />
                  <SmallInput
                    label="Discount Value"
                    value={couponForm.discountValue}
                    onChange={(v) => setCouponForm((c) => ({ ...c, discountValue: v }))}
                  />
                  <SmallInput
                    label="Min Cart Value"
                    value={couponForm.minimumCartValue}
                    onChange={(v) => setCouponForm((c) => ({ ...c, minimumCartValue: v }))}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      runCall('POST /ecommerce/coupons', () =>
                        couponsApi.create({
                          ...couponForm,
                          discountValue: Number(couponForm.discountValue),
                          minimumCartValue: Number(couponForm.minimumCartValue),
                          startDate: new Date().toISOString(),
                          expiryDate: new Date(Date.now() + 86400000 * 30).toISOString(),
                        }),
                      )
                    }
                  >
                    Create Coupon
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!couponId.trim()}
                    onClick={() =>
                      runCall(`PATCH /ecommerce/coupons/${couponId}`, () =>
                        couponsApi.update(couponId.trim(), {
                          name: couponForm.name,
                          couponCode: couponForm.couponCode,
                          discountValue: Number(couponForm.discountValue),
                        }),
                      )
                    }
                  >
                    Update Coupon
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="dark"
                  size="sm"
                  onClick={() => runCall('GET /ecommerce/addresses', () => addressesApi.getAll())}
                >
                  Get All Addresses
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!addressId.trim()}
                  onClick={() =>
                    runCall(`GET /ecommerce/addresses/${addressId}`, () =>
                      addressesApi.getById(addressId.trim()),
                    )
                  }
                >
                  Get Address
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={!addressId.trim()}
                  onClick={() =>
                    runCall(`DELETE /ecommerce/addresses/${addressId}`, () =>
                      addressesApi.remove(addressId.trim()),
                    )
                  }
                >
                  Delete
                </Button>
              </div>
              <SmallInput
                label="Address ID (for Get / Update / Delete)"
                value={addressId}
                onChange={setAddressId}
                placeholder="649e792a..."
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <SmallInput
                  label="Address Line 1"
                  value={addressForm.addressLine1}
                  onChange={(v) => setAddressForm((a) => ({ ...a, addressLine1: v }))}
                />
                <SmallInput
                  label="Address Line 2"
                  value={addressForm.addressLine2}
                  onChange={(v) => setAddressForm((a) => ({ ...a, addressLine2: v }))}
                />
                <SmallInput
                  label="City"
                  value={addressForm.city}
                  onChange={(v) => setAddressForm((a) => ({ ...a, city: v }))}
                />
                <SmallInput
                  label="State"
                  value={addressForm.state}
                  onChange={(v) => setAddressForm((a) => ({ ...a, state: v }))}
                />
                <SmallInput
                  label="Pincode"
                  value={addressForm.pincode}
                  onChange={(v) => setAddressForm((a) => ({ ...a, pincode: v }))}
                />
                <SmallInput
                  label="Country"
                  value={addressForm.country}
                  onChange={(v) => setAddressForm((a) => ({ ...a, country: v }))}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    runCall('POST /ecommerce/addresses', () => addressesApi.create(addressForm))
                  }
                >
                  Create Address
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!addressId.trim()}
                  onClick={() =>
                    runCall(`PATCH /ecommerce/addresses/${addressId}`, () =>
                      addressesApi.update(addressId.trim(), addressForm),
                    )
                  }
                >
                  Update Address
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="dark"
                  size="sm"
                  onClick={() =>
                    runCall('GET /ecommerce/profile/my-orders', () => profileApi.getMyOrders())
                  }
                >
                  My Orders
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    runCall('GET /ecommerce/orders/list/admin', () => ordersApi.getAdminOrders())
                  }
                >
                  Admin Orders List
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    runCall('GET /ecommerce/profile', () => profileApi.getProfile())
                  }
                >
                  Get Profile
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <SmallInput
                  label="Order ID"
                  value={orderId}
                  onChange={setOrderId}
                  placeholder="649e7bfc..."
                />
                <SmallInput
                  label="Address ID"
                  value={addressId}
                  onChange={setAddressId}
                  placeholder="64b05890..."
                />
                <div>
                  <label className="mb-1 block text-xs text-ink-secondary">Order Status</label>
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="h-9 w-full rounded-xl border border-border-subtle bg-canvas px-2.5 text-xs text-ink-primary"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="DELIVERED">DELIVERED</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!orderId.trim()}
                  onClick={() =>
                    runCall(`GET /ecommerce/orders/${orderId}`, () =>
                      ordersApi.getById(orderId.trim()),
                    )
                  }
                >
                  Get Order By ID
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!orderId.trim()}
                  onClick={() =>
                    runCall(`PATCH /ecommerce/orders/status/${orderId}`, () =>
                      ordersApi.updateStatus(orderId.trim(), orderStatus),
                    )
                  }
                >
                  Update Order Status
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!addressId.trim()}
                  onClick={() =>
                    runCall('POST /ecommerce/orders/provider/razorpay', () =>
                      ordersApi.createRazorpayOrder(addressId.trim()),
                    )
                  }
                >
                  Create Razorpay Order
                </Button>
                <Button
                  variant="dark"
                  size="sm"
                  disabled={!addressId.trim()}
                  onClick={() =>
                    runCall('POST /ecommerce/orders/provider/paypal', () =>
                      ordersApi.createPaypalOrder(addressId.trim()),
                    )
                  }
                >
                  Create PayPal Order
                </Button>
              </div>

              <div className="border-t border-border-subtle pt-4 space-y-3">
                <p className="font-mono text-xs font-semibold text-ink-primary uppercase">
                  Payment Verification Endpoints
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <SmallInput
                    label="razorpay_order_id"
                    value={razorpayVerify.razorpay_order_id}
                    onChange={(v) =>
                      setRazorpayVerify((r) => ({ ...r, razorpay_order_id: v }))
                    }
                  />
                  <SmallInput
                    label="razorpay_payment_id"
                    value={razorpayVerify.razorpay_payment_id}
                    onChange={(v) =>
                      setRazorpayVerify((r) => ({ ...r, razorpay_payment_id: v }))
                    }
                  />
                  <SmallInput
                    label="razorpay_signature"
                    value={razorpayVerify.razorpay_signature}
                    onChange={(v) =>
                      setRazorpayVerify((r) => ({ ...r, razorpay_signature: v }))
                    }
                  />
                </div>
                <div className="flex flex-wrap items-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      runCall('POST /ecommerce/orders/provider/razorpay/verify-payment', () =>
                        ordersApi.verifyRazorpayPayment(razorpayVerify),
                      )
                    }
                  >
                    Verify Razorpay
                  </Button>
                  <div className="flex-1 min-w-[180px]">
                    <SmallInput
                      label="PayPal orderId"
                      value={paypalOrderId}
                      onChange={setPaypalOrderId}
                      placeholder="8AS341282K124974P"
                    />
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!paypalOrderId.trim()}
                    onClick={() =>
                      runCall('POST /ecommerce/orders/provider/paypal/verify-payment', () =>
                        ordersApi.verifyPaypalPayment(paypalOrderId.trim()),
                      )
                    }
                  >
                    Verify PayPal
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Response Output */}
        <div className="flex flex-col rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-4">
            <div>
              <p className="font-mono text-[11px] font-medium text-ink-muted uppercase">
                Response Inspector
              </p>
              <p className="font-mono text-xs font-semibold text-ink-primary">
                {lastCall.endpoint}
              </p>
            </div>
            <Badge
              tone={
                lastCall.status === 'success'
                  ? 'success'
                  : lastCall.status === 'error'
                    ? 'danger'
                    : 'default'
              }
            >
              {busy ? (
                <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                lastCall.status
              )}
            </Badge>
          </div>

          <pre className="mt-4 max-h-[520px] flex-1 overflow-auto rounded-xl border border-border-subtle bg-canvas p-4 font-mono text-[11px] leading-relaxed text-ink-primary">
            {lastCall.data
              ? JSON.stringify(lastCall.data, null, 2)
              : '// Trigger any FreeAPI endpoint on the left to inspect its live JSON payload.'}
          </pre>
        </div>
      </div>
    </div>
  )
}

function SmallInput({ label, value, onChange, placeholder = '' }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-secondary">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-xl border border-border-subtle bg-canvas px-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
      />
    </div>
  )
}
