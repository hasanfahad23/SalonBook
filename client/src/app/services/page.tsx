'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Service } from '@/types';
import api from '@/lib/api';
import { ServiceCard } from '@/components/ServiceCard';
import { CardSkeleton, LoadingSpinner } from '@/components/LoadingSpinner';
import { SALON_CATEGORIES } from '@/lib/utils';
import {
  Search,
  Filter,
  ArrowUpDown,
  Sparkles,
  RefreshCcw,
  SlidersHorizontal,
} from 'lucide-react';

const FALLBACK_SERVICES: Service[] = [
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
  {
    _id: '7',
    serviceName: 'Red Carpet Glamour Event Makeup',
    category: 'Makeup',
    description: 'Full face camera-ready makeup with contouring, HD airbrush foundation, dramatic or soft eye styling, and premium mink lashes.',
    price: 110,
    duration: 75,
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
  {
    _id: '8',
    serviceName: 'Botanical Scalp Detox & Hair Spa',
    category: 'Hair Treatment',
    description: 'Exfoliates congested hair follicles, boosts blood flow with herbal steam therapy, and deeply nourishes the scalp barrier.',
    price: 80,
    duration: 60,
    image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80',
    status: 'active',
  },
];

function BrowseServicesContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (selectedCategory && selectedCategory !== 'All') {
          queryParams.append('category', selectedCategory);
        }
        if (searchTerm.trim()) {
          queryParams.append('search', searchTerm.trim());
        }
        if (sortBy === 'price_asc') queryParams.append('sort', 'price_asc');
        if (sortBy === 'price_desc') queryParams.append('sort', 'price_desc');

        const res = await api.get(`/services?${queryParams.toString()}`);
        if (res.data?.data && res.data.data.length > 0) {
          setServices(res.data.data);
        } else {
          let list = [...FALLBACK_SERVICES];
          if (selectedCategory && selectedCategory !== 'All') {
            list = list.filter((s) => s.category === selectedCategory);
          }
          if (searchTerm.trim()) {
            list = list.filter((s) =>
              s.serviceName.toLowerCase().includes(searchTerm.trim().toLowerCase())
            );
          }
          if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
          if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
          setServices(list);
        }
      } catch (err) {
        let list = [...FALLBACK_SERVICES];
        if (selectedCategory && selectedCategory !== 'All') {
          list = list.filter((s) => s.category === selectedCategory);
        }
        if (searchTerm.trim()) {
          list = list.filter((s) =>
            s.serviceName.toLowerCase().includes(searchTerm.trim().toLowerCase())
          );
        }
        if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
        if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
        setServices(list);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [selectedCategory, searchTerm, sortBy]);

  const handleReset = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSortBy('default');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-salon-500/20 text-rose-300 border border-salon-400/30">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" /> Public Service Menu
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Browse All Salon Services
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Explore our comprehensive styling treatments, prices, and durations. Click any service to view full details and book an appointment.
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search services by name (e.g. Balayage, Facial)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-100 px-2 py-1 rounded-lg"
              >
                Clear
              </button>
            )}
          </div>

          <div className="md:col-span-4 relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full pl-11 pr-8 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 bg-white appearance-none cursor-pointer"
            >
              {SALON_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Service Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full pl-11 pr-8 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-salon-500 bg-white appearance-none cursor-pointer"
            >
              <option value="default">Sort by: Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-2 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
          </span>
          {SALON_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-salon-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
          {(searchTerm || selectedCategory !== 'All' || sortBy !== 'default') && (
            <button
              onClick={handleReset}
              className="ml-auto inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-bold shrink-0"
            >
              <RefreshCcw className="w-3 h-3" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : services.length > 0 ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs text-slate-500 px-1">
            <span>Showing {services.length} active salon services</span>
            <span>All appointments include professional consultation</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-salon-600 mx-auto flex items-center justify-center">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">No Services Found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            We couldn't find any services matching your search or category filters. Try clearing your filters.
          </p>
          <button
            onClick={handleReset}
            className="px-6 py-2.5 bg-salon-600 text-white rounded-xl text-sm font-semibold hover:bg-salon-700 transition"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default function BrowseServicesPage() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen text="Loading salon services..." />}>
      <BrowseServicesContent />
    </Suspense>
  );
}
