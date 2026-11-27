'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Service } from '@/types';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { BookingModal } from '@/components/BookingModal';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import {
  Clock,
  Tag,
  Calendar,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Scissors,
  Share2,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isAuthenticated, user, isAdmin } = useAuth();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Requirement: Private/Protected route - redirect to signin if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      toast.info('Please sign in to view service details and book appointments.');
      router.push(`/signin?redirect=/services/${id}`);
    }
  }, [isAuthenticated, loading, id, router]);

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/services/${id}`);
        if (res.data?.data) {
          setService(res.data.data);
        } else {
          setError('Salon service not found.');
        }
      } catch (err: any) {
        setError(err.message || 'Invalid service ID or service does not exist.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchService();
    }
  }, [id]);

  const handleBookClick = () => {
    if (!isAuthenticated) {
      toast.error('You must be signed in to submit an appointment request.');
      router.push(`/signin?redirect=/services/${id}`);
      return;
    }

    if (isAdmin) {
      toast.error('Admins cannot submit customer appointment requests.');
      return;
    }

    if (service?.status !== 'active') {
      toast.error('This service is inactive and cannot be booked.');
      return;
    }

    setIsBookingOpen(true);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Service link copied to clipboard!');
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading salon service details..." />;
  }

  if (error || !service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-red-100 text-rose-600 mx-auto flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-slate-900">Service Not Found</h1>
        <p className="text-slate-500 max-w-md mx-auto">
          {error || 'The requested salon service could not be located or has been deactivated.'}
        </p>
        <Link
          href="/services"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-salon-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Browse Services</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-salon-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Services</span>
        </Link>
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Share2 className="w-3.5 h-3.5" /> Share
        </button>
      </div>

      {/* Main Service Card Detail */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Left Column: Image with gradient */}
        <div className="lg:col-span-7 relative min-h-[420px] lg:min-h-[580px] bg-slate-900 overflow-hidden">
          <img
            src={service.image}
            alt={service.serviceName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Overlaid Badges */}
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/95 text-slate-900 shadow-lg backdrop-blur-md">
              <Tag className="w-3.5 h-3.5 text-salon-600" />
              {service.category}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                service.status === 'active'
                  ? 'bg-emerald-500/90 text-white'
                  : 'bg-red-500/90 text-white'
              }`}
            >
              {service.status === 'active' ? 'Active Service' : 'Inactive Service'}
            </span>
          </div>

          <div className="absolute bottom-6 left-6 right-6 text-white space-y-1">
            <p className="text-xs uppercase tracking-widest text-gold-400 font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Certified Salon Ritual
            </p>
            <h1 className="text-2xl sm:text-3xl font-black drop-shadow-md">
              {service.serviceName}
            </h1>
          </div>
        </div>

        {/* Right Column: Pricing, Duration, Details, and Booking CTA */}
        <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between space-y-8 bg-slate-50/50">
          <div className="space-y-6">
            {/* Price & Duration Stats */}
            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  Price
                </p>
                <p className="text-3xl font-black text-slate-900">
                  {formatCurrency(service.price)}
                </p>
              </div>
              <div className="text-right border-l border-slate-100 pl-6">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1 justify-end">
                  <Clock className="w-3.5 h-3.5 text-salon-500" /> Duration
                </p>
                <p className="text-2xl font-black text-slate-800">
                  {service.duration} <span className="text-sm font-semibold text-slate-400">mins</span>
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Service Description
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {service.description}
              </p>
            </div>

            {/* Key Inclusions List */}
            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                What's Included:
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>One-on-one consultation with senior stylist</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Premium European care & styling formulation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Complimentary herbal beverage & relaxation head massage</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Appointment Booking Option */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            {service.status === 'active' ? (
              <button
                onClick={handleBookClick}
                disabled={isAdmin}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-salon-600 to-rose-600 hover:from-salon-700 hover:to-rose-700 text-white font-bold text-base shadow-lg shadow-salon-600/30 hover:shadow-salon-600/50 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Calendar className="w-5 h-5" />
                <span>{isAdmin ? 'Admin cannot book' : 'Book Appointment Now'}</span>
              </button>
            ) : (
              <div className="p-4 rounded-2xl bg-red-50 text-red-700 text-xs text-center font-semibold">
                This service is currently unavailable for appointment booking.
              </div>
            )}

            <p className="text-center text-xs text-slate-400">
              Payment via Stripe is required only after Admin confirms your request.
            </p>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {service && (
        <BookingModal
          service={service}
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
        />
      )}
    </div>
  );
}
