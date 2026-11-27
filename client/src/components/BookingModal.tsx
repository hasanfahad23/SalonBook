'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Service } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { PREDEFINED_TIME_SLOTS, formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { toast } from 'sonner';
import {
  Calendar,
  Clock,
  MessageSquare,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldAlert,
} from 'lucide-react';

interface BookingModalProps {
  service: Service;
  isOpen: boolean;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  service,
  isOpen,
  onClose,
}) => {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(PREDEFINED_TIME_SLOTS[0]);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set minimum date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please sign in to book an appointment.');
      router.push(`/signin?redirect=/services/${service._id}`);
      return;
    }

    if (isAdmin) {
      toast.error('Administrators cannot book appointments. Please log in with a customer account.');
      return;
    }

    if (service.status !== 'active') {
      toast.error('This service is currently inactive and cannot be booked.');
      return;
    }

    if (!date) {
      toast.error('Please select an appointment date.');
      return;
    }

    if (!timeSlot) {
      toast.error('Please select an appointment time slot.');
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading('Submitting appointment request...');

    try {
      const res = await api.post('/appointments', {
        serviceId: service._id,
        appointmentDate: date,
        timeSlot,
        message,
      });

      if (res.data?.success) {
        toast.success('Appointment request submitted successfully!', { id: toastId });
        onClose();
        router.push('/dashboard/customer');
      } else {
        throw new Error(res.data?.message || 'Failed to submit appointment request.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Appointment slot conflict or submission error.', { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="text-xs uppercase font-bold tracking-wider text-rose-300">
            Appointment Reservation
          </span>
          <h3 className="text-xl font-black mt-1 text-white pr-8">
            Book {service.serviceName}
          </h3>
          <p className="text-xs text-slate-300 mt-1 flex items-center gap-3">
            <span>{service.category}</span>
            <span>•</span>
            <span>{service.duration} mins</span>
            <span>•</span>
            <span className="text-gold-400 font-bold">{formatCurrency(service.price)}</span>
          </p>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {isAdmin && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <p className="font-bold">Admin Account Detected</p>
                <p className="mt-0.5">
                  Admins cannot submit appointment requests. You must sign in as a Customer to book salon sessions.
                </p>
              </div>
            </div>
          )}

          {/* Date Picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-salon-600" />
              Select Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium"
            />
          </div>

          {/* Predefined Time Slots */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-salon-600" />
              Available Time Slot <span className="text-rose-500">*</span>
            </label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 font-medium bg-white cursor-pointer"
            >
              {PREDEFINED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400">
              Only available, non-conflicting slots can be reserved.
            </p>
          </div>

          {/* Optional Message */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-salon-600" />
              Special Notes / Preferences (Optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Any hair allergies, preferred stylist, or custom requests..."
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 resize-none"
            />
          </div>

          {/* Price & Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center text-sm">
            <div>
              <p className="font-semibold text-slate-800">Total Due on Confirmation</p>
              <p className="text-xs text-slate-500">Pay via Stripe once admin confirms</p>
            </div>
            <p className="text-xl font-black text-slate-900">
              {formatCurrency(service.price)}
            </p>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isAdmin}
              className="px-6 py-2.5 rounded-xl bg-salon-600 hover:bg-salon-700 text-white text-sm font-bold shadow-md shadow-salon-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Requesting...</span>
                </>
              ) : (
                <span>Submit Request</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
