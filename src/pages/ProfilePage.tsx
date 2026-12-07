import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Edit3,
  Home,
  LogOut,
  MapPin,
  Plus,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractApiError, ssaApi } from '../services/api';
import { COUNTRIES } from '../utils/ssaLogic';
import type { AddressRecord, AddressType, CurrencyCode } from '../types/ssa';

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD', 'JPY'];

export function ProfilePage() {
  const {
    user,
    token,
    authReady,
    addresses,
    applyAuthSession,
    refreshAddresses,
    logout,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || 'IN');
  const [preferredCurrency, setPreferredCurrency] = useState<CurrencyCode>(
    user?.preferredCurrency || 'INR',
  );
  const [saving, setSaving] = useState(false);

  // Saved address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addrFullName, setAddrFullName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostalCode, setAddrPostalCode] = useState('');
  const [addrCountry, setAddrCountry] = useState('IN');
  const [addrType, setAddrType] = useState<AddressType>('Home');
  const [addrDefault, setAddrDefault] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone || '');
    setCountry(user.country);
    setPreferredCurrency(user.preferredCurrency);
  }, [user]);

  if (!authReady) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-14 px-4">
        <div className="max-w-3xl mx-auto h-64 rounded-2xl bg-white border border-[#E7E7F0] animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#F8F9FC] min-h-screen py-16">
        <div className="max-w-md mx-auto px-4 text-center bg-white rounded-2xl border border-[#E7E7F0] p-10 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#24243A]">
            Sign in to manage your profile
          </h1>
          <Link
            to="/login"
            state={{ from: '/profile' }}
            className="inline-block px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4]"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await ssaApi.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        country,
        preferredCurrency,
      });
      await applyAuthSession(token || 'cookie_session', res.user);
      showToast('Profile preferences updated.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  function openNewAddress() {
    setEditingId(null);
    setAddrFullName(user?.name || '');
    setAddrPhone(user?.phone || '');
    setAddrStreet('');
    setAddrCity('');
    setAddrState('');
    setAddrPostalCode('');
    setAddrCountry(user?.country || 'IN');
    setAddrType('Home');
    setAddrDefault(addresses.length === 0);
    setShowAddrForm(true);
  }

  function openEditAddress(addr: AddressRecord) {
    setEditingId(addr.id);
    setAddrFullName(addr.fullName);
    setAddrPhone(addr.phone);
    setAddrStreet(addr.street);
    setAddrCity(addr.city);
    setAddrState(addr.state);
    setAddrPostalCode(addr.postalCode);
    setAddrCountry(addr.country);
    setAddrType(addr.addressType);
    setAddrDefault(addr.isDefault);
    setShowAddrForm(true);
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const payload = {
        fullName: addrFullName.trim(),
        phone: addrPhone.trim(),
        street: addrStreet.trim(),
        city: addrCity.trim(),
        state: addrState.trim(),
        postalCode: addrPostalCode.trim(),
        country: addrCountry,
        addressType: addrType,
        isDefault: addrDefault,
      };
      if (editingId) {
        await ssaApi.updateAddress(editingId, payload);
      } else {
        await ssaApi.createAddress(payload);
      }
      await refreshAddresses();
      setShowAddrForm(false);
      setEditingId(null);
      showToast(editingId ? 'Address updated.' : 'Address added to your account.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    } finally {
      setSavingAddr(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    try {
      await ssaApi.deleteAddress(id);
      await refreshAddresses();
      showToast('Saved address removed.', 'info');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  async function handleSetDefault(addr: AddressRecord) {
    try {
      await ssaApi.updateAddress(addr.id, { isDefault: true });
      await refreshAddresses();
      showToast('Default delivery address updated.', 'success');
    } catch (err) {
      showToast(extractApiError(err), 'error');
    }
  }

  return (
    <div className="bg-[#F8F9FC] min-h-screen py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Account Details Card */}
        <section className="bg-white rounded-2xl border border-[#E7E7F0] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E7F0] pb-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#F2EFFF] text-[#6254E8] flex items-center justify-center">
                <User className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="font-display text-2xl font-semibold text-[#24243A]">
                  Profile &amp; Shopping Preferences
                </h1>
                <p className="text-xs text-[#73758A]">
                  @{user.username} · {user.email} · Role: {user.role}
                </p>
              </div>
            </div>
            <Link
              to="/orders"
              className="px-4 py-2 rounded-xl bg-[#EEF4FF] text-[#24243A] text-xs font-semibold hover:bg-[#E1ECFF]"
            >
              View My Orders
            </Link>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="prof-name" className="text-xs font-medium text-[#24243A]">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E7F0] px-3.5 py-2 text-sm text-[#24243A]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="prof-phone" className="text-xs font-medium text-[#24243A]">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-[#E7E7F0] px-3.5 py-2 text-sm text-[#24243A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="prof-country" className="text-xs font-medium text-[#24243A]">
                  Default Country
                </label>
                <select
                  id="prof-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm bg-white text-[#24243A]"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="prof-currency" className="text-xs font-medium text-[#24243A]">
                  Preferred Display Currency
                </label>
                <select
                  id="prof-currency"
                  value={preferredCurrency}
                  onChange={(e) => setPreferredCurrency(e.target.value as CurrencyCode)}
                  className="w-full rounded-lg border border-[#E7E7F0] px-3 py-2 text-sm bg-white font-mono-num text-[#24243A]"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E7F0]">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6254E8] text-white text-sm font-medium hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-200 text-rose-700 text-xs font-medium hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </form>
        </section>

        {/* Saved Delivery Addresses Card */}
        <section className="bg-white rounded-2xl border border-[#E7E7F0] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E7F0] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#6254E8] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#24243A]">
                  Saved Delivery Addresses ({addresses.length})
                </h2>
                <p className="text-xs text-[#73758A]">
                  Saved securely to your account for faster checkout across sessions.
                </p>
              </div>
            </div>
            {!showAddrForm && (
              <button
                type="button"
                onClick={openNewAddress}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Address
              </button>
            )}
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleSaveAddress}
              className="rounded-xl border border-[#E7E7F0] bg-[#F8F9FC] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-[#24243A]">
                  {editingId ? 'Edit Saved Address' : 'New Delivery Address'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddrForm(false);
                    setEditingId(null);
                  }}
                  className="text-xs text-[#73758A] hover:text-[#24243A] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  required
                  value={addrFullName}
                  onChange={(e) => setAddrFullName(e.target.value)}
                  placeholder="Recipient Full Name"
                  className="rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                />
                <input
                  type="tel"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                />
              </div>
              <input
                type="text"
                required
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                placeholder="House / Flat / Street Address"
                className="w-full rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City"
                  className="rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                />
                <input
                  type="text"
                  required
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  placeholder="State"
                  className="rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                />
                <input
                  type="text"
                  required
                  value={addrPostalCode}
                  onChange={(e) => setAddrPostalCode(e.target.value)}
                  placeholder="PIN / ZIP Code"
                  className="rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm font-mono-num text-[#24243A]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <select
                  value={addrCountry}
                  onChange={(e) => setAddrCountry(e.target.value)}
                  className="rounded-lg border border-[#E7E7F0] bg-white px-3 py-2 text-sm text-[#24243A]"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  {(['Home', 'Work', 'Other'] as AddressType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setAddrType(t)}
                      className={`flex-1 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                        addrType === t
                          ? 'bg-[#6254E8] border-[#6254E8] text-white'
                          : 'bg-white border-[#E7E7F0] text-[#24243A]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[#24243A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrDefault}
                  onChange={(e) => setAddrDefault(e.target.checked)}
                  className="accent-[#6254E8]"
                />
                Make this my default delivery address
              </label>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="px-5 py-2 rounded-lg bg-[#6254E8] text-white text-xs font-semibold hover:bg-[#5144D4] disabled:opacity-50 cursor-pointer"
                >
                  {savingAddr ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E7E7F0] p-8 text-center text-xs text-[#73758A]">
              No saved addresses yet. Add your Home or Work address to speed up checkout.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    addr.isDefault
                      ? 'border-[#6254E8] bg-[#F2EFFF]/40'
                      : 'border-[#E7E7F0] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF4FF] text-[#24243A] text-[11px] font-semibold">
                      {addr.addressType === 'Work' ? (
                        <Building2 className="w-3 h-3 text-[#6254E8]" />
                      ) : (
                        <Home className="w-3 h-3 text-[#6254E8]" />
                      )}
                      {addr.addressType}
                    </span>
                    {addr.isDefault ? (
                      <span className="text-[11px] font-semibold text-[#6254E8]">Default</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleSetDefault(addr)}
                        className="text-[11px] font-medium text-[#73758A] hover:text-[#6254E8] cursor-pointer"
                      >
                        Set as default
                      </button>
                    )}
                  </div>
                  <div className="font-semibold text-sm text-[#24243A]">{addr.fullName}</div>
                  <p className="text-xs text-[#73758A] leading-relaxed">
                    {addr.street}, {addr.city}, {addr.state} —{' '}
                    <span className="font-mono-num text-[#24243A]">{addr.postalCode}</span> (
                    {addr.country})
                  </p>
                  <div className="text-xs text-[#73758A] font-mono-num">Phone: {addr.phone}</div>
                  <div className="flex items-center gap-3 pt-2 border-t border-[#E7E7F0]">
                    <button
                      type="button"
                      onClick={() => openEditAddress(addr)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#6254E8] hover:underline cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAddress(addr.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
