'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Service, Appointment, User, Transaction, AdminStats } from '@/types';
import api from '@/lib/api';
import { formatCurrency, formatDate, SALON_CATEGORIES } from '@/lib/utils';
import { ImageUploader } from '@/components/ImageUploader';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import {
  LayoutDashboard,
  Scissors,
  CalendarCheck,
  Users,
  CreditCard,
  User as UserIcon,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Ban,
  Check,
  Search,
  Filter,
  Loader2,
  AlertTriangle,
  Clock,
  Eye,
  DollarSign,
  ShieldAlert,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTabParam = searchParams.get('tab') || 'overview';

  const { user, isAuthenticated, isLoading: authLoading, isAdmin, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState(activeTabParam);

  // States
  const [stats, setStats] = useState<AdminStats>({
    totalCustomers: 0,
    totalActiveServices: 0,
    totalServices: 0,
    totalAppointmentRequests: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    cancelledAppointments: 0,
    totalSuccessfulPayments: 0,
    totalRevenue: 0,
  });

  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Service Modal State (Add or Edit)
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState({
    serviceName: '',
    category: 'Haircut & Styling',
    description: '',
    price: '',
    duration: '',
    image: '',
    status: 'active' as 'active' | 'inactive',
  });
  const [savingService, setSavingService] = useState(false);

  // Appointment details modal
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Profile state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Role Protection: Customers cannot access Admin dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated && !isAdmin) {
      toast.error('Unauthorized access. Admin privileges required.');
      router.push('/dashboard/customer');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (activeTabParam) {
      setActiveTab(activeTabParam);
    }
  }, [activeTabParam]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileImage(user.image || '');
    }
  }, [user]);

  // Fetch all admin data
  const fetchAllData = async () => {
    try {
      setLoadingData(true);
      const [statsRes, servicesRes, appointmentsRes, usersRes, txRes] = await Promise.all([
        api.get('/stats/admin').catch(() => ({ data: { data: null } })),
        api.get('/services?status=all').catch(() => ({ data: { data: [] } })),
        api.get('/appointments').catch(() => ({ data: { data: [] } })),
        api.get('/users').catch(() => ({ data: { data: [] } })),
        api.get('/payments/transactions').catch(() => ({ data: { data: [] } })),
      ]);

      if (statsRes.data?.data) setStats(statsRes.data.data);
      if (servicesRes.data?.data) setServices(servicesRes.data.data);
      if (appointmentsRes.data?.data) setAppointments(appointmentsRes.data.data);
      if (usersRes.data?.data) setCustomers(usersRes.data.data);
      if (txRes.data?.data) setTransactions(txRes.data.data);
    } catch (err: any) {
      toast.error(err.message || 'Error fetching admin data.');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      fetchAllData();
    }
  }, [isAuthenticated, isAdmin]);

  // ===================== SERVICES ACTIONS =====================
  const handleOpenAddService = () => {
    setEditingServiceId(null);
    setServiceForm({
      serviceName: '',
      category: 'Haircut & Styling',
      description: '',
      price: '',
      duration: '',
      image: '',
      status: 'active',
    });
    setIsServiceModalOpen(true);
  };

  const handleOpenEditService = (service: Service) => {
    setEditingServiceId(service._id);
    setServiceForm({
      serviceName: service.serviceName,
      category: service.category,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration.toString(),
      image: service.image,
      status: service.status,
    });
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!serviceForm.serviceName || !serviceForm.category || !serviceForm.description || !serviceForm.price || !serviceForm.duration || !serviceForm.image) {
      toast.error('All service fields including image upload are required.');
      return;
    }

    const priceNum = Number(serviceForm.price);
    const durationNum = Number(serviceForm.duration);

    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error('Price must be a positive number.');
      return;
    }

    if (isNaN(durationNum) || durationNum <= 0) {
      toast.error('Duration must be a positive number in minutes.');
      return;
    }

    setSavingService(true);
    const toastId = toast.loading(editingServiceId ? 'Updating service...' : 'Creating new service...');

    try {
      const payload = {
        serviceName: serviceForm.serviceName.trim(),
        category: serviceForm.category,
        description: serviceForm.description.trim(),
        price: priceNum,
        duration: durationNum,
        image: serviceForm.image,
        status: serviceForm.status,
      };

      if (editingServiceId) {
        await api.put(`/services/${editingServiceId}`, payload);
        toast.success('Service updated successfully!', { id: toastId });
      } else {
        await api.post('/services', payload);
        toast.success('New service created successfully!', { id: toastId });
      }

      setIsServiceModalOpen(false);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save service.', { id: toastId });
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}"?`)) return;

    setActionLoadingId(id);
    try {
      await api.delete(`/services/${id}`);
      toast.success('Service deleted successfully.');
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete service.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleServiceStatus = async (id: string) => {
    setActionLoadingId(id);
    try {
      const res = await api.patch(`/services/${id}/status`);
      if (res.data?.success) {
        toast.success(res.data.message);
        fetchAllData();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to toggle status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // ===================== APPOINTMENTS ACTIONS =====================
  const handleConfirmAppointment = async (id: string) => {
    setActionLoadingId(id);
    try {
      const res = await api.patch(`/appointments/${id}/confirm`);
      if (res.data?.success) {
        toast.success('Appointment confirmed! Customer can now proceed to payment.');
        fetchAllData();
      }
    } catch (err: any) {
      toast.error(err.message || 'Cannot confirm appointment.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this appointment request?')) return;

    setActionLoadingId(id);
    try {
      const res = await api.patch(`/appointments/${id}/cancel`);
      if (res.data?.success) {
        toast.success('Appointment cancelled.');
        fetchAllData();
      }
    } catch (err: any) {
      toast.error(err.message || 'Cannot cancel appointment.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // ===================== USER MANAGEMENT ACTIONS =====================
  const handleBlockUser = async (userToBlock: User) => {
    if (!confirm(`Are you sure you want to block ${userToBlock.name}? Blocked users will not be able to log in or book appointments.`)) return;

    setActionLoadingId(userToBlock._id || userToBlock.id);
    try {
      await api.patch(`/users/${userToBlock._id || userToBlock.id}/block`);
      toast.success(`User ${userToBlock.name} is now blocked.`);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to block user.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUnblockUser = async (userToUnblock: User) => {
    setActionLoadingId(userToUnblock._id || userToUnblock.id);
    try {
      await api.patch(`/users/${userToUnblock._id || userToUnblock.id}/unblock`);
      toast.success(`User ${userToUnblock.name} has been unblocked.`);
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to unblock user.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // ===================== PROFILE UPDATE =====================
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', {
        name: profileName.trim(),
        phone: profilePhone.trim(),
        image: profileImage,
      });

      if (res.data?.success && res.data.user) {
        updateUser(res.data.user);
        toast.success('Admin profile updated successfully!');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || (!isAuthenticated && !user)) {
    return <LoadingSpinner text="Verifying administrator session..." />;
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> Administrator Central
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            SalonBook Control Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage services, review bookings, control customer accounts, and monitor Stripe financial records.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 p-1.5 bg-slate-100 rounded-2xl flex-wrap self-start md:self-auto">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'services', label: `Services (${services.length})` },
            { id: 'appointments', label: `Appointments (${appointments.length})` },
            { id: 'users', label: `Customers (${customers.length})` },
            { id: 'transactions', label: `Transactions (${transactions.length})` },
            { id: 'profile', label: 'Profile' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===================== TAB 1: OVERVIEW ===================== */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Registered Customers */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Registered Customers
                </span>
                <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-slate-900">{stats.totalCustomers}</p>
              <p className="text-xs text-slate-500">Active client accounts</p>
            </div>

            {/* Total Active Services */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Active Services
                </span>
                <div className="p-2.5 rounded-2xl bg-rose-50 text-salon-600">
                  <Scissors className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-salon-600">{stats.totalActiveServices}</p>
              <p className="text-xs text-slate-500">Available on public catalog</p>
            </div>

            {/* Total Appointment Requests */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Appointment Requests
                </span>
                <div className="p-2.5 rounded-2xl bg-slate-100 text-slate-700">
                  <CalendarCheck className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-slate-900">{stats.totalAppointmentRequests}</p>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-amber-600">{stats.pendingAppointments} pending</span>
                <span>•</span>
                <span className="text-emerald-600">{stats.confirmedAppointments} confirmed</span>
              </div>
            </div>

            {/* Total Successful Payments / Revenue */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Stripe Revenue
                </span>
                <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600">
                  <CreditCard className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-emerald-600">
                {formatCurrency(stats.totalRevenue)}
              </p>
              <p className="text-xs text-slate-500">
                {stats.totalSuccessfulPayments} verified transactions
              </p>
            </div>
          </div>

          {/* Quick Pending Appointments Actions */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Pending Appointment Requests ({stats.pendingAppointments})
                </h3>
                <p className="text-xs text-slate-500">Confirm or cancel customer booking requests</p>
              </div>
              <button
                onClick={() => setActiveTab('appointments')}
                className="text-xs font-bold text-salon-600 hover:text-salon-700"
              >
                View All
              </button>
            </div>

            {loadingData ? (
              <LoadingSpinner text="Loading pending requests..." />
            ) : appointments.filter((a) => a.status === 'pending').length > 0 ? (
              <div className="divide-y divide-slate-100">
                {appointments
                  .filter((a) => a.status === 'pending')
                  .slice(0, 5)
                  .map((app) => (
                    <div
                      key={app._id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={app.customerId?.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                          alt={app.customerId?.name || 'Customer'}
                          className="w-11 h-11 rounded-full object-cover shrink-0 ring-2 ring-slate-100"
                        />
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {app.customerId?.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Requested: <span className="font-semibold text-slate-700">{app.serviceId?.serviceName}</span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Date: {app.appointmentDate} • Slot: {app.timeSlot}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <span className="text-xs font-bold text-slate-900 mr-2">
                          {formatCurrency(app.servicePrice)}
                        </span>
                        <button
                          onClick={() => handleConfirmAppointment(app._id)}
                          disabled={actionLoadingId === app._id}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(app._id)}
                          disabled={actionLoadingId === app._id}
                          className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-500">
                No pending requests requiring review right now.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== TAB 2: MANAGE SERVICES ===================== */}
      {activeTab === 'services' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Salon Services Catalog</h3>
              <p className="text-xs text-slate-500">
                Create, update, toggle active/inactive status, or remove salon services.
              </p>
            </div>
            <button
              onClick={handleOpenAddService}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-salon-600 hover:bg-salon-700 text-white text-xs font-bold shadow-md shadow-salon-500/20 transition self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Service</span>
            </button>
          </div>

          {loadingData ? (
            <LoadingSpinner text="Loading services..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400">
                    <th className="pb-3 pl-2">Service</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Duration</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right pr-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services.map((serv) => (
                    <tr key={serv._id} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 pl-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={serv.image}
                            alt={serv.serviceName}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {serv.serviceName}
                            </p>
                            <p className="text-xs text-slate-400 max-w-xs truncate">
                              {serv.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-xs font-semibold text-slate-600">
                        {serv.category}
                      </td>
                      <td className="py-4 font-bold text-slate-900">
                        {formatCurrency(serv.price)}
                      </td>
                      <td className="py-4 text-xs text-slate-600">
                        {serv.duration} mins
                      </td>
                      <td className="py-4">
                        <button
                          onClick={() => handleToggleServiceStatus(serv._id)}
                          disabled={actionLoadingId === serv._id}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition ${
                            serv.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              serv.status === 'active' ? 'bg-emerald-600' : 'bg-slate-400'
                            }`}
                          />
                          <span className="capitalize">{serv.status}</span>
                        </button>
                      </td>
                      <td className="py-4 text-right pr-2">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditService(serv)}
                            className="p-2 text-slate-600 hover:text-salon-600 hover:bg-salon-50 rounded-xl transition"
                            title="Edit Service"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteService(serv._id, serv.serviceName)}
                            className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition"
                            title="Delete Service"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: MANAGE APPOINTMENTS ===================== */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">All Customer Appointments</h3>
            <p className="text-xs text-slate-500">
              Review details, confirm pending reservations, or cancel requests.
            </p>
          </div>

          {loadingData ? (
            <LoadingSpinner text="Loading appointments..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400">
                    <th className="pb-3 pl-2">Customer</th>
                    <th className="pb-3">Service</th>
                    <th className="pb-3">Date & Time</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3 text-right pr-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 pl-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={app.customerId?.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                            alt={app.customerId?.name || 'Customer'}
                            className="w-10 h-10 rounded-full object-cover shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-xs">
                              {app.customerId?.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[130px]">
                              {app.customerId?.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4">
                        <p className="font-bold text-slate-800 text-xs">
                          {app.serviceId?.serviceName || 'Service'}
                        </p>
                        <p className="text-[11px] text-slate-400">{app.serviceId?.category}</p>
                      </td>

                      <td className="py-4">
                        <p className="font-semibold text-slate-800 text-xs">{app.appointmentDate}</p>
                        <p className="text-[11px] text-slate-400">{app.timeSlot}</p>
                      </td>

                      <td className="py-4 font-bold text-slate-900 text-xs">
                        {formatCurrency(app.servicePrice)}
                      </td>

                      <td className="py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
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

                      <td className="py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            app.paymentStatus === 'paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {app.paymentStatus}
                        </span>
                      </td>

                      <td className="py-4 text-right pr-2">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Confirm pending */}
                          {app.status === 'pending' && (
                            <button
                              onClick={() => handleConfirmAppointment(app._id)}
                              disabled={actionLoadingId === app._id}
                              className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition disabled:opacity-50"
                            >
                              Confirm
                            </button>
                          )}

                          {/* Cancel pending or confirmed */}
                          {app.status !== 'cancelled' && (
                            <button
                              onClick={() => handleCancelAppointment(app._id)}
                              disabled={actionLoadingId === app._id}
                              className="px-3 py-1 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          )}

                          {/* View details */}
                          <button
                            onClick={() => setSelectedAppointment(app)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                            title="View Message & Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 4: MANAGE USERS ===================== */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Registered Customers</h3>
            <p className="text-xs text-slate-500">
              Manage client platform access. Blocked users cannot access protected features.
            </p>
          </div>

          {loadingData ? (
            <LoadingSpinner text="Loading customers..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400">
                    <th className="pb-3 pl-2">Customer</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Phone</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Registered On</th>
                    <th className="pb-3 text-right pr-2">Access Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((cust) => (
                    <tr key={cust._id || cust.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 pl-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={cust.image}
                            alt={cust.name}
                            className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-slate-100"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{cust.name}</p>
                            <span className="text-[11px] text-slate-400 uppercase font-semibold">
                              {cust.role}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 text-xs font-medium text-slate-700">
                        {cust.email}
                      </td>

                      <td className="py-4 text-xs text-slate-500">
                        {cust.phone || 'Not provided'}
                      </td>

                      <td className="py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            cust.isBlocked
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {cust.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>

                      <td className="py-4 text-xs text-slate-500">
                        {formatDate(cust.createdAt || '')}
                      </td>

                      <td className="py-4 text-right pr-2">
                        {cust.isBlocked ? (
                          <button
                            onClick={() => handleUnblockUser(cust)}
                            disabled={actionLoadingId === (cust._id || cust.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 ml-auto"
                          >
                            <Check className="w-3.5 h-3.5" /> Unblock
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBlockUser(cust)}
                            disabled={actionLoadingId === (cust._id || cust.id)}
                            className="px-3.5 py-1.5 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-bold transition flex items-center gap-1.5 ml-auto"
                          >
                            <Ban className="w-3.5 h-3.5" /> Block
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 5: TRANSACTIONS ===================== */}
      {activeTab === 'transactions' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Stripe Payment Transactions</h3>
              <p className="text-xs text-slate-500">
                Verified payment receipts recorded automatically by Stripe Webhook.
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              🔒 Immutable Ledger
            </div>
          </div>

          {loadingData ? (
            <LoadingSpinner text="Loading transaction records..." />
          ) : transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400">
                    <th className="pb-3 pl-2">Customer</th>
                    <th className="pb-3">Service</th>
                    <th className="pb-3">Appointment Date</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Stripe Session ID</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right pr-2">Date Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-slate-50/50 transition">
                      <td className="py-4 pl-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={tx.customerId?.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                            alt={tx.customerId?.name || 'Customer'}
                            className="w-8 h-8 rounded-full object-cover shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-xs">
                              {tx.customerId?.name}
                            </p>
                            <p className="text-[11px] text-slate-400">{tx.customerId?.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 text-xs font-semibold text-slate-800">
                        {tx.appointmentId?.serviceId?.serviceName || 'Salon Service'}
                      </td>

                      <td className="py-4 text-xs text-slate-600">
                        {tx.appointmentId?.appointmentDate || 'N/A'}
                      </td>

                      <td className="py-4 font-black text-emerald-600 text-sm">
                        {formatCurrency(tx.amount, tx.currency)}
                      </td>

                      <td className="py-4 text-[11px] font-mono text-slate-500">
                        <span className="bg-slate-100 px-2 py-1 rounded-md">
                          {tx.stripeSessionId.slice(0, 18)}...
                        </span>
                      </td>

                      <td className="py-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {tx.status}
                        </span>
                      </td>

                      <td className="py-4 text-right pr-2 text-xs text-slate-500">
                        {formatDate(tx.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-500 space-y-2">
              <CreditCard className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="font-bold text-slate-700">No payment records yet</p>
              <p>Transactions will appear automatically as confirmed appointments are paid via Stripe.</p>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 6: ADMIN PROFILE ===================== */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm max-w-2xl space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Administrator Profile</h3>
            <p className="text-xs text-slate-500">
              Manage your administrator credentials and avatar.
            </p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Admin Name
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
                Email Address (Protected)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm bg-slate-100 text-slate-500 cursor-not-allowed font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Phone Contact
              </label>
              <input
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="+1 (555) 234-5678"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium"
              />
            </div>

            <div className="pt-2">
              <ImageUploader
                value={profileImage}
                onChange={setProfileImage}
                allowUrlInput={true}
                label="Admin Avatar (Upload / URL)"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-salon-600 text-white text-sm font-bold shadow transition flex items-center gap-2"
              >
                {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Save Admin Profile</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================== ADD / EDIT SERVICE MODAL ===================== */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {editingServiceId ? 'Update Salon Service' : 'Add New Salon Service'}
              </h3>
              <button
                onClick={() => setIsServiceModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Service Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={serviceForm.serviceName}
                  onChange={(e) => setServiceForm({ ...serviceForm, serviceName: e.target.value })}
                  placeholder="e.g. Balayage & Ombre Color"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Service Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={serviceForm.category}
                  onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium bg-white"
                >
                  {SALON_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Price ($) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={serviceForm.price}
                    onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                    placeholder="75.00"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Duration (Minutes) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="5"
                    step="5"
                    required
                    value={serviceForm.duration}
                    onChange={(e) => setServiceForm({ ...serviceForm, duration: e.target.value })}
                    placeholder="60"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  placeholder="Detailed description of what the service includes..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 resize-none font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Catalog Status
                </label>
                <select
                  value={serviceForm.status}
                  onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value as any })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium bg-white"
                >
                  <option value="active">Active (Visible to Customers)</option>
                  <option value="inactive">Inactive (Hidden from Booking)</option>
                </select>
              </div>

              {/* Required Image Upload */}
              <div className="pt-1">
                <ImageUploader
                  value={serviceForm.image}
                  onChange={(url) => setServiceForm({ ...serviceForm, image: url })}
                  allowUrlInput={true}
                  label="Service Image (Upload Image / ImgBB)"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsServiceModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingService}
                  className="px-6 py-2.5 rounded-xl bg-salon-600 hover:bg-salon-700 text-white text-xs font-bold shadow-md shadow-salon-500/20 transition flex items-center gap-2"
                >
                  {savingService ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>{editingServiceId ? 'Update Service' : 'Create Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== APPOINTMENT DETAILS MODAL ===================== */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 p-6 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-900">Appointment Request Details</h3>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
                <img
                  src={selectedAppointment.serviceId?.image}
                  alt="Service"
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div>
                  <p className="font-bold text-slate-900">{selectedAppointment.serviceId?.serviceName}</p>
                  <p className="text-slate-500">{selectedAppointment.serviceId?.category}</p>
                  <p className="font-bold text-salon-600 mt-0.5">
                    {formatCurrency(selectedAppointment.servicePrice)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 divide-y divide-slate-100">
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-400">Customer:</span>
                  <span className="font-bold text-slate-800">{selectedAppointment.customerId?.name}</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-semibold text-slate-800">{selectedAppointment.customerId?.email}</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-400">Phone:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedAppointment.customerId?.phone || 'Not provided'}
                  </span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-400">Date & Slot:</span>
                  <span className="font-bold text-slate-900">
                    {selectedAppointment.appointmentDate} ({selectedAppointment.timeSlot})
                  </span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="font-bold capitalize">{selectedAppointment.status}</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-400">Payment:</span>
                  <span className="font-bold uppercase">{selectedAppointment.paymentStatus}</span>
                </div>
              </div>

              {selectedAppointment.message && (
                <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl space-y-1">
                  <p className="font-bold text-amber-900">Customer Message:</p>
                  <p className="text-amber-800">{selectedAppointment.message}</p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedAppointment(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen text="Loading admin control center..." />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
