import React from 'react';
import Link from 'next/link';
import {
  Scissors,
  MapPin,
  Phone,
  Mail,
  Clock,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  Heart,
} from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-slate-800/80">
          {/* Col 1: Logo & Description */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-salon-600 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-salon-500/30">
                <Scissors className="w-5 h-5 -rotate-45" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                Salon<span className="text-salon-500">Book</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Experience the pinnacle of personal grooming, luxury hairstyling, and revitalizing spa rituals with certified master artists.
            </p>
            {/* Social Media Links */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-salon-600 text-slate-400 hover:text-white flex items-center justify-center transition"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-salon-600 text-slate-400 hover:text-white flex items-center justify-center transition"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-salon-600 text-slate-400 hover:text-white flex items-center justify-center transition"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-salon-600 text-slate-400 hover:text-white flex items-center justify-center transition"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-salon-400 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-salon-400 transition">
                  Browse Services
                </Link>
              </li>
              <li>
                <Link href="/signin" className="hover:text-salon-400 transition">
                  Customer Sign In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-salon-400 transition">
                  Register Account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-salon-400 transition">
                  My Appointments
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact Info */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Contact Salon
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-salon-500 shrink-0 mt-0.5" />
                <span>452 Fifth Avenue, Suite 1200, Manhattan, New York, NY 10018</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-salon-500 shrink-0" />
                <span>+1 (800) 555-SALON</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-salon-500 shrink-0" />
                <span>concierge@salonbook.luxury</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Opening Hours */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Opening Hours
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex justify-between items-center pb-1.5 border-b border-slate-900">
                <span className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-gold-500" /> Mon - Fri:
                </span>
                <span className="text-slate-200 font-medium">9:00 AM - 8:00 PM</span>
              </li>
              <li className="flex justify-between items-center pb-1.5 border-b border-slate-900">
                <span className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-gold-500" /> Saturday:
                </span>
                <span className="text-slate-200 font-medium">9:00 AM - 7:00 PM</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-gold-500" /> Sunday:
                </span>
                <span className="text-slate-200 font-medium">10:00 AM - 5:00 PM</span>
              </li>
            </ul>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-gold-400">
              ✦ Walk-ins welcome based on stylist availability. Advance reservation recommended.
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SalonBook Platform. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for elite salon experiences.
          </p>
        </div>
      </div>
    </footer>
  );
};
