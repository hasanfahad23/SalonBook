'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import {
  LayoutDashboard,
  CalendarCheck,
  Scissors,
  Users,
  CreditCard,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, isAdmin, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast.error('Authentication required to access the dashboard.');
      router.push('/signin?redirect=' + pathname);
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading your dashboard..." />;
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const customerNavItems = [
    { name: 'Overview', href: '/dashboard/customer?tab=overview', icon: LayoutDashboard },
    { name: 'My Appointments', href: '/dashboard/customer?tab=appointments', icon: CalendarCheck },
    { name: 'My Profile', href: '/dashboard/customer?tab=profile', icon: User },
  ];

  const adminNavItems = [
    { name: 'Overview', href: '/dashboard/admin?tab=overview', icon: LayoutDashboard },
    { name: 'Manage Services', href: '/dashboard/admin?tab=services', icon: Scissors },
    { name: 'Manage Appointments', href: '/dashboard/admin?tab=appointments', icon: CalendarCheck },
    { name: 'Manage Customers', href: '/dashboard/admin?tab=users', icon: Users },
    { name: 'Transactions', href: '/dashboard/admin?tab=transactions', icon: CreditCard },
    { name: 'My Profile', href: '/dashboard/admin?tab=profile', icon: User },
  ];

  const navItems = isAdmin ? adminNavItems : customerNavItems;

  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col lg:flex-row">
      {/* Mobile Top Header for Dashboard */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-slate-900 text-sm">
            {isAdmin ? 'Admin Console' : 'Customer Portal'}
          </span>
        </div>
        <span
          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
            isAdmin ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-salon-800'
          }`}
        >
          {user.role}
        </span>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200/80 p-6 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          {/* Dashboard Header in Sidebar */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-salon-600 to-rose-400 flex items-center justify-center text-white shadow-sm">
                <Scissors className="w-4 h-4 -rotate-45" />
              </div>
              <span className="text-xl font-black text-slate-900">
                Salon<span className="text-salon-600">Book</span>
              </span>
            </Link>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User mini profile card in sidebar */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100/80 flex items-center gap-3">
            <img
              src={user.image}
              alt={user.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-salon-500/20 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
              <span
                className={`inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full mt-0.5 ${
                  isAdmin ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-salon-800'
                }`}
              >
                {user.role} Account
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 pb-1">
              Menu Navigation
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-semibold text-slate-700 hover:bg-salon-50 hover:text-salon-700 transition group"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-salon-600 transition" />
                    <span>{item.name}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-salon-500 group-hover:translate-x-0.5 transition" />
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="pt-6 border-t border-slate-100 space-y-2">
          <Link
            href="/services"
            className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:text-salon-600 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Browse Public Salon</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
