import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import apiClient from '../utils/api';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function UserProfile() {
  const { user, login } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingSeller, setSavingSeller] = useState(false);
  const [sellerAnalytics, setSellerAnalytics] = useState(null);
  const [orderAnalytics, setOrderAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [sellerForm, setSellerForm] = useState({
    storeName: '',
    storeDescription: '',
  });

  const sellerSectionRef = useRef(null);
  const navigate = useNavigate();

  const loadProfile = async () => {
    setLoading(true);

    try {
      const { data } = await apiClient.get('/users/profile');
      setProfile(data);
      setProfileForm({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: data.phone || '',
        street: data.street || '',
        city: data.city || '',
        state: data.state || '',
        zipCode: data.zipCode || '',
        country: data.country || '',
      });
      setSellerForm({
        storeName: data.sellerStoreName || '',
        storeDescription: data.sellerStoreDescription || '',
      });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoadingAnalytics(true);
      
      // Load seller analytics if user is seller
      if (user?.role === 'seller') {
        try {
          const { data } = await apiClient.get('/analytics/seller');
          setSellerAnalytics(data);
        } catch (error) {
          console.error('Failed to load seller analytics');
        }
      }

      // Load order analytics for all users
      try {
        const { data } = await apiClient.get('/analytics/orders');
        setOrderAnalytics(data);
      } catch (error) {
        console.error('Failed to load order analytics');
      }
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({ ...current, [name]: value }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
  };

  const handleSellerChange = (event) => {
    const { name, value } = event.target;
    setSellerForm((current) => ({ ...current, [name]: value }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);

    try {
      const { data } = await apiClient.put('/users/profile', profileForm);
      toast.success('Profile updated');
      setProfile((current) => ({ ...current, ...data.user }));
      login({ ...user, ...data.user }, localStorage.getItem('token'));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setSavingPassword(true);

    try {
      await apiClient.put('/users/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const applySeller = async (event) => {
    event.preventDefault();
    setSavingSeller(true);

    try {
      const { data } = await apiClient.post('/users/apply-seller', sellerForm);
      toast.success('Seller application submitted');
      setProfile((current) => ({ ...current, ...data.user }));
      login({ ...user, ...data.user, role: 'seller' }, localStorage.getItem('token'));
      await loadProfile();
      navigate('/seller');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not submit seller application');
    } finally {
      setSavingSeller(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-gray-600">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Account</p>
        <h1 className="text-4xl font-bold text-gray-900">User Profile</h1>
        <p className="mt-3 max-w-2xl text-gray-600">
          Manage your profile, secure your account, and apply to become a seller when you are ready.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-8">
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-900">Profile details</h2>
            <form onSubmit={saveProfile} className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">First name</label>
                <input
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Last name</label>
                <input
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Email</label>
                <input
                  value={profile?.email || ''}
                  disabled
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Phone</label>
                <input
                  name="phone"
                  value={profileForm.phone}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">Street</label>
                <input
                  name="street"
                  value={profileForm.street}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">City</label>
                <input
                  name="city"
                  value={profileForm.city}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">State</label>
                <input
                  name="state"
                  value={profileForm.state}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Zip code</label>
                <input
                  name="zipCode"
                  value={profileForm.zipCode}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Country</label>
                <input
                  name="country"
                  value={profileForm.country}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : 'Save profile'}
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-900">Change password</h2>
            <form onSubmit={savePassword} className="mt-6 grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Current password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">New password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Confirm password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                />
              </div>
              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="rounded-full border border-gray-200 px-6 py-3 font-semibold text-gray-900 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </div>
            </form>
          </section>

          {profile?.role !== 'seller' && profile?.role !== 'admin' && (
            <section ref={sellerSectionRef} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-semibold text-gray-900">Become a seller</h2>
              <p className="mt-2 text-gray-600">
                Share a store name and description to upgrade your account to seller mode.
              </p>
              <form onSubmit={applySeller} className="mt-6 grid gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Store name</label>
                  <input
                    name="storeName"
                    value={sellerForm.storeName}
                    onChange={handleSellerChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Store description</label>
                  <textarea
                    name="storeDescription"
                    value={sellerForm.storeDescription}
                    onChange={handleSellerChange}
                    rows="4"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-primary"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSeller}
                    className="rounded-full bg-secondary px-6 py-3 font-semibold text-white hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingSeller ? 'Submitting...' : 'Apply for seller'}
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>

        <aside className="h-fit rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-secondary text-2xl font-bold text-white">
            {(profile?.firstName || user?.firstName || 'U').slice(0, 1).toUpperCase()}
          </div>
          <h2 className="mt-5 text-2xl font-bold text-gray-900">
            {profile?.firstName || user?.firstName || 'User'} {profile?.lastName || user?.lastName || ''}
          </h2>
          <p className="mt-1 text-gray-600">{profile?.email || user?.email}</p>

          <div className="mt-6 space-y-3 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
            <div className="flex items-center justify-between">
              <span>Role</span>
              <span className="font-semibold capitalize text-gray-900">{profile?.role || user?.role || 'buyer'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Phone</span>
              <span className="font-semibold text-gray-900">{profile?.phone || 'Not set'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Seller status</span>
              <span className="font-semibold text-gray-900">{profile?.role === 'seller' || user?.role === 'seller' ? 'Active' : 'Not yet'}</span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-gray-100 p-4 text-sm text-gray-600">
            <p className="font-semibold text-gray-900">Address</p>
            <p className="mt-2">
              {[profile?.street, profile?.city, profile?.state, profile?.zipCode, profile?.country]
                .filter(Boolean)
                .join(', ') || 'No address saved yet.'}
            </p>
          </div>

          {(profile?.role === 'seller' || user?.role === 'seller') && (
            <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm text-gray-700">
              <p className="font-semibold text-gray-900">Seller profile</p>
              <p className="mt-2">
                {profile?.sellerStoreName || 'Store name not set'}
              </p>
              <p className="mt-1 text-gray-600">
                {profile?.sellerStoreDescription || 'No store description provided.'}
              </p>
            </div>
          )}
          <div className="mt-6">
            <button
              onClick={() => {
                if (profile?.role === 'seller' || user?.role === 'seller') {
                  navigate('/design-studio');
                } else {
                  sellerSectionRef?.current?.scrollIntoView({ behavior: 'smooth' });
                  toast('Complete the seller form below to apply and create listings.');
                }
              }}
              className="w-full rounded-full bg-primary px-4 py-3 font-semibold text-white hover:bg-purple-700"
            >
              Create Listing
            </button>
          </div>
        </aside>
      </div>

      {/* Analytics Section */}
      {!loadingAnalytics && (
        <div className="mt-16 space-y-8">
          {/* Seller Analytics */}
          {(profile?.role === 'seller' || user?.role === 'seller') && sellerAnalytics && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">Seller Analytics</h2>
              
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-600">Total Sales</p>
                  <p className="text-3xl font-bold text-primary mt-2">{sellerAnalytics.totalSales}</p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-secondary mt-2">${sellerAnalytics.totalRevenue}</p>
                </div>
              </div>

              {/* Top Products */}
              {sellerAnalytics.topProducts && sellerAnalytics.topProducts.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Top Selling Products</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={sellerAnalytics.topProducts}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="sales" fill="#a78bfa" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Sales by Date */}
              {sellerAnalytics.salesByDate && sellerAnalytics.salesByDate.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Sales Trend (Last 30 Days)</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={sellerAnalytics.salesByDate}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="sales" stroke="#a78bfa" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* Buyer Order Analytics */}
          {orderAnalytics && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">Order Analytics</h2>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-3xl font-bold text-primary mt-2">{orderAnalytics.totalOrders}</p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-600">Total Spent</p>
                  <p className="text-3xl font-bold text-secondary mt-2">${orderAnalytics.totalSpent}</p>
                </div>
              </div>

              {/* Orders by Date */}
              {orderAnalytics.ordersByDate && orderAnalytics.ordersByDate.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Orders Over Time (Last 90 Days)</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={orderAnalytics.ordersByDate}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="orders" stroke="#06b6d4" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Status Breakdown */}
              {orderAnalytics.statusBreakdown && orderAnalytics.statusBreakdown.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4">Order Status Breakdown</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={orderAnalytics.statusBreakdown}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {orderAnalytics.statusBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#a78bfa', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'][index % 5]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
