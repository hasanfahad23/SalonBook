'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { XCircle, CalendarCheck } from 'lucide-react';
import { LoadingSpinner } from '@/components/LoadingSpinner';

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get('appointment_id');

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-slate-100 shadow-xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center ring-8 ring-amber-50/50">
          <XCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Payment Cancelled
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Your Stripe checkout session was cancelled. No charges were made to your account.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
          Your appointment reservation remains confirmed on your customer dashboard. You can complete payment at any time before your scheduled appointment date.
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/dashboard/customer?tab=appointments"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-salon-600 hover:bg-salon-700 text-white font-bold text-xs shadow-md shadow-salon-500/20 transition flex items-center justify-center gap-2"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Return to Appointments</span>
          </Link>
          <Link
            href="/services"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen text="Loading payment cancel state..." />}>
      <PaymentCancelContent />
    </Suspense>
  );
}
