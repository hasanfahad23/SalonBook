'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Appointment, CustomerStats } from '@/types';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ImageUploader } from '@/components/ImageUploader';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import {
  LayoutDashboard,
  CalendarCheck,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  XCircle,
  CreditCard,
  User as UserIcon,
  Phone,
  Mail,
  Loader2,
  Calendar,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';

function CustomerDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTabParam = searchParams.get('tab') || 'overview';

  const { user, isAuthenticated, isLoading: authLoading, isAdmin, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState(activeTabParam);
  const [stats, setStats] = useState<CustomerStats>({
    totalRequests: 0,
    pending: 0,
    confirmed: 0,
    cancelled: 0,
    paidAppointments: 0,
    totalSpent: 0,
  });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Strict role check: Admin cannot access Customer dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated && isAdmin) {
      toast.info('Redirecting to your Admin Dashboard');
      router.push('/dashboard/admin');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  // Sync tab with URL search parameter
  useEffect(() => {
    if (activeTabParam) {
      setActiveTab(activeTabParam);
    }
  }, [activeTabParam]);

  // Set initial profile form values
  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileImage(user.image || '');
    }
  }, [user]);

  // Fetch Stats & Customer Appointments
  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [statsRes, appointmentsRes] = await Promise.all([
        api.get('/stats/customer').catch(() => ({ data: { data: null } })),
        api.get('/appointments/my'),
      ]);

      if (statsRes.data?.data) {
        setStats(statsRes.data.data);
      }
      if (appointmentsRes.data?.data) {
        setAppointments(appointmentsRes.data.data);
      }
    } catch (err: any) {
      toast.error(err.message || 'Error loading dashboard data');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      fetchData();
    }
  }, [isAuthenticated, isAdmin]);

  // Cancel Pending Appointment
  const handleCancelAppointment = async (appointmentId: string) => {
    if (!confirm('Are you sure you want to cancel this pending appointment?')) return;

    setActionLoadingId(appointmentId);
    try {
      const res = await api.patch(`/appointments/${appointmentId}/cancel`);
      if (res.data?.success) {
        toast.success('Appointment cancelled successfully.');
        fetchData();
      }
    } catch (err: any) {
      toast.error(err.message || 'Cannot cancel this appointment.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Pay Now via Stripe Checkout
  const handlePayNow = async (appointment: Appointment) => {
    // Rule: "Customers cannot pay for cancelled or pending appointments."
    if (appointment.status !== 'confirmed') {
      toast.error('Payment is allowed only for confirmed appointments.');
      return;
    }

    if (appointment.paymentStatus === 'paid') {
      toast.info('This appointment is already paid.');
      return;
    }

    setActionLoadingId(appointment._id);
    const toastId = toast.loading('Redirecting to Stripe Checkout...');

    try {
      const res = await api.post('/payments/create-checkout-session', {
        appointmentId: appointment._id,
      });

      if (res.data?.url) {
        toast.success('Stripe session created! Redirecting...', { id: toastId });
        window.location.href = res.data.url;
      } else {
        throw new Error('Did not receive payment checkout URL from server.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to initiate Stripe payment.', { id: toastId });
      setActionLoadingId(null);
    }
  };

  // Update Profile Submit
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', {
        name: profileName.trim(),
        phone: profilePhone.trim(),
        image: profileImage,
      });

      if (res.data?.success && res.data.user) {
        updateUser(res.data.user);
        toast.success('Profile updated successfully!');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || (!isAuthenticated && !user)) {
    return <LoadingSpinner text="Checking authorization..." />;
  }

  return (
    <div className="space-y-8">
      {/* Top Banner / Welcome */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold text-salon-600 uppercase tracking-wider">
            Customer Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-sm text-slate-500">
            Track your appointment requests, review confirmations, and complete secure Stripe payments.
          </p>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-100/80 rounded-2xl self-start md:self-center">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'overview'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'appointments'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Appointments ({appointments.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'profile'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Profile
          </button>
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Total Requests */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Total Requests
                </span>
                <div className="p-2.5 rounded-2xl bg-slate-100 text-slate-700">
                  <LayoutDashboard className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-slate-900">{stats.totalRequests}</p>
              <p className="text-xs text-slate-500">All submitted salon bookings</p>
            </div>

            {/* Pending */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                  Pending
                </span>
                <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-amber-600">{stats.pending}</p>
              <p className="text-xs text-slate-500">Awaiting salon admin review</p>
            </div>

            {/* Confirmed */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                  Confirmed
                </span>
                <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-emerald-600">{stats.confirmed}</p>
              <p className="text-xs text-slate-500">Approved & ready for payment</p>
            </div>

            {/* Cancelled */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
                  Cancelled
                </span>
                <div className="p-2.5 rounded-2xl bg-rose-50 text-rose-600">
                  <XCircle className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-rose-600">{stats.cancelled}</p>
              <p className="text-xs text-slate-500">Cancelled by customer or admin</p>
            </div>
          </div>

          {/* Quick Recent Appointments Preview */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Recent Appointments</h3>
                <p className="text-xs text-slate-500">Your latest salon appointments</p>
              </div>
              <button
                onClick={() => setActiveTab('appointments')}
                className="text-xs font-bold text-salon-600 hover:text-salon-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {loadingData ? (
              <LoadingSpinner text="Loading appointments..." />
            ) : appointments.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {appointments.slice(0, 3).map((app) => (
                  <div
                    key={app._id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={app.serviceId?.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=150&q=80'}
                        alt={app.serviceId?.serviceName || 'Salon Service'}
                        className="w-16 h-16 rounded-2xl object-cover shrink-0"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {app.serviceId?.serviceName || 'Custom Service'}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {app.appointmentDate} • {app.timeSlot}
                        </p>
                        <p className="text-xs font-bold text-slate-800 mt-1">
                          {formatCurrency(app.servicePrice)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-center">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          app.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {app.status}
                      </span>
                      {app.status === 'confirmed' && app.paymentStatus === 'unpaid' && (
                        <button
                          onClick={() => handlePayNow(app)}
                          className="px-3.5 py-1.5 rounded-xl bg-salon-600 text-white text-xs font-bold hover:bg-salon-700 shadow-sm"
                        >
                          Pay Now
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No appointment requests yet</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Explore our luxury service catalog and book your premier styling session.
                </p>
                <button
                  onClick={() => router.push('/services')}
                  className="px-5 py-2 rounded-xl bg-salon-600 text-white text-xs font-bold hover:bg-salon-700"
                >
                  Browse Services
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MY APPOINTMENTS */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-slate-900">My Appointment Requests</h3>
              <p className="text-xs text-slate-500">
                Manage your appointments, cancel pending bookings, and pay for confirmed sessions.
              </p>
            </div>
            <button
              onClick={() => router.push('/services')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-salon-600 text-white rounded-xl text-xs font-bold transition self-start sm:self-auto"
            >
              <Sparkles className="w-3.5 h-3.5" /> Book New Service
            </button>
          </div>

          {loadingData ? (
            <LoadingSpinner text="Loading appointment requests..." />
          ) : appointments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400">
                    <th className="pb-3 pl-2">Service</th>
                    <th className="pb-3">Date & Time</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3 text-right pr-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50/50 transition">
                      {/* Service Info */}
                      <td className="py-4 pl-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={app.serviceId?.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=150&q=80'}
                            alt={app.serviceId?.serviceName || 'Service'}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {app.serviceId?.serviceName || 'Salon Service'}
                            </p>
                            <span className="text-xs text-slate-500">
                              {app.serviceId?.category || 'General'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="py-4">
                        <p className="font-semibold text-slate-800 text-xs">
                          {app.appointmentDate}
                        </p>
                        <p className="text-[11px] text-slate-500">{app.timeSlot}</p>
                      </td>

                      {/* Price */}
                      <td className="py-4 font-bold text-slate-900">
                        {formatCurrency(app.servicePrice)}
                      </td>

                      {/* Appointment Status */}
                      <td className="py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                            app.status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : app.status === 'cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>

                      {/* Payment Status */}
                      <td className="py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            app.paymentStatus === 'paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {app.paymentStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 text-right pr-2">
                        <div className="flex items-center justify-end gap-2">
                          {/* Pay Now Button (Only for Confirmed + Unpaid) */}
                          {app.status === 'confirmed' && app.paymentStatus === 'unpaid' && (
                            <button
                              onClick={() => handlePayNow(app)}
                              disabled={actionLoadingId === app._id}
                              className="px-3.5 py-1.5 rounded-xl bg-salon-600 hover:bg-salon-700 text-white text-xs font-bold shadow-md shadow-salon-500/20 transition flex items-center gap-1.5 disabled:opacity-50"
                            >
                              {actionLoadingId === app._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CreditCard className="w-3.5 h-3.5" />
                              )}
                              <span>Pay Now</span>
                            </button>
                          )}

                          {/* Cancel Button (Only for Pending) */}
                          {app.status === 'pending' && (
                            <button
                              onClick={() => handleCancelAppointment(app._id)}
                              disabled={actionLoadingId === app._id}
                              className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          )}

                          {/* View Service Details */}
                          <button
                            onClick={() => router.push(`/services/${app.serviceId?._id}`)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                            title="View Service Details"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
              <CalendarCheck className="w-10 h-10 text-slate-400 mx-auto" />
              <h4 className="text-base font-bold text-slate-800">No Appointments Recorded</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You have not booked any salon services yet. Browse our menu to reserve your appointment.
              </p>
              <button
                onClick={() => router.push('/services')}
                className="px-6 py-2.5 rounded-xl bg-salon-600 hover:bg-salon-700 text-white text-xs font-bold shadow transition"
              >
                Explore Services
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY PROFILE */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm max-w-2xl space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Customer Profile</h3>
            <p className="text-xs text-slate-500">
              Update your personal details and salon profile photo.
            </p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Email Address (Read Only)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-sm bg-slate-100 text-slate-500 cursor-not-allowed font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium"
                />
              </div>
            </div>

            {/* Profile Photo Uploader */}
            <div className="pt-2">
              <ImageUploader
                value={profileImage}
                onChange={setProfileImage}
                allowUrlInput={true}
                label="Profile Photo (Upload / URL)"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 rounded-2xl bg-salon-600 hover:bg-salon-700 text-white text-sm font-bold shadow-md shadow-salon-500/20 transition flex items-center gap-2 disabled:opacity-50"
              >
                {savingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <span>Save Profile</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function CustomerDashboardPage() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen text="Loading customer dashboard..." />}>
      <CustomerDashboardContent />
    </Suspense>
  );
}
