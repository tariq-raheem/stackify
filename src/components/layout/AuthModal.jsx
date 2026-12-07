import { useEffect, useState } from 'react'
import { CheckCircle2, KeyRound, LogOut, MapPin, Plus, Shield, Trash2, User } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'
import { addressesApi, seedApi } from '../../services/ecommerceApi'
import { cn } from '../../utils/format'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

export function AuthModal() {
  const {
    user,
    profile,
    isAuthenticated,
    loading,
    isAuthModalOpen,
    closeAuthModal,
    login,
    register,
    logout,
    updateProfile,
  } = useAuth()
  const { showToast } = useCart()

  const [mode, setMode] = useState('login')
  const [accountTab, setAccountTab] = useState('profile')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('USER')
  const [error, setError] = useState('')
  const [demoAccounts, setDemoAccounts] = useState({ customer: null, admin: null })
  const [addresses, setAddresses] = useState([])
  const [addressBusy, setAddressBusy] = useState(false)
  const [newAddress, setNewAddress] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  })

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    countryCode: '+91',
    phoneNumber: '',
  })
  const [profileSyncedId, setProfileSyncedId] = useState(null)

  if (isAuthenticated && profile && profile._id !== profileSyncedId) {
    setProfileSyncedId(profile._id)
    setProfileForm({
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      countryCode: profile.countryCode || '+91',
      phoneNumber: profile.phoneNumber || '',
    })
  }

  useEffect(() => {
    if (!isAuthModalOpen || isAuthenticated) return
    let active = true
    seedApi
      .getGeneratedCredentials()
      .then((res) => {
        if (!active) return
        const creds = Array.isArray(res?.data) ? res.data : []
        setDemoAccounts({
          customer: creds.find((c) => c.role === 'USER') || null,
          admin: creds.find((c) => c.role === 'ADMIN') || null,
        })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isAuthModalOpen, isAuthenticated])

  useEffect(() => {
    if (!isAuthModalOpen || !isAuthenticated) return
    let active = true
    addressesApi
      .getAll({ page: 1, limit: 20 })
      .then((res) => {
        if (active) setAddresses(res?.data?.addresses || [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isAuthModalOpen, isAuthenticated])

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (mode === 'login') {
        await login({ username: username.trim(), password })
        showToast(`Signed in as ${username.trim()}`, 'success')
      } else {
        await register({
          email: email.trim(),
          username: username.trim(),
          password,
          role,
        })
        showToast(`Registered & signed in as ${username.trim()}`, 'success')
      }
      setPassword('')
      closeAuthModal()
    } catch (err) {
      setError(err?.message || 'Authentication failed')
    }
  }

  const handleDemoLogin = async (account) => {
    if (!account) return
    setError('')
    try {
      await login({ username: account.username, password: account.password })
      showToast(`Signed in as ${account.username} (${account.role})`, 'success')
      closeAuthModal()
    } catch (err) {
      setError(err?.message || 'Demo login failed. Seed database first if users were cleared.')
    }
  }

  const handleProfileSave = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await updateProfile(profileForm)
      showToast('Profile saved on FreeAPI', 'success')
    } catch (err) {
      setError(err?.message || 'Failed to update profile')
    }
  }

  const handleCreateAddress = async (event) => {
    event.preventDefault()
    setAddressBusy(true)
    setError('')
    try {
      const res = await addressesApi.create(newAddress)
      if (res?.data) {
        setAddresses((prev) => [res.data, ...prev])
      }
      setNewAddress({
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
      })
      showToast('Address created via FreeAPI', 'success')
    } catch (err) {
      setError(err?.message || 'Could not create address')
    } finally {
      setAddressBusy(false)
    }
  }

  const handleDeleteAddress = async (id) => {
    setAddressBusy(true)
    try {
      await addressesApi.remove(id)
      setAddresses((prev) => prev.filter((addr) => addr._id !== id))
      showToast('Address deleted')
    } catch (err) {
      setError(err?.message || 'Could not delete address')
    } finally {
      setAddressBusy(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    setProfileSyncedId(null)
    setAddresses([])
    showToast('Signed out of FreeAPI session')
  }

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onClose={closeAuthModal}
      title={isAuthenticated ? 'FreeAPI Account & Profile' : 'Sign in to FreeAPI'}
      description={
        isAuthenticated
          ? 'Manage your FreeAPI ecommerce profile and saved shipping addresses.'
          : 'Sign in with a FreeAPI account to use Cart, Coupons, Addresses, Orders & Admin.'
      }
    >
      {isAuthenticated ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-ink">
                {user?.role === 'ADMIN' ? (
                  <Shield className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <User className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display text-sm font-bold text-ink-primary">
                    @{user?.username}
                  </p>
                  <Badge tone={user?.role === 'ADMIN' ? 'accent' : 'default'}>
                    {user?.role || 'USER'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-secondary">{user?.email}</p>
              </div>
            </div>

            <Button variant="secondary" size="sm" onClick={handleLogout} loading={loading}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-border-subtle bg-surface p-1">
            <button
              type="button"
              onClick={() => setAccountTab('profile')}
              className={cn(
                'rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer',
                accountTab === 'profile' ? 'bg-accent text-accent-ink' : 'text-ink-secondary',
              )}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => setAccountTab('addresses')}
              className={cn(
                'rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer',
                accountTab === 'addresses' ? 'bg-accent text-accent-ink' : 'text-ink-secondary',
              )}
            >
              Addresses ({addresses.length})
            </button>
          </div>

          {accountTab === 'profile' ? (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold tracking-wider text-ink-primary uppercase">
                  PATCH /ecommerce/profile
                </h3>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Synced
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InputBox
                  id="profile-firstName"
                  label="First Name"
                  value={profileForm.firstName}
                  onChange={(val) => setProfileForm((p) => ({ ...p, firstName: val }))}
                  placeholder="John"
                />
                <InputBox
                  id="profile-lastName"
                  label="Last Name"
                  value={profileForm.lastName}
                  onChange={(val) => setProfileForm((p) => ({ ...p, lastName: val }))}
                  placeholder="Doe"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <InputBox
                  id="profile-countryCode"
                  label="Code"
                  value={profileForm.countryCode}
                  onChange={(val) => setProfileForm((p) => ({ ...p, countryCode: val }))}
                  placeholder="+91"
                />
                <div className="sm:col-span-2">
                  <InputBox
                    id="profile-phone"
                    label="Phone Number"
                    value={profileForm.phoneNumber}
                    onChange={(val) => setProfileForm((p) => ({ ...p, phoneNumber: val }))}
                    placeholder="9893894838"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-danger">{error}</p>}

              <Button type="submit" variant="primary" size="md" className="w-full" loading={loading}>
                Save Profile
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              {addresses.length > 0 && (
                <ul className="space-y-2">
                  {addresses.map((addr) => (
                    <li
                      key={addr._id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3 text-xs"
                    >
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                        <div>
                          <p className="font-semibold text-ink-primary">{addr.addressLine1}</p>
                          <p className="text-ink-secondary">
                            {addr.city}, {addr.state} {addr.pincode} · {addr.country}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={addressBusy}
                        onClick={() => handleDeleteAddress(addr._id)}
                        aria-label="Delete address"
                        className="rounded-lg p-1 text-ink-muted hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleCreateAddress} className="space-y-3 border-t border-border-subtle pt-4">
                <p className="font-mono text-xs font-semibold text-ink-primary uppercase">
                  Add New Address
                </p>
                <InputBox
                  id="addr-line1"
                  label="Address Line 1"
                  required
                  value={newAddress.addressLine1}
                  onChange={(v) => setNewAddress((a) => ({ ...a, addressLine1: v }))}
                  placeholder="New lane central, D-203"
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <InputBox
                    id="addr-city"
                    label="City"
                    required
                    value={newAddress.city}
                    onChange={(v) => setNewAddress((a) => ({ ...a, city: v }))}
                    placeholder="Mumbai"
                  />
                  <InputBox
                    id="addr-state"
                    label="State"
                    required
                    value={newAddress.state}
                    onChange={(v) => setNewAddress((a) => ({ ...a, state: v }))}
                    placeholder="Maharashtra"
                  />
                  <InputBox
                    id="addr-pincode"
                    label="Pincode"
                    required
                    value={newAddress.pincode}
                    onChange={(v) => setNewAddress((a) => ({ ...a, pincode: v }))}
                    placeholder="400001"
                  />
                  <InputBox
                    id="addr-country"
                    label="Country"
                    required
                    value={newAddress.country}
                    onChange={(v) => setNewAddress((a) => ({ ...a, country: v }))}
                    placeholder="India"
                  />
                </div>
                {error && <p className="text-xs text-danger">{error}</p>}
                <Button type="submit" variant="dark" size="sm" className="w-full" loading={addressBusy}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Address
                </Button>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {(demoAccounts.customer || demoAccounts.admin) && (
            <div className="rounded-2xl border border-border-subtle bg-surface p-4">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent uppercase">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                1-Click FreeAPI Demo Accounts
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {demoAccounts.customer && (
                  <Button
                    variant="dark"
                    size="sm"
                    loading={loading}
                    onClick={() => handleDemoLogin(demoAccounts.customer)}
                  >
                    Demo Customer (USER)
                  </Button>
                )}
                {demoAccounts.admin && (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={loading}
                    onClick={() => handleDemoLogin(demoAccounts.admin)}
                  >
                    Demo Admin (ADMIN)
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-border-subtle bg-surface p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setError('')
              }}
              className={cn(
                'rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer',
                mode === 'login' ? 'bg-accent text-accent-ink' : 'text-ink-secondary',
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setError('')
              }}
              className={cn(
                'rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer',
                mode === 'register' ? 'bg-accent text-accent-ink' : 'text-ink-secondary',
              )}
            >
              Register Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'register' && (
              <InputBox
                id="auth-email"
                type="email"
                label="Email Address"
                required
                value={email}
                onChange={setEmail}
                placeholder="alex@studio.com"
              />
            )}

            <InputBox
              id="auth-username"
              label="Username"
              required
              value={username}
              onChange={setUsername}
              placeholder="doejohn"
            />

            <InputBox
              id="auth-password"
              type="password"
              label="Password"
              required
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
            />

            {mode === 'register' && (
              <div>
                <span className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Account Role
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {['USER', 'ADMIN'].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRole(option)}
                      className={cn(
                        'rounded-xl border py-2 font-mono text-xs font-semibold transition-colors cursor-pointer',
                        role === option
                          ? 'border-ink-primary bg-ink-primary text-canvas'
                          : 'border-border-subtle bg-surface text-ink-secondary',
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && <p className="text-xs text-danger">{error}</p>}

            <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
              {mode === 'login' ? 'Sign In via FreeAPI' : 'Create FreeAPI Account'}
            </Button>
          </form>
        </div>
      )}
    </Modal>
  )
}

function InputBox({ id, label, value, onChange, placeholder = '', type = 'text', required = false }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink-secondary">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm text-ink-primary focus:border-accent focus:bg-canvas focus:outline-none"
      />
    </div>
  )
}
