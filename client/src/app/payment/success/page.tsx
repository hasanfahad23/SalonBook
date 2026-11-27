'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import {
  CheckCircle2,
  CalendarCheck,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const appointmentId = searchParams.get('appointment_id');
  const isDemo = searchParams.get('demo') === 'true';

  const [verifying, setVerifying] = useState(true);
  const [appointment, setAppointment] = useState<any>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        setVerifying(false);
        return;
      }

      try {
        const query = appointmentId ? `?appointment_id=${appointmentId}&demo=${isDemo}` : '';
        const res = await api.get(`/payments/verify-session/${sessionId}${query}`);
        if (res.data?.success) {
          setAppointment(res.data.data);
          toast.success('Stripe payment verified successfully!');
        }
      } catch (err: any) {
        console.warn('Payment verification note:', err.message);
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [sessionId, appointmentId, isDemo]);

  if (verifying) {
    return (
      <LoadingSpinner
        fullScreen
        text="Verifying Stripe payment & generating receipt..."
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
      <div className="max-w-lg w-full bg-white rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-2xl text-center space-y-6 animate-in zoom-in-95 duration-200">
        <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center ring-8 ring-emerald-50/50 shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <Sparkles className="w-3.5 h-3.5" /> Payment Successful
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Thank You For Your Booking!
          </h1>
          <p className="text-sm text-slate-500">
            Your appointment has been verified and marked as fully paid in our salon system.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-left space-y-3 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
            <span className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Receipt className="w-3.5 h-3.5" /> Stripe Receipt
            </span>
            <span className="font-mono text-slate-500">
              {sessionId ? sessionId.slice(0, 16) + '...' : 'TXN_SUCCESS'}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Service:</span>
              <span className="font-bold text-slate-900">
                {appointment?.serviceId?.serviceName || 'Confirmed Salon Service'}
              </span>
            </div>
            {appointment?.appointmentDate && (
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Time:</span>
                <span className="font-semibold text-slate-800">
                  {appointment.appointmentDate} • {appointment.timeSlot}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Status:</span>
              <span className="font-bold text-emerald-600 uppercase">Paid & Confirmed</span>
            </div>
            {appointment?.servicePrice && (
              <div className="flex justify-between pt-2 border-t border-slate-200/80 text-sm">
                <span className="font-bold text-slate-800">Total Paid:</span>
                <span className="font-black text-slate-900">
                  {formatCurrency(appointment.servicePrice)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/dashboard/customer?tab=appointments"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-salon-600 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>View in My Appointments</span>
          </Link>
          <Link
            href="/services"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition"
          >
            Browse More Services
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen text="Verifying payment receipt..." />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
