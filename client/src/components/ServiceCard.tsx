import React from 'react';
import Link from 'next/link';
import { Service } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Clock, Tag, ArrowRight, Sparkles } from 'lucide-react';

interface ServiceCardProps {
  service: Service;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  return (
    <div className="group bg-white rounded-3xl border border-slate-100/80 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-salon-500/10 transition-all duration-300 flex flex-col hover:-translate-y-1">
      {/* Service Image Container */}
      <div className="relative h-60 w-full overflow-hidden bg-slate-100">
        <img
          src={service.image}
          alt={service.serviceName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Category Pill */}
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-900 backdrop-blur-md shadow-sm">
            <Tag className="w-3 h-3 text-salon-600" />
            {service.category}
          </span>
        </div>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
            <Clock className="w-3.5 h-3.5 text-gold-400" />
            <span>{service.duration} mins</span>
          </div>
          <span className="text-xl font-black tracking-tight text-white drop-shadow-sm">
            {formatCurrency(service.price)}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-salon-600 transition line-clamp-1">
            {service.serviceName}
          </h3>
          <p className="mt-2 text-sm text-slate-500 line-clamp-2 leading-relaxed">
            {service.description}
          </p>
        </div>

        {/* View Details Button */}
        <div className="pt-2 border-t border-slate-100/80 flex items-center justify-between">
          <span className="text-xs font-semibold text-salon-600 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-gold-500" /> Certified Stylists
          </span>
          <Link
            href={`/services/${service._id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-salon-700 bg-salon-50 hover:bg-salon-600 hover:text-white transition duration-200"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
