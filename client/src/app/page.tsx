'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Service } from '@/types';
import api from '@/lib/api';
import { ServiceCard } from '@/components/ServiceCard';
import { CardSkeleton } from '@/components/LoadingSpinner';
import {
  Scissors,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
  CreditCard,
  Star,
  Award,
  Clock,
  ChevronRight,
} from 'lucide-react';

const CATEGORIES_DATA = [
  {
    name: 'Haircut & Styling',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    count: 'Precision cuts, fades, & blowouts',
  },
  {
    name: 'Hair Coloring',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
    count: 'Balayage, highlights, & gloss',
  },
  {
    name: 'Hair Treatment',
    image: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=600&q=80',
    count: 'Keratin, botox, & scalp detox',
  },
  {
    name: 'Facial & Skincare',
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    count: 'Hydra-facials & anti-aging',
  },
  {
    name: 'Makeup',
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80',
    count: 'Bridal, party, & red carpet',
  },
  {
    name: 'Manicure & Pedicure',
    image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=600&q=80',
    count: 'Gel nails, nail art, & spa care',
  },
  {
    name: 'Spa & Massage',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
    count: 'Aromatherapy & deep tissue',
  },
];

const FALLBACK_FEATURED_SERVICES: Service[] = [
  {
    _id: '1',
    serviceName: 'Signature Precision Haircut & Styling',
    category: 'Haircut & Styling',
    description: 'Includes personalized consultation, revitalizing shampoo massage, precision tailored haircut, and expert blowout styling.',
    price: 65,
    duration: 60,
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
  {
    _id: '2',
    serviceName: 'Sun-Kissed Balayage & Gloss Finish',
    category: 'Hair Coloring',
    description: 'Hand-painted highlights providing a seamless, natural dimension accompanied by custom tonal gloss and bond repair.',
    price: 185,
    duration: 150,
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
  {
    _id: '3',
    serviceName: 'Intensive Keratin Smoothing Infusion',
    category: 'Hair Treatment',
    description: 'Transform frizzy, unmanageable hair into silky smooth tresses. Eliminates up to 90% of frizz for up to 4 months.',
    price: 210,
    duration: 120,
    image: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
  {
    _id: '4',
    serviceName: 'Hydra-Glow Deep Cleansing Facial',
    category: 'Facial & Skincare',
    description: 'Multi-step clinical facial that purifies pores, extracts impurities, and deeply infuses antioxidant serums and hyaluronic acid.',
    price: 120,
    duration: 75,
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
  {
    _id: '5',
    serviceName: 'Luxury Gel Manicure & Hand Therapy',
    category: 'Manicure & Pedicure',
    description: 'Nail shaping, cuticle perfection, gentle exfoliating organic sugar scrub, soothing hand massage, and long-lasting gel lacquer.',
    price: 55,
    duration: 50,
    image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
  {
    _id: '6',
    serviceName: 'Aromatherapy Relaxing Full Body Massage',
    category: 'Spa & Massage',
    description: 'Gentle Swedish massage strokes combined with customized therapeutic essential oils to relieve stress and improve circulation.',
    price: 95,
    duration: 60,
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
];

export default function HomePage() {
  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await api.get('/services?limit=6');
        if (res.data?.data && res.data.data.length > 0) {
          setFeaturedServices(res.data.data);
        } else {
          setFeaturedServices(FALLBACK_FEATURED_SERVICES);
        }
      } catch (err) {
        setFeaturedServices(FALLBACK_FEATURED_SERVICES);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <div className="space-y-24 pb-20">
      {/* 1. HERO BANNER SECTION */}
      <section className="relative min-h-[640px] flex items-center justify-center bg-slate-900 overflow-hidden">
        {/* Salon-Themed Background Image with Dark Vignette */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1920&q=80"
            alt="Luxury Salon Ambiance"
            className="w-full h-full object-cover object-center filter brightness-[0.38] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-left w-full">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-salon-500/20 border border-salon-400/30 text-rose-300 text-xs font-semibold tracking-wider uppercase backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              <span>Premier Salon & Spa Experience</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
              Redefine Your Beauty &{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-salon-400 to-amber-300">
                Confidence
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Immerse yourself in world-class hair styling, bespoke coloring, advanced skincare, and tranquil spa rituals. Reserve your verified appointment in seconds.
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/services"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-base font-bold bg-gradient-to-r from-salon-600 to-rose-600 text-white shadow-lg shadow-salon-600/30 hover:shadow-salon-600/50 hover:scale-[1.02] transition transform duration-200"
              >
                <span>Explore Salon Services</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full text-base font-semibold text-white/90 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 transition"
              >
                <span>View Price Menu</span>
              </Link>
            </div>

            {/* Quick Trust Highlights */}
            <div className="pt-8 grid grid-cols-3 gap-6 border-t border-white/10 max-w-lg">
              <div>
                <p className="text-2xl font-bold text-white">15k+</p>
                <p className="text-xs text-slate-400">Happy Clients</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">4.9 ★</p>
                <p className="text-xs text-slate-400">Client Rating</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">25+</p>
                <p className="text-xs text-slate-400">Master Stylists</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DYNAMIC SECTION 1: FEATURED SALON SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-salon-600">
              Handpicked Luxuries
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Featured Salon Services
            </h2>
            <p className="text-slate-500 max-w-xl text-sm sm:text-base">
              Discover our most sought-after services, performed with top-tier cruelty-free organic products and unmatched precision.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-bold text-salon-600 hover:text-salon-700 transition"
          >
            <span>View All Services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredServices.slice(0, 6).map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </section>

      {/* 3. DYNAMIC SECTION 2: SALON SERVICE CATEGORIES */}
      <section className="bg-slate-50/70 py-20 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Curated Specializations
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Explore by Service Category
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">
              From head to toe, select your desired salon ritual and discover bespoke treatments crafted to elevate your natural radiance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {CATEGORIES_DATA.map((cat, idx) => (
              <Link
                key={idx}
                href={`/services?category=${encodeURIComponent(cat.name)}`}
                className="group relative rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 h-64 flex flex-col justify-end p-6 border border-slate-100"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

                <div className="relative z-10 space-y-1">
                  <h3 className="text-lg font-bold text-white group-hover:text-salon-300 transition">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-300">{cat.count}</p>
                  <div className="pt-2 flex items-center gap-1 text-xs font-bold text-gold-400 group-hover:translate-x-1 transition-transform">
                    <span>Explore services</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ADDITIONAL SECTION: WHY CHOOSE SALONBOOK & EXPERIENCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-salon-600">
                The SalonBook Difference
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-snug">
                Why Discerning Guests Choose Our Sanctuary
              </h2>
              <p className="text-slate-500 leading-relaxed text-sm sm:text-base">
                We believe that salon care is an art form. We combine European master craftsmanship, hygienic hospital-grade sanitation, and tailored consultations.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-salon-600 flex items-center justify-center shrink-0 border border-rose-100 shadow-sm">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Master Certified Stylists & Colorists
                  </h4>
                  <p className="text-sm text-slate-500 mt-1">
                    Every team member brings over 5+ years of verified international credentials and ongoing education in modern techniques.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-gold-600 flex items-center justify-center shrink-0 border border-amber-100 shadow-sm">
                  <CalendarCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Guaranteed Slot Reservation
                  </h4>
                  <p className="text-sm text-slate-500 mt-1">
                    No waiting rooms or double-booked slots. Your reserved time belongs completely to you with prompt, dedicated attention.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 shadow-sm">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Transparent Pricing & Stripe Checkout
                  </h4>
                  <p className="text-sm text-slate-500 mt-1">
                    Zero hidden fees or unexpected salon surcharges. Pay securely through Stripe with full instant transaction history.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold bg-slate-900 text-white hover:bg-salon-700 shadow-md transition"
              >
                <span>Book Your Session Today</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Visual Showcase Collage */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <img
                  src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80"
                  alt="Stylist at work"
                  className="rounded-3xl shadow-lg object-cover h-64 w-full"
                />
                <img
                  src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80"
                  alt="Salon interior"
                  className="rounded-3xl shadow-lg object-cover h-80 w-full"
                />
              </div>
              <div className="space-y-4 pt-8">
                <img
                  src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80"
                  alt="Skin facial"
                  className="rounded-3xl shadow-lg object-cover h-80 w-full"
                />
                <div className="p-6 rounded-3xl bg-gradient-to-tr from-salon-600 to-rose-500 text-white shadow-xl space-y-2">
                  <Star className="w-7 h-7 text-gold-300 fill-gold-300" />
                  <p className="text-xl font-bold">100% Satisfaction</p>
                  <p className="text-xs text-rose-100">
                    Complimentary revision if your styling isn't completely perfect.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
